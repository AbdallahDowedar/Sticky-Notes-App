import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { encrypt } from "../utils/encryption.js";

// Signup

export const signup = async (req, res) => {
  try {
    const { name, email, password, phone, age } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists." });
    }

    const encryptedPhone = encrypt(phone);
    const user = new User({
      name,
      email,
      password,
      phone: encryptedPhone,
      age,
    });
    await user.save();

    res.status(201).json({ message: "User added successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Authentication failed" });
    }

    if (password !== user.password) {
      return res.status(401).json({ message: "Authentication failed" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.json({ message: "Login successfully", token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update User

export const updateUser = async (req, res) => {
  try {
    const { name, email, phone, age } = req.body;
    const userId = req.user._id;

    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists." });
      }
    }

    const updates = { name, email, phone, age };
    if (phone) updates.phone = encrypt(phone);

    const user = await User.findByIdAndUpdate(userId, updates, { new: true });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete User

export const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get User

export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default {
  signup,
  login,
  updateUser,
  deleteUser,
  getUser,
};
