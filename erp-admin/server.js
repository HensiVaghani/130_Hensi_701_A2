// server.js
import "dotenv/config";
import express from "express";
import methodOverride from "method-override";
import { connectDB } from "./config/db.js";
import { sessionMiddleware } from "./config/session.js";
import Admin from "./models/Admin.js";
import expressEjsLayouts from "express-ejs-layouts";

import authRoutes from "./routes/auth.js";
import employeeRoutes from "./routes/employees.js";

import bcrypt from "bcrypt";

const app = express();

async function startServer() {
  // connect to DB
  await connectDB(process.env.MONGO_URI);

  // seed admin if none exists
  const existingAdmin = await Admin.findOne({ username: "admin" });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await Admin.create({ username: "admin", passwordHash });
    console.log("✅ Seeded admin: username=admin, password=admin123");
  }

  // middlewares
  app.set("view engine", "ejs");
  app.set("layout", "layout"); // default layout file: views/layout.ejs
  app.use(expressEjsLayouts);
  app.use(express.urlencoded({ extended: true }));
  app.use(methodOverride("_method"));
  app.use(sessionMiddleware());

  // expose session to templates
  app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
  });

  // routes
  app.get("/", (req, res) => {
    res.redirect("/login");
  });
  app.use("/", authRoutes);
  app.get("/dashboard", (req, res) =>
    req.session.adminId ? res.render("dashboard") : res.redirect("/login")
  );
  app.use("/employees", employeeRoutes);

  // start server
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () =>
    console.log(`✅ ERP Admin running at http://localhost:${PORT}`)
  );
}

// call async starter
startServer().catch((err) => {
  console.error("❌ Failed to start server:", err);
});
