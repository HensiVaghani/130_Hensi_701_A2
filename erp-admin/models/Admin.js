import mongoose from "mongoose";
import bcrypt from "bcrypt";

const adminSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  passwordHash: String
});

adminSchema.methods.verify = function (pw) {
  return bcrypt.compare(pw, this.passwordHash);
};

export default mongoose.model("Admin", adminSchema);
