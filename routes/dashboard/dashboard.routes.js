import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= DASHBOARD =================
router.get("/dashboard", authenticateToken, (req, res) => {
  const sql = `
    SELECT 
      customer_name,
      lan,
      emi_amount,
      loan_tenure,
      status
    FROM loan_booking_zypay_customer
    WHERE lan = ?
    LIMIT 1
  `;

  db.query(sql, [req.lan], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results[0] || {});
  });
});

// 🔥 THIS LINE WAS MISSING
export default router;
