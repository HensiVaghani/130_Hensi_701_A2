import { Router } from "express";
import Admin from "../models/Admin.js";
import bcrypt from "bcrypt";

const router = Router();

router.get("/login", (req, res) => res.render("login", { error: null }));

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (!admin) return res.render("login", { error: "Invalid credentials" });
  const ok = await admin.verify(password);
  if (!ok) return res.render("login", { error: "Invalid credentials" });
  req.session.adminId = admin._id.toString();
  res.redirect("/dashboard");
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

export default router;
