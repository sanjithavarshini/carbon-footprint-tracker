const express = require("express");
const { ethers } = require("ethers");
const Order   = require("../models/Order");
const User    = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// ABI — only the functions we need
const CONTRACT_ABI = [
  "function recordCarbon(string orderId, uint256 totalCarbonGrams, string[] productIds, string[] productNames, uint256[] carbonPerUnit, uint256[] quantities, string ipfsHash) external",
  "function verifyRecord(string orderId) external",
  "function getCarbonRecord(string orderId) external view returns (tuple(string orderId, address buyer, uint256 totalCarbonGrams, uint256 productCount, uint256 timestamp, bool verified, string ipfsHash))",
  "function getUserStats(address user) external view returns (uint256 totalCarbon, uint256 orderCount)",
  "function getTotalOrders() external view returns (uint256)",
  "event CarbonRecorded(string indexed orderId, address indexed buyer, uint256 totalCarbonGrams, uint256 timestamp)",
];

const getContract = (withSigner = false) => {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545");
  if (withSigner) {
    const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    return new ethers.Contract(process.env.CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  }
  return new ethers.Contract(process.env.CONTRACT_ADDRESS, CONTRACT_ABI, provider);
};

// POST /api/carbon/record  — record order carbon on blockchain
router.post("/record", protect, async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate("orderItems.product", "name carbonGramsPerUnit");
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  if (order.user.toString() !== req.user._id.toString())
    return res.status(403).json({ success: false, message: "Not authorized" });
  if (order.blockchainRecorded)
    return res.status(400).json({ success: false, message: "Already recorded on blockchain" });

  if (!process.env.CONTRACT_ADDRESS || !process.env.PRIVATE_KEY) {
    return res.status(503).json({ success: false, message: "Blockchain not configured" });
  }

  try {
    const contract = getContract(true);

    const productIds   = order.orderItems.map(i => i.product._id.toString());
    const productNames = order.orderItems.map(i => i.name);
    const carbonPerUnit= order.orderItems.map(i => BigInt(i.product.carbonGramsPerUnit || 0));
    const quantities   = order.orderItems.map(i => BigInt(i.quantity));

    const tx = await contract.recordCarbon(
      orderId,
      BigInt(order.totalCarbonGrams),
      productIds,
      productNames,
      carbonPerUnit,
      quantities,
      ""
    );
    const receipt = await tx.wait();

    // Save tx hash to order
    await Order.findByIdAndUpdate(orderId, {
      blockchainTxHash:   receipt.hash,
      blockchainRecorded: true,
    });

    res.json({
      success: true,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      message: "Carbon data recorded on blockchain ✅",
    });
  } catch (err) {
    console.error("Blockchain error:", err.message);
    res.status(500).json({ success: false, message: "Blockchain transaction failed: " + err.message });
  }
});

// GET /api/carbon/verify/:orderId
router.get("/verify/:orderId", async (req, res) => {
  if (!process.env.CONTRACT_ADDRESS)
    return res.status(503).json({ success: false, message: "Blockchain not configured" });

  try {
    const contract = getContract();
    const record = await contract.getCarbonRecord(req.params.orderId);
    res.json({
      success: true,
      record: {
        orderId:          record.orderId,
        buyer:            record.buyer,
        totalCarbonGrams: record.totalCarbonGrams.toString(),
        productCount:     record.productCount.toString(),
        timestamp:        new Date(Number(record.timestamp) * 1000).toISOString(),
        verified:         record.verified,
      },
    });
  } catch (err) {
    res.status(404).json({ success: false, message: "Record not found on blockchain" });
  }
});

// POST /api/carbon/verify-admin/:orderId  (admin only)
router.post("/verify-admin/:orderId", protect, adminOnly, async (req, res) => {
  try {
    const contract = getContract(true);
    const tx = await contract.verifyRecord(req.params.orderId);
    await tx.wait();

    await Order.findByIdAndUpdate(req.params.orderId, { blockchainVerified: true });

    res.json({ success: true, message: "Record verified on blockchain ✅" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/carbon/leaderboard  — top eco-friendly users
router.get("/leaderboard", async (req, res) => {
  const users = await User.find({ totalOrders: { $gt: 0 } })
    .sort({ ecoScore: -1, totalCarbonGrams: 1 })
    .limit(10)
    .select("name ecoScore totalCarbonGrams totalOrders avatar");

  res.json({ success: true, leaderboard: users });
});

// GET /api/carbon/stats  — platform-wide stats
router.get("/stats", async (req, res) => {
  const [totalOrders, totalCarbonResult, userCount] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$totalCarbonGrams" } } }]),
    User.countDocuments(),
  ]);

  const totalCarbon = totalCarbonResult[0]?.total || 0;

  res.json({
    success: true,
    stats: {
      totalOrders,
      totalCarbonGrams: totalCarbon,
      totalCarbonKg: (totalCarbon / 1000).toFixed(2),
      userCount,
    },
  });
});

// GET /api/carbon/my  — logged-in user carbon history
router.get("/my", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id, blockchainRecorded: true })
    .select("totalCarbonGrams orderItems createdAt blockchainTxHash blockchainVerified")
    .sort({ createdAt: -1 });

  const monthlyCarbon = {};
  orders.forEach(o => {
    const month = o.createdAt.toISOString().slice(0, 7);
    monthlyCarbon[month] = (monthlyCarbon[month] || 0) + o.totalCarbonGrams;
  });

  res.json({
    success: true,
    user: {
      totalCarbonGrams: req.user.totalCarbonGrams,
      ecoScore:         req.user.ecoScore,
      totalOrders:      req.user.totalOrders,
    },
    orders,
    monthlyCarbon,
  });
});

module.exports = router;
