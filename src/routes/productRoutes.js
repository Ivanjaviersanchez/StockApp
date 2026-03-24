import express from "express";
import {
  getProducts,
  getProductByBarcode,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";

import { upload } from "../config/multer.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/id/:id", getProductById);
router.get("/barcode/:code", getProductByBarcode);
router.post("/", upload.single("image"), createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;