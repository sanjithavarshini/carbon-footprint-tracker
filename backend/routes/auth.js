const express = require("express");
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || "7d" });

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password, walletAddress } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: "Name, email and password required" });

  const user = await User.create({ name, email, password, walletAddress });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: {
      _id: user._id, name: user.name, email: user.email,
      role: user.role, walletAddress: user.walletAddress,
      totalCarbonGrams: user.totalCarbonGrams, ecoScore: user.ecoScore,
    },
  });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ success: false, message: "Email and password required" });

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ success: false, message: "Invalid credentials" });

  const token = signToken(user._id);

  res.json({
    success: true,
    token,
    user: {
      _id: user._id, name: user.name, email: user.email,
      role: user.role, walletAddress: user.walletAddress,
      totalCarbonGrams: user.totalCarbonGrams, ecoScore: user.ecoScore,
    },
  });
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/wallet
router.put("/wallet", protect, async (req, res) => {
  const { walletAddress } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { walletAddress },
    { new: true }
  );
  res.json({ success: true, user });
});

module.exports = router;
