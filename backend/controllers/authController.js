import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { validateEmail, validatePassword, validateWalletAddress } from "../utils/validators.js";

const createToken = (user) => {
  return jwt.sign(
    { id: user._id, walletAddress: user.walletAddress, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

export const register = async (req, res) => {
  let { walletAddress, email, name, password, sector, role } = req.body;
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

  const existingUser = await User.findOne({ $or: [{ email }, { walletAddress }] });
  if (existingUser) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    walletAddress,
    email,
    name,
    password: hashedPassword,
    sector,
    role: role || "user",
  });

  const token = createToken(user);
  res.status(201).json({ token, user: { id: user._id, walletAddress, email, name, role: user.role, sector } });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = createToken(user);
  res.json({ token, user: { id: user._id, walletAddress: user.walletAddress, email: user.email, name: user.name, role: user.role, sector: user.sector } });
};

export const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(user);
};
