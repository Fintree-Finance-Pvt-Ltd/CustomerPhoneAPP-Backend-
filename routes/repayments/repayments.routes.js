import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= REPAYMENTS =================
router.get("/repayments", authenticateToken, async (req, res) => {
  try {
    const lan = req.lan;

    console.log("Repayments hit");
    console.log("LAN from token:", lan);
    console.log("Customer ID from token:", req.customerId);

    if (!lan) {
      return res.status(400).json({ message: "LAN missing in token" });
    }

    const sql = `
      SELECT
        due_date,
        emi AS emi,
        status
      FROM manual_rps_zypay
      WHERE TRIM(lan) = TRIM(?)
      ORDER BY due_date ASC
    `;

    const [results] = await db.query(sql, [lan]);

    console.log("Repayments DB result count:", results.length);

    res.json(results);
  } catch (err) {
    console.error("Repayments DB error:", err);
    res.status(500).json({ message: "Database error" });
  }
});

// ✅ REQUIRED
export default router;
