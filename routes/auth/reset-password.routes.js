export const resetPassword = async (req, res) => {
  const { pan, otp, newPassword } = req.body;

  try {
    // 1️⃣ Fetch latest valid OTP
    const [rows] = await db.query(
      `SELECT * FROM customer_otps 
       WHERE pan_number = ? 
       AND is_used = 0 
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1`,
      [pan]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "OTP expired or invalid" });
    }

    const otpRow = rows[0];

    // 2️⃣ Compare OTP
    const isValid = await bcrypt.compare(otp, otpRow.otp_hash);

    if (!isValid) {
      await db.query(
        "UPDATE customer_otps SET attempts = attempts + 1 WHERE id = ?",
        [otpRow.id]
      );
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // 3️⃣ Hash password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4️⃣ Update password
    await db.query(
      "UPDATE loan_booking_zypay_customer SET user_pass = ? WHERE pan_number = ?",
      [hashedPassword, pan]
    );

    // 5️⃣ Mark OTP as used
    await db.query(
      "UPDATE customer_otps SET is_used = 1 WHERE id = ?",
      [otpRow.id]
    );

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
