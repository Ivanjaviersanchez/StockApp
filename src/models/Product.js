import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 1
  },
  stock: {
    type: Number,
    required: true,
    min: 0
  },
  barcode: {
    type: String,
    required: true,
    unique: true
  },
  image: {
    type: String
  }
}, {
  timestamps: true
});

export default mongoose.model("Product", productSchema);