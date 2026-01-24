import express from "express";
import path from "path";
import fs from "fs";
import db from "../../config/db.js";
import { authenticateToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// =====================================================
// 1️⃣ GET DOCUMENT LIST (JWT + LAN BASED)
// =====================================================
router.get("/documents", authenticateToken, async (req, res) => {
  try {
    const lan = req.lan;

    console.log("Documents hit");
    console.log("LAN from token:", lan);
    console.log("Customer ID from token:", req.customerId);

    if (!lan) {
      return res.status(400).json({ message: "LAN missing in token" });
    }

    const sql = `
      SELECT
        doc_name,
        file_name,
        original_name
      FROM loan_documents
      WHERE TRIM(lan) = TRIM(?)
      ORDER BY uploaded_at DESC
    `;

    const [results] = await db.query(sql, [lan]);

    console.log("Documents count:", results.length);

    res.json(results);
  } catch (err) {
    console.error("Documents DB error:", err);
    res.status(500).json({ message: "Database error" });
  }
});

// =====================================================
// 2️⃣ SECURE DOCUMENT VIEW (PDF / IMAGE STREAM)
// =====================================================
router.get(
  "/documents/view/:fileName",
  authenticateToken,
  async (req, res) => {
    try {
      const { fileName } = req.params;

      console.log("Document view requested:", fileName);
      console.log("LAN from token:", req.lan);

      const filePath = path.join(process.cwd(), "uploads", fileName);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      const ext = path.extname(fileName).toLowerCase();

      if (ext === ".pdf") {
        res.setHeader("Content-Type", "application/pdf");
      } else if (ext === ".jpg" || ext === ".jpeg") {
        res.setHeader("Content-Type", "image/jpeg");
      } else if (ext === ".png") {
        res.setHeader("Content-Type", "image/png");
      } else {
        res.setHeader("Content-Type", "application/octet-stream");
      }

      // 🔐 Security
      res.setHeader("X-Content-Type-Options", "nosniff");

      res.sendFile(filePath);
    } catch (err) {
      console.error("Document view error:", err);
      res.status(500).json({ message: "File read error" });
    }
  }
);

// ✅ REQUIRED
export default router;
