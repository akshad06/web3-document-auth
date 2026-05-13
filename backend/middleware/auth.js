import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (payload.sessionId) {
      const sessions = user.metadata?.activeSessions || [];
      const session = sessions.find((item) => item.id === payload.sessionId);
      if (!session) {
        return res.status(401).json({ message: "Session expired or revoked" });
      }
      session.lastActiveAt = new Date();
      user.metadata = { ...(user.metadata || {}), activeSessions: sessions };
      user.markModified("metadata");
      await user.save();
    }
    req.user = { id: user._id.toString(), walletAddress: user.walletAddress, role: user.role };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default authMiddleware;
