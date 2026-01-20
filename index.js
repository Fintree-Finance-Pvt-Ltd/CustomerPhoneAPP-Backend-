// import express from "express";
// import db from "./config/db.js";
// import cors from "cors";

// const app = express();

// app.use(cors());
// app.use(express.json());

// // ================= TEST API =================
// app.get("/api/test", (req, res) => {
//   res.json({ message: "Backend working" });
// });

// // ================= CUSTOMERS =================
// app.get("/api/customers", (req, res) => {
//   db.query("SELECT * FROM customers", (err, results) => {
//     if (err) return res.status(500).json(err);
//     res.json(results);
//   });
// });

// // ================= DOCUMENTS =================
// app.get("/api/documents/:customerId", (req, res) => {
//   const { customerId } = req.params;

//   db.query(
//     "SELECT document_name, document_type, document_url FROM documents WHERE customer_id = ?",
//     [customerId],
//     (err, results) => {
//       if (err) return res.status(500).json(err);
//       res.json(results);
//     }
//   );
// });

// // ================= PROFILE =================
// app.get("/api/profile/:id", (req, res) => {
//   db.query(
//     "SELECT * FROM customers WHERE id = ?",
//     [req.params.id],
//     (err, results) => {
//       if (err) return res.status(500).json(err);
//       res.json(results[0]);
//     }
//   );
// });

// // ================= LOGIN =================
// app.post("/api/login", (req, res) => {
//   const { email } = req.body;

//   db.query(
//     "SELECT * FROM customers WHERE email = ?",
//     [email],
//     (err, results) => {
//       if (err) return res.status(500).json(err);
//       if (results.length === 0)
//         return res.status(401).json({ message: "Invalid user" });

//       res.json({
//         status: "success",
//         customer: results[0],
//       });
//     }
//   );
// });

// // ================= LOAN DETAILS =================
// app.get("/api/loan/:customerId", (req, res) => {
//   const { customerId } = req.params;

//   db.query(
//     "SELECT * FROM loans WHERE customer_id = ?",
//     [customerId],
//     (err, results) => {
//       if (err) return res.status(500).json(err);

//       if (results.length === 0) {
//         return res.json({});
//       }

//       res.json(results[0]); // ✅ SINGLE OBJECT
//     }
//   );
// });

// // ================= START SERVER (LAST LINE) =================
// app.listen(2000, () => {
//   console.log("Server running on http://localhost:2000");
// });
