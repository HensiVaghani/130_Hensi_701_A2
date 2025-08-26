// routes/cart.js
import express from "express";
import Cart from "../models/Cart.js";
const router = express.Router();

router.post("/add", async (req, res) => {
  const { userId, productId, quantity } = req.body;
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  // Check if product already in cart
  const item = cart.items.find(i => i.product.toString() === productId);
  if (item) {
    item.quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }
  await cart.save();
  res.json(cart);
});

router.get("/:userId", async (req, res) => {
  const cart = await Cart.findOne({ user: req.params.userId }).populate("items.product");
  res.json(cart || { items: [] });
});

export default router;