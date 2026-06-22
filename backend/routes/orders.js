const express = require("express");
const Order   = require("../models/Order");
const User    = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders
router.post("/", protect, async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (!orderItems?.length)
    return res.status(400).json({ success: false, message: "No order items" });

  // Calculate totals
  const totalPrice = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalCarbonGrams = orderItems.reduce((s, i) => s + i.carbonGrams, 0);
  const shippingPrice = totalPrice > 500 ? 0 : 49;
  const taxPrice = +(totalPrice * 0.18).toFixed(2); // 18% GST

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || "COD",
    totalPrice: +(totalPrice + shippingPrice + taxPrice).toFixed(2),
    shippingPrice,
    taxPrice,
    totalCarbonGrams,
  });

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { totalCarbonGrams, totalOrders: 1 },
  });

  res.status(201).json({ success: true, order });
});

// GET /api/orders/my
router.get("/my", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("orderItems.product", "name image carbonGramsPerUnit");
  res.json({ success: true, orders });
});

// GET /api/orders/:id
router.get("/:id", protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin")
    return res.status(403).json({ success: false, message: "Not authorized" });
  res.json({ success: true, order });
});

// PUT /api/orders/:id/status  (admin)
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status, ...(status === "delivered" ? { isDelivered: true, deliveredAt: new Date() } : {}) },
    { new: true }
  );
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  res.json({ success: true, order });
});

// PUT /api/orders/:id/blockchain  — save blockchain tx hash
router.put("/:id/blockchain", protect, async (req, res) => {
  const { txHash } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  if (order.user.toString() !== req.user._id.toString())
    return res.status(403).json({ success: false, message: "Not authorized" });

  order.blockchainTxHash   = txHash;
  order.blockchainRecorded = true;
  await order.save();

  res.json({ success: true, order });
});

// GET /api/orders  (admin)
router.get("/", protect, adminOnly, async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Order.countDocuments();
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate("user", "name email");
  res.json({ success: true, orders, total });
});

module.exports = router;
