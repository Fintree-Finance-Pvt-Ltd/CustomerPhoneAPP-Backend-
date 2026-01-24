import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "zypay_secret_key",
    (err, user) => {
      if (err) {
        return res.status(403).json({ message: "Invalid token" });
      }

      // 🔑 THESE ARE REQUIRED
      req.customerId = user.customerId;
      req.lan = user.lan;

      console.log("JWT decoded:", user);

      next();
    }
  );
};
