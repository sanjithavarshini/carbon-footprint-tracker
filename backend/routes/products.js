const express  = require("express");
const Product  = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/products  — list with filters
router.get("/", async (req, res) => {
  const {
    keyword, category, carbonLabel, minPrice, maxPrice,
    sortBy = "createdAt", page = 1, limit = 12,
  } = req.query;

  const query = { isActive: true };
  if (keyword)     query.name = { $regex: keyword, $options: "i" };
  if (category)    query.category = category;
  if (carbonLabel) query.carbonLabel = carbonLabel;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  const sortMap = {
    createdAt:   { createdAt: -1 },
    priceAsc:    { price: 1 },
    priceDesc:   { price: -1 },
    carbonAsc:   { carbonGramsPerUnit: 1 },
    carbonDesc:  { carbonGramsPerUnit: -1 },
    rating:      { avgRating: -1 },
  };

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);

  const products = await Product.find(query)
    .sort(sortMap[sortBy] || { createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    products,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

// GET /api/products/categories
router.get("/categories", async (req, res) => {
  const cats = await Product.distinct("category");
  res.json({ success: true, categories: cats });
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });
  res.json({ success: true, product });
});

// POST /api/products  (admin)
router.post("/", protect, adminOnly, async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// PUT /api/products/:id  (admin)
router.put("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });
  res.json({ success: true, product });
});

// DELETE /api/products/:id  (admin)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: "Product deactivated" });
});

// POST /api/products/:id/review
router.post("/:id/review", protect, async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Product not found" });

  const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) return res.status(400).json({ success: false, message: "Already reviewed" });

  product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment });
  product.numReviews = product.reviews.length;
  product.avgRating  = product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length;
  await product.save();

  res.status(201).json({ success: true, message: "Review added" });
});

module.exports = router;
