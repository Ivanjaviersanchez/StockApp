import express from "express";
import { 
  createSale, 
  getTotalSales, 
  getSalesByDay, 
  getSalesByDateRange 
} from "../controllers/saleController.js";

const router = express.Router();

router.post("/", createSale);
router.get("/", getSalesByDateRange); // 👈 único GET principal
router.get("/total", getTotalSales);
router.get("/by-day", getSalesByDay);

export default router;