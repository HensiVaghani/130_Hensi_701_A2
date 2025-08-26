import express from "express";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
const router = express.Router();

// Add category
router.post("/category", async (req, res) => {
  const { name, parent } = req.body;
  const cat = await Category.create({ name, parent: parent || null });
  res.json(cat);
});

// Add product
router.post("/product", async (req, res) => {
  const { name, price, category } = req.body;
  const prod = await Product.create({ name, price, category });
  res.json(prod);
});

// List categories/products
router.get("/category", async (req, res) => res.json(await Category.find()));
router.get("/product", async (req, res) => res.json(await Product.find().populate("category")));

export default router;