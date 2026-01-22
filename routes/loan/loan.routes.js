import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= LOAN DETAILS =================
router.get("/loan-details", authenticateToken, (req, res) => {
  const sql = `
    SELECT
      customer_name,
      lan,
      mobile_number,
      emi_amount,
      loan_tenure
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

//  ABSOLUTELY REQUIRED
export default router;
