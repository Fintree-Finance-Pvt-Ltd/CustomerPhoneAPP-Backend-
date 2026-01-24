import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= LOAN DETAILS =================
router.get("/loan-details", authenticateToken, async (req, res) => {
  try {
    console.log("Loan Details hit");
    console.log("LAN from token:", req.lan);
    console.log("Customer ID from token:", req.customerId);

    const sql = `
      SELECT
        customer_name,
        lan,
        mobile_number,
        emi_amount,
        loan_tenure
      FROM loan_booking_zypay_customer
      WHERE TRIM(lan) = TRIM(?)
      LIMIT 1
    `;

    const [results] = await db.query(sql, [req.lan]);

    console.log("Loan Details DB result:", results);

    if (!results.length) {
      return res.json({});
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Loan Details DB error:", err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ REQUIRED
export default router;
