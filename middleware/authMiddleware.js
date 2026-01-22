import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "zypay_secret_key";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    // ✅ SET BOTH VALUES
    req.customerId = decoded.customerId;
    req.lan = decoded.lan;

    next();
  });
};
