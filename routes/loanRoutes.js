import express from "express";
import { getAllLoans } from "../controllers/loanController.js";

const router = express.Router();

router.get("/loans", getAllLoans);

export default router;
