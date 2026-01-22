import express from "express";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// ================= DOCUMENTS =================
router.get("/documents", authenticateToken, (req, res) => {
  const sql = `
    SELECT
      doc_name,
      file_name,
      original_name
    FROM loan_documents
    WHERE lan = ?
    ORDER BY uploaded_at DESC
  `;

  db.query(sql, [req.lan], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
});

// 🔥 THIS LINE WAS MISSING
export default router;
