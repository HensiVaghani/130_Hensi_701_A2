import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Employee from "./models/Employee.js";
import dotenv from "dotenv";
dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const passwordHash = await bcrypt.hash("hensi123", 10);
  await Employee.create({
    empid: "E056",
    name: "Hensi Vaghani",
    email: "hensi@gmail.com",
    passwordHash,
    salary: 60000,
    department: "IT"
  });
  console.log("Employee seeded!");
  mongoose.disconnect();
}

seed();