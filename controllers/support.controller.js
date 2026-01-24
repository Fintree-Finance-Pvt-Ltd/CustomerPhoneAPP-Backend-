import db from "../config/db.js";
import { sendSupportEmail } from "../services/mail.service.js";

export const sendSupportMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const { lan } = req;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const sql = `
      SELECT 
      lan,
      email_id,
      customer_name
      FROM loan_booking_zypay_customer
      WHERE lan = ?
      LIMIT 1
    `;

    db.query(sql, [lan], async (err, results) => {
      if (err) {
        console.error("DB Error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "Customer not found" });
      }

      const { email_id, customer_name, lan } = results[0];

      try {
        await sendSupportEmail({
          name: customer_name,
          email: email_id,
          lan: lan,
          message,
        });

        return res.json({
          success: true,
          message: "Support message sent successfully",
        });
      } catch (mailErr) {
        console.error("MAIL ERROR:", mailErr);
        return res.status(500).json({ message: "Email failed" });
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
