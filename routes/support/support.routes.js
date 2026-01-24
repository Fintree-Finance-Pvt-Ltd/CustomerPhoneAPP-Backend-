import express from "express";
import { authenticateToken } from "../../middleware/authMiddleware.js";
import { sendSupportEmail } from "../../services/mail.service.js";
import db from "../../config/db.js";

const router = express.Router();

router.post("/send", authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().isEmpty) {
      return res.status(400).json({ message: "Message is required" });
    }

    //  From JWT
    const customerId = req.customerId;
    const lan = req.lan;

    //  Fetch customer info
    const [rows] = await db.query(
      `SELECT customer_name, email_id 
       FROM loan_booking_zypay_customer 
       WHERE lan = ? 
       LIMIT 1`,
      [lan]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const { customer_name, email_id } = rows[0];

    //  Send Email
    await sendSupportEmail({
      name: customer_name,
      email: email_id,
      message,
      lan,
    });

    res.json({ success: true, message: "Support message sent" });
  } catch (error) {
    console.error("Support error:", error);
    res.status(500).json({ message: "Failed to send support message" });
  }
});

export default router;
