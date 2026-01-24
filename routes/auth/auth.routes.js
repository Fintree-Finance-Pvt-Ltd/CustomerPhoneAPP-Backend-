import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";


import db from "../../config/db.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "zypay_secret_key";
const DEFAULT_PASSWORD = "zypay@123";

/* =====================================================
   LOGIN
===================================================== */
router.post("/login", async (req, res) => {
  const { panNumber, password } = req.body;

  if (!panNumber || !password) {
    return res.status(400).json({ message: "PAN and password required" });
  }

  try {
    const [results] = await db.query(
      `SELECT customer_id, lan, user_pass
       FROM loan_booking_zypay_customer
       WHERE pan_number = ?
       LIMIT 1`,
      [panNumber]
    );

    if (!results.length) {
      return res.status(401).json({ message: "Invalid PAN number" });
    }

    const { customer_id, lan, user_pass } = results[0];

    // 🔍 DEBUG LOGS
    console.log("PAN:", panNumber);
    console.log("Stored hash:", user_pass);
    console.log("Password entered:", password);

    let isPasswordValid = false;

    // CASE 1: DEFAULT PASSWORD
    if (!user_pass) {
      console.log("Using DEFAULT password check");
      isPasswordValid = password === DEFAULT_PASSWORD;
    }
    // CASE 2: RESET PASSWORD
    else {
      console.log("Using BCRYPT compare");
      isPasswordValid = await bcrypt.compare(password, user_pass);
      console.log("bcrypt.compare result:", isPasswordValid);
    }

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { customerId: customer_id, lan },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    console.log("jwt payload", lan, customer_id);
    

    res.json({
      message: "Login successful",
      token,
      customerId: customer_id,
      lan,
      firstLogin: !user_pass,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* =====================================================
   SEND OTP (FORGOT PASSWORD)
===================================================== */
router.post("/send-otp", async (req, res) => {
  const { pan } = req.body;

  if (!pan) {
    return res.status(400).json({ message: "PAN required" });
  }

  try {
    const [customers] = await db.query(
      "SELECT customer_id FROM loan_booking_zypay_customer WHERE pan_number = ?",
      [pan]
    );

    if (!customers.length) {
      return res.status(404).json({ message: "PAN not found" });
    }

    const customerId = customers[0].customer_id;

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await db.query(
      `INSERT INTO customer_otps
       (customer_id, pan_number, otp_hash, otp_plain, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      [customerId, pan, otpHash, otp, expiresAt]
    );

    res.json({
      message: "OTP generated",
      otp, // DEV ONLY
    });
  } catch (error) {
    console.error("Send OTP Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* =====================================================
   RESET PASSWORD
===================================================== */
router.post("/reset-password", async (req, res) => {
  const { pan, otp, newPassword } = req.body;

  if (!pan || !otp || !newPassword) {
    return res.status(400).json({ message: "All fields required" });
  }

  try {
    const [rows] = await db.query(
      `SELECT * FROM customer_otps
       WHERE pan_number = ?
       AND is_used = 0
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1`,
      [pan]
    );

    if (!rows.length) {
      return res.status(400).json({ message: "OTP expired or invalid" });
    }

    const otpRow = rows[0];
    const isValid = await bcrypt.compare(otp, otpRow.otp_hash);

    if (!isValid) {
      await db.query(
        "UPDATE customer_otps SET attempts = attempts + 1 WHERE id = ?",
        [otpRow.id]
      );
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE loan_booking_zypay_customer SET user_pass = ? WHERE pan_number = ?",
      [hashedPassword, pan]
    );

    await db.query(
      "UPDATE customer_otps SET is_used = 1 WHERE id = ?",
      [otpRow.id]
    );

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
