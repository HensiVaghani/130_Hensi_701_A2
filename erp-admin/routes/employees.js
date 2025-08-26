import { Router } from "express";
import Employee from "../models/Employee.js";
import { mailer } from "../config/mailer.js";

const router = Router();

// Guard
function requireAdmin(req, res, next) {
  if (!req.session.adminId) return res.redirect("/login");
  next();
}

// Generate EMP ID: EMP0001 style
async function generateEmpId() {
  const last = await Employee.findOne().sort({ createdAt: -1 }).select("empId");
  const n = last?.empId ? parseInt(last.empId.slice(3)) + 1 : 1;
  return "EMP" + String(n).padStart(4, "0");
}
// Random initial password
function randomPassword(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random()*chars.length)]).join("");
}

router.get("/", requireAdmin, async (req, res) => {
  const employees = await Employee.find().sort({ createdAt: -1 });
  res.render("employees/list", { employees });
});

router.get("/new", requireAdmin, (req, res) => {
  res.render("employees/form", { employee: {}, action: "/employees/new" });
});

router.post("/new", requireAdmin, async (req, res) => {
  const empId = await generateEmpId();
  const initPassword = randomPassword();
  const { name, email, department, basic, hraPct, deductions } = req.body;

  const emp = new Employee({ empId, name, email, department, basic, hraPct, deductions });
  await emp.setPassword(initPassword);
  await emp.save();

  // Email the employee
  const t = mailer();
  await t.sendMail({
    from: process.env.FROM_EMAIL,
    to: emp.email,
    subject: `Welcome ${emp.name} – Your ERP credentials`,
    text: `Hi ${emp.name},\n\nYour Employee ID: ${emp.empId}\nInitial Password: ${initPassword}\n\nPlease change your password after first login.\n`,
  });

  res.redirect("/employees");
});

router.get("/edit/:id", requireAdmin, async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  res.render("employees/form", { employee, action: `/employees/edit/${employee._id}` });
});

router.post("/edit/:id", requireAdmin, async (req, res) => {
  const { name, email, department, basic, hraPct, deductions } = req.body;
  const emp = await Employee.findById(req.params.id);
  emp.name = name; emp.email = email; emp.department = department;
  emp.basic = Number(basic); emp.hraPct = Number(hraPct); emp.deductions = Number(deductions);
  await emp.save(); // recalculates salary
  res.redirect("/employees");
});

router.post("/delete/:id", requireAdmin, async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.redirect("/employees");
});

export default router;
