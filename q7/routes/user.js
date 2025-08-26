import express from "express";
import Product from "../models/Product.js";
const router = express.Router();

router.get("/products", async (req, res) => {
  const products = await Product.find().populate("category");
  res.json(products);
});

export default router;