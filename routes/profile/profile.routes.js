import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= PROFILE =================
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    console.log("Profile hit");
    console.log("LAN from token:", req.lan);
    console.log("Customer ID from token:", req.customerId);

    const sql = `
      SELECT
        first_name,
        last_name,
        customer_name,
        lan,
        mobile_number,
        email_id,
        gender,
        dob,
        status
      FROM loan_booking_zypay_customer
      WHERE TRIM(lan) = TRIM(?)
      LIMIT 1
    `;

    const [results] = await db.query(sql, [req.lan]);

    console.log("Profile DB result:", results);

    if (!results.length) {
      return res.json({});
    }

    res.json(results[0]);
  } catch (err) {
    console.error("Profile DB error:", err);
    res.status(500).json({ message: "Database error" });
  }
});

export default router;
