import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  // Create parent categories
  const electronics = await Category.create({ name: "Electronics" });
  const fashion = await Category.create({ name: "Fashion" });

  // Create child categories
  const mobiles = await Category.create({ name: "Mobiles", parent: electronics._id });
  const laptops = await Category.create({ name: "Laptops", parent: electronics._id });
  const mensWear = await Category.create({ name: "Men's Wear", parent: fashion._id });
  const womensWear = await Category.create({ name: "Women's Wear", parent: fashion._id });

  // Create products
  const products = [
    { name: "iPhone 14", price: 80000, category: mobiles._id },
    { name: "Samsung Galaxy S23", price: 70000, category: mobiles._id },
    { name: "Dell XPS 13", price: 90000, category: laptops._id },
    { name: "T-Shirt", price: 500, category: mensWear._id },
    { name: "Jeans", price: 1200, category: mensWear._id },
    { name: "Dress", price: 1500, category: womensWear._id }
  ];

  for (const prod of products) {
    await Product.create(prod);
    console.log(`Seeded product: ${prod.name}`);
  }

  mongoose.disconnect();
  console.log("All sample categories and products seeded!");
}

seed();