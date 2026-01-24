import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", authenticateToken, async (req, res) => {
  try {
    console.log("Dashboard hit");
    console.log("LAN from token:", req.lan);
    console.log("Customer ID from token:", req.customerId);

    const sql = `
      SELECT 
        customer_name,
        lan,
        emi_amount,
        loan_tenure,
        status
      FROM loan_booking_zypay_customer
      WHERE TRIM(lan) = TRIM(?)
      LIMIT 1
    `;

    const [results] = await db.query(sql, [req.lan]);

    console.log("Dashboard DB result:", results);

    if (!results.length) {
      return res.json({
        customer_name: "ZyPay Customer",
        lan: req.lan,
        emi_amount: 0,
        loan_tenure: "-",
        status: "ACTIVE",
      });
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Dashboard DB error:", err);
    res.status(500).json({ message: "Database error" });
  }
});

export default router;
