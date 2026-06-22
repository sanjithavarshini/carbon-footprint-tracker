const express = require("express");
const User    = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/users/profile
router.get("/profile", protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/users/profile
router.put("/profile", protect, async (req, res) => {
  const { name, avatar, walletAddress } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, avatar, walletAddress },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
});

// GET /api/users  (admin)
router.get("/", protect, adminOnly, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, users });
});

module.exports = router;
