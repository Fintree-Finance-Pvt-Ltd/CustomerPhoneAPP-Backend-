import express from "express";
import jwt from "jsonwebtoken";
import db from "../../config/db.js";

const router = express.Router(); // ✅ FIRST define router

const JWT_SECRET = process.env.JWT_SECRET || "zypay_secret_key";
const STATIC_PASSWORD = "zypay@123";

// ================= LOGIN =================
router.post("/login", (req, res) => {
  const { panNumber, password } = req.body;

  if (!panNumber || !password) {
    return res.status(400).json({ message: "PAN and password required" });
  }

  if (password !== STATIC_PASSWORD) {
    return res.status(401).json({ message: "Invalid password" });
  }

  const sql = `
    SELECT customer_id, lan
    FROM loan_booking_zypay_customer
    WHERE pan_number = ?
    LIMIT 1
  `;

  db.query(sql, [panNumber], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (!results.length) {
      return res.status(401).json({ message: "Invalid PAN number" });
    }

    const { customer_id, lan } = results[0];

    const token = jwt.sign(
      { customerId: customer_id, lan },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  });
});

// ✅ LAST LINE — ALWAYS
export default router;
