

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../model/Admin.js";

export const adminLogin = async (req, res) => {
  try {
    const { email: rawEmail, password } = req.body || {};
    const email = rawEmail ? rawEmail.trim() : undefined;

    console.log('email', email)
    console.log('password', password)
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({ email });
    console.log('admin', admin)
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    console.log('admin', admin)
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      role: "admin",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};
import Seller from "../model/Seller.js";

export const createSeller = async (req, res) => {
  try {
    const { name, email, mobileNo, country, state, skills, password } = req.body || {};

    if (!name || !email || !mobileNo || !country || !state || !skills || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingSeller = await Seller.findOne({ email });
    if (existingSeller) {
      return res.status(400).json({ success: false, message: "Seller with this email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newSeller = new Seller({
      name,
      email,
      mobileNo,
      country,
      state,
      skills,
      password: hashedPassword,
    });

    await newSeller.save();

    return res.status(201).json({ success: true, message: "Seller created successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};

export const getSellers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const sellers = await Seller.find().select("-password").skip(skip).limit(limit);
    const total = await Seller.countDocuments();

    return res.status(200).json({
      success: true,
      data: sellers,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};
