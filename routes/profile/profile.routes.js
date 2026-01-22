import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router(); // ✅ DEFINE ROUTER FIRST

// ================= PROFILE =================
router.get("/profile", authenticateToken, (req, res) => {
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

// ✅ EXPORT LAST
export default router;
