import express from "express";
import cors from "cors";
import db from "./config/db.js";

const app = express();

app.use(cors());
app.use(express.json());

console.log(" app.js loaded");

// ================= TEST =================
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend working" });
});

// ================= LOAN INFO DETAILS (SINGLE TABLE) =================
app.get("/api/loan-info/:customerId", (req, res) => {
  const { customerId } = req.params;

  const sql = `
    SELECT
      login_date,
      lan,
      customer_id,
      customer_name,
      first_name,
      last_name,
      gender,
      dob,
      mobile_number,
      email_id,
      loan_amount,
      interest_rate,
      loan_tenure,
      emi_amount,
      product,
      lender,
      employment_type,
      net_monthly_income,
      bank_name,
      account_number,
      ifsc,
      status,
      agreement_date,
      disbursement_date,
      brand_name,
      model_name,
      storage,
      color
    FROM loan_booking_zypay_customer
    WHERE customer_id = ?
    LIMIT 1
  `;

  db.query(sql, [customerId], (err, results) => {
    if (err) {
      console.error(" Loan Info SQL Error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.json({});
    }

    res.json(results[0]);
  });
});

// ================= START SERVER (THIS WAS MISSING ) =================
const PORT = 5000;

app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});


// ===============================
// REPAYMENTS (FROM manual_rps_zypay BY LAN)
// ===============================
app.get("/api/repayments/:lan", (req, res) => {
  const { lan } = req.params;

  const sql = `
    SELECT
      due_date,
      status,
      emi,
      interest,
      principal,
      opening,
      closing,
      remaining_amount,
      payment_date,
      dpd
    FROM manual_rps_zypay
    WHERE lan = ?
    ORDER BY due_date ASC
  `;

  db.query(sql, [lan], (err, results) => {
    if (err) {
      console.error("Repayment API error:", err);
      return res.status(500).json(err);
    }

    res.json(results);
  });
});


// ================= DOCUMENTS BY LAN =================
app.get("/api/documents/:lan", (req, res) => {
  const { lan } = req.params;

  const sql = `
    SELECT 
      id,
      doc_name,
      original_name,
      file_name,
      source_url,
      uploaded_at
    FROM loan_documents
    WHERE lan = ?
    ORDER BY uploaded_at DESC
  `;

  db.query(sql, [lan], (err, results) => {
    if (err) {
      console.error("Documents API error:", err);
      return res.status(500).json(err);
    }
    res.json(results);
  });
});
