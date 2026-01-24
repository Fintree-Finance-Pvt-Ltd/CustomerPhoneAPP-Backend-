import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// ================= ROUTES =================
import authRoutes from "./routes/auth/auth.routes.js";
import loanRoutes from "./routes/loan/loan.routes.js";
import documentRoutes from "./routes/documents/documents.routes.js";
import repaymentRoutes from "./routes/repayments/repayments.routes.js";
import dashboardRoutes from "./routes/dashboard/dashboard.routes.js";
import profileRoutes from "./routes/profile/profile.routes.js";
import supportRoutes from "./routes/support/support.routes.js";

// ================= CONFIG =================
dotenv.config();

// ================= INITIALIZE APP =================
const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= BASE TEST =================
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend working" });
});

// ================= ROUTE MOUNTS =================
app.use("/api", authRoutes);        // /login
app.use("/api", dashboardRoutes);   // /dashboard
app.use("/api", profileRoutes);     // /profile
app.use("/api", loanRoutes);        // /loan-details
app.use("/api", documentRoutes);    // /documents
app.use("/api", repaymentRoutes);   // /repayments
app.use("/api/support", supportRoutes); // ✅ SUPPORT

export default app;
