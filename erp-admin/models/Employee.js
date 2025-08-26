import mongoose from "mongoose";
import bcrypt from "bcrypt";

const employeeSchema = new mongoose.Schema({
  empId: { type: String, unique: true },         // e.g., EMP0001
  name: String,
  email: { type: String, unique: true },
  department: String,
  basic: { type: Number, default: 0 },
  hraPct: { type: Number, default: 40 },         // % of basic
  deductions: { type: Number, default: 0 },
  gross: Number,
  net: Number,
  passwordHash: String                            // login password (hashed)
}, { timestamps: true });

employeeSchema.pre("save", function (next) {
  const hra = (this.basic * (this.hraPct || 0)) / 100;
  this.gross = this.basic + hra;
  this.net = this.gross - (this.deductions || 0);
  next();
});

// Helper: set password
employeeSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
};

export default mongoose.model("Employee", employeeSchema);
