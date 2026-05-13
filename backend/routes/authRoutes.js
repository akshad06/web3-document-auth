import express from "express";
import {
  changePassword,
  getSecurityOverview,
  getProfile,
  login,
  register,
  requestPasswordResetQuestions,
  resetPasswordWithSecurityQuestions,
  updateLanguagePreference,
  updateProfileSettings,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/auth.js";
import multer from "../middleware/multer.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", requestPasswordResetQuestions);
router.post("/reset-password", resetPasswordWithSecurityQuestions);
router.get("/profile", authMiddleware, getProfile);
router.patch("/profile/language", authMiddleware, updateLanguagePreference);
router.patch("/profile/settings", authMiddleware, multer.single("profilePicture"), updateProfileSettings);
router.get("/security", authMiddleware, getSecurityOverview);
router.patch("/security/password", authMiddleware, changePassword);

export default router;
