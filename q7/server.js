import express from "express";
import dotenv from "dotenv";
import path from "path";
import { connectDB } from "./config/db.js";
import adminRoutes from "./routes/admin.js";
import userRoutes from "./routes/user.js";
import cartRoutes from "./routes/cart.js";
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use(express.static(path.join(process.cwd(), "views")));

connectDB(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => { console.error("MongoDB error:", err); process.exit(1); });

app.use("/admin", adminRoutes);
app.use("/user", userRoutes);
app.use("/cart", cartRoutes);

app.get("/cart.html", (req, res) => 
  res.sendFile(path.join(process.cwd(), "views", "user", "cart.html"))
);
app.get("/", (req, res) => res.sendFile(path.join(process.cwd(), "views", "user", "shop.html")));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Shopping Cart running at http://localhost:${PORT}`));