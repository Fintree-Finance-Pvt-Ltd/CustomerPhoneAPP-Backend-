import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= REPAYMENTS =================
router.get("/repayments", authenticateToken, (req, res) => {
  const lan = req.lan;

  if (!lan) {
    return res.status(400).json({ message: "LAN missing in token" });
  }

  const sql = `
    SELECT
      due_date,
      emi AS emi,
      status
    FROM manual_rps_zypay
    WHERE lan = ?
    ORDER BY due_date ASC
  `;

  db.query(sql, [lan], (err, results) => {
    if (err) {
      console.error("Repayments SQL error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
});

export default router;
