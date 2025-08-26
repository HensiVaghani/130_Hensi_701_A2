import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  username: String,
  passwordHash: String,
  isAdmin: { type: Boolean, default: false }
});
export default mongoose.model("User", userSchema);