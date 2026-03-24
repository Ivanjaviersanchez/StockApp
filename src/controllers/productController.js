import Product from "../models/Product.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

export const getProducts = async (req, res) => {
  const products = await Product.find();
  res.json(products);
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: "No existe el producto con ese ID"
      });
    }

    res.json(product);

  } catch (error) {
    return res.status(400).json({
      error: "ID inválido"
    });
  }
};

export const getProductByBarcode = async (req, res) => {
  const product = await Product.findOne({ barcode: req.params.code });

  if (!product) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  res.json(product);
};

export const createProduct = async (req, res) => {
  try {
    const { name, price, stock, barcode } = req.body;

    // 🔴 1. Campos obligatorios
    if (!name || !price || !stock || !barcode) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios"
      });
    }

    // 🔴 2. Validar tipos
    if (isNaN(price) || isNaN(stock)) {
      return res.status(400).json({
        error: "Precio y stock deben ser números"
      });
    }

    // 🔴 3. Validar valores
    if (Number(price) <= 0 || Number(stock) < 0) {
      return res.status(400).json({
        error: "Valores inválidos"
      });
    }

    // 🔴 4. Validar barcode único
    const existingProduct = await Product.findOne({ barcode });
    if (existingProduct) {
      return res.status(400).json({
        error: "El código de barras ya existe"
      });
    }

    // 🔵 5. Subir imagen
    let imageUrl = null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.secure_url;

      // borrar archivo local
      fs.unlinkSync(req.file.path);
    }

    // 🟢 6. Crear producto (tu forma original)
    const product = new Product({
      ...req.body,
      price: Number(price),
      stock: Number(stock),
      image: imageUrl
    });

    await product.save();

    res.status(201).json(product);

  } catch (error) {
    console.log("🔥 ERROR REAL:", error);

    // 🔴 Manejo error duplicado (por si pasa igual)
    if (error.code === 11000) {
      return res.status(400).json({
        error: "El código de barras ya existe"
      });
    }

    res.status(500).json({ error: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { price, stock } = req.body;

    // 🔴 Validaciones opcionales en update
    if (price && isNaN(price)) {
      return res.status(400).json({
        error: "Precio inválido"
      });
    }

    if (stock && isNaN(stock)) {
      return res.status(400).json({
        error: "Stock inválido"
      });
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        ...(price && { price: Number(price) }),
        ...(stock && { stock: Number(stock) })
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(updated);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json({ message: "Producto eliminado" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
