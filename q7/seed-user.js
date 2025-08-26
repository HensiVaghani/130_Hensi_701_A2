import mongoose from "mongoose";
import User from "./models/User.js";
import dotenv from "dotenv";
dotenv.config();

async function seedUser() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const user = await User.create({
    username: "testuser",
    passwordHash: "testpass", 
    isAdmin: false
  });

  console.log("User seeded! _id:", user._id);
  mongoose.disconnect();
}

seedUser();