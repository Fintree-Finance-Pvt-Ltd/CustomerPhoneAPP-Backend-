import bcrypt from "bcryptjs";            // ✅ bcryptjs
import db from "../config/db.js";         // ✅ promise pool

export const sendOtp = async (req, res) => {
  const { pan } = req.body;

  try {
    const [customers] = await db.query(
      "SELECT customer_id FROM loan_booking_zypay_customer WHERE pan_number = ?",
      [pan]
    );

    if (customers.length === 0) {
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
      otp, // ⚠️ DEV ONLY
    });
  } catch (err) {
    console.error("Send OTP Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
