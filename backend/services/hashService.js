import crypto from "crypto";

export const hashBuffer = (buffer) => {
  return crypto.createHash("sha256").update(buffer).digest("hex");
};
