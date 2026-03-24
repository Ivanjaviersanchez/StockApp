import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./src/config/mongo.js";
import productRoutes from "./src/routes/productRoutes.js";
import saleRoutes from "./src/routes/saleRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

connectDB();

app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server en puerto ${process.env.PORT}`);
});