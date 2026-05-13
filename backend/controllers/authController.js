import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { validateEmail, validatePassword, validateWalletAddress } from "../utils/validators.js";

const failedLoginAttempts = new Map();
const failedForgotAttempts = new Map();
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

const createSessionId = () => crypto.randomBytes(18).toString("hex");

const createToken = (user, sessionId = createSessionId()) => {
  return jwt.sign(
    { id: user._id, walletAddress: user.walletAddress, role: user.role, sessionId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const normalizeAnswer = (answer) => String(answer || "").trim().toLowerCase();

const validateSecurityQuestions = (securityQuestions) => {
  return Array.isArray(securityQuestions)
    && securityQuestions.length === 1
    && securityQuestions.every((item) => item?.question?.trim()?.length >= 6 && normalizeAnswer(item?.answer).length >= 2);
};

const supportedLanguages = ["en", "hi", "mr", "gu", "ta", "te", "bn", "pa", "ur"];

const sanitizeMetadata = (metadata = {}) => {
  const { biometrics, ...safeMetadata } = metadata;
  return safeMetadata;
};

const serializeUser = (user) => ({
  id: user._id,
  walletAddress: user.walletAddress,
  email: user.email,
  name: user.name,
  role: user.role,
  sector: user.sector,
  languagePreference: user.languagePreference || "en",
  metadata: sanitizeMetadata(user.metadata || {}),
});

const parseJsonField = (value, fallback) => {
  if (value === undefined) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isLocked = (map, key) => {
  const record = map.get(key);
  if (!record) return false;
  if (Date.now() - record.firstAttemptAt > LOCK_WINDOW_MS) {
    map.delete(key);
    return false;
  }
  return record.count >= MAX_FAILED_ATTEMPTS;
};

const trackFailure = (map, key) => {
  const record = map.get(key);
  if (!record || Date.now() - record.firstAttemptAt > LOCK_WINDOW_MS) {
    map.set(key, { count: 1, firstAttemptAt: Date.now() });
    return;
  }
  record.count += 1;
  map.set(key, record);
};

const clearFailures = (map, key) => map.delete(key);

const appendLoginEvent = (user, req, event) => {
  const metadata = user.metadata || {};
  const loginHistory = [
    {
      event,
      ipAddress: req.ip,
      userAgent: req.get("User-Agent") || "unknown",
      timestamp: new Date(),
    },
    ...(metadata.loginHistory || []),
  ].slice(0, 20);
  user.metadata = { ...metadata, loginHistory };
};

const attachSession = (user, req, sessionId) => {
  const metadata = user.metadata || {};
  const activeSessions = [
    {
      id: sessionId,
      device: req.get("User-Agent") || "unknown",
      ipAddress: req.ip,
      createdAt: new Date(),
      lastActiveAt: new Date(),
    },
    ...(metadata.activeSessions || []).filter((session) => session.id !== sessionId),
  ].slice(0, 8);
  user.metadata = { ...metadata, activeSessions };
};

export const register = async (req, res) => {
  let { walletAddress, email, name, password, sector, role, securityQuestions } = req.body;
  walletAddress = walletAddress?.trim();

  if (!walletAddress || !email || !name || !password) {
    return res.status(400).json({ message: "Missing required fields" });
  }
  if (!validateEmail(email) || !validatePassword(password)) {
    return res.status(400).json({ message: "Invalid email or password format" });
  }
  if (!validateWalletAddress(walletAddress)) {
    return res.status(400).json({ message: "Invalid wallet address. Use a valid Ethereum address, not an ENS name." });
  }
  if (!validateSecurityQuestions(securityQuestions)) {
    return res.status(400).json({ message: "A security question and answer are required" });
  }

  const existingUser = await User.findOne({ $or: [{ email }, { walletAddress }] });
  if (existingUser) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const hashedSecurityQuestions = await Promise.all(
    securityQuestions.map(async ({ question, answer }) => ({
      question: question.trim(),
      answerHash: await bcrypt.hash(normalizeAnswer(answer), 10),
    }))
  );
  const user = await User.create({
    walletAddress,
    email,
    name,
    password: hashedPassword,
    sector,
    role: role || "user",
    securityQuestions: hashedSecurityQuestions,
  });

  const sessionId = createSessionId();
  const token = createToken(user, sessionId);
  attachSession(user, req, sessionId);
  appendLoginEvent(user, req, "REGISTER_SUCCESS");
  await user.save();
  res.status(201).json({ token, user: serializeUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const identifier = email.trim().toLowerCase();
  if (isLocked(failedLoginAttempts, identifier)) {
    return res.status(429).json({ message: "Too many failed login attempts. Try again later." });
  }

  const user = await User.findOne(identifier.includes("@") ? { email: identifier } : { name: new RegExp(`^${escapeRegExp(identifier)}$`, "i") });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    trackFailure(failedLoginAttempts, identifier);
    return res.status(401).json({ message: "Invalid credentials" });
  }
  clearFailures(failedLoginAttempts, identifier);

  const sessionId = createSessionId();
  const token = createToken(user, sessionId);
  attachSession(user, req, sessionId);
  appendLoginEvent(user, req, "LOGIN_SUCCESS_PASSWORD");
  await user.save();
  res.json({ token, user: serializeUser(user) });
};

export const requestPasswordResetQuestions = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  if (!email || !validateEmail(email)) {
    return res.status(400).json({ message: "A valid email is required" });
  }
  if (isLocked(failedForgotAttempts, email)) {
    return res.status(429).json({ message: "Too many failed attempts. Please try again later." });
  }

  const user = await User.findOne({ email });
  if (!user || user.securityQuestions?.length !== 1) {
    trackFailure(failedForgotAttempts, email);
    return res.status(404).json({ message: "No security question found for this email" });
  }

  res.json({
    message: "Answer your security questions to reset your password.",
    questions: user.securityQuestions.map((item) => item.question),
  });
};

export const resetPasswordWithSecurityQuestions = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const { password, answers } = req.body;

  if (!email || !validateEmail(email) || !password || !Array.isArray(answers) || answers.length !== 1) {
    return res.status(400).json({ message: "Email, answer and new password are required" });
  }
  if (!validatePassword(password)) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  if (isLocked(failedForgotAttempts, email)) {
    return res.status(429).json({ message: "Too many failed attempts. Please try again later." });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user?.securityQuestions || user.securityQuestions.length !== 1) {
    trackFailure(failedForgotAttempts, email);
    return res.status(400).json({ message: "Security question is not configured for this account" });
  }

  const answerMatches = await Promise.all(
    user.securityQuestions.map((item, index) => bcrypt.compare(normalizeAnswer(answers[index]), item.answerHash))
  );
  if (!answerMatches.every(Boolean)) {
    trackFailure(failedForgotAttempts, email);
    return res.status(400).json({ message: "The provided security answer does not match our records." });
  }

  clearFailures(failedForgotAttempts, email);
  user.password = await bcrypt.hash(password, 10);
  appendLoginEvent(user, req, "PASSWORD_RESET_SUCCESS");
  await user.save();

  res.json({ message: "Identity verified successfully. You may now reset your password." });
};

export const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(serializeUser(user));
};

export const updateLanguagePreference = async (req, res) => {
  const { languagePreference } = req.body;
  if (!supportedLanguages.includes(languagePreference)) {
    return res.status(400).json({ message: "Unsupported language preference" });
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { languagePreference },
    { new: true }
  ).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json({ message: "Language preference updated", user: serializeUser(user) });
};

export const updateProfileSettings = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const metadata = user.metadata || {};
  const profile = parseJsonField(req.body.profile, metadata.profile || {});
  const notifications = parseJsonField(req.body.notifications, metadata.notifications || {});
  const privacy = parseJsonField(req.body.privacy, metadata.privacy || {});
  const security = parseJsonField(req.body.security, metadata.security || {});
  const connectedAccounts = parseJsonField(req.body.connectedAccounts, metadata.connectedAccounts || []);
  const socialLinks = parseJsonField(req.body.socialLinks, metadata.socialLinks || {});
  const preferences = parseJsonField(req.body.preferences, metadata.preferences || {});

  if (req.body.name?.trim()) {
    user.name = req.body.name.trim();
  }

  user.metadata = {
    ...metadata,
    profile: {
      ...metadata.profile,
      ...profile,
      profilePictureUrl: req.file ? `/uploads/${req.file.filename}` : profile.profilePictureUrl || metadata.profile?.profilePictureUrl,
    },
    notifications,
    privacy,
    security,
    connectedAccounts,
    socialLinks,
    preferences,
    updatedAt: new Date(),
  };

  await user.save();
  res.json({ message: "Profile settings updated", user: serializeUser(user) });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || !validatePassword(newPassword)) {
    return res.status(400).json({ message: "Current password and a valid new password are required" });
  }

  const user = await User.findById(req.user.id);
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  appendLoginEvent(user, req, "PASSWORD_CHANGED");
  await user.save();
  res.json({ message: "Password changed successfully" });
};

export const getSecurityOverview = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  const metadata = user.metadata || {};
  res.json({
    loginHistory: metadata.loginHistory || [],
    activeSessions: metadata.activeSessions || [],
    security: sanitizeMetadata(metadata).security || {},
  });
};
