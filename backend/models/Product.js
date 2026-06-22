const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price:       { type: Number, required: true, min: 0 },
    category:    {
      type: String,
      required: true,
      enum: ["electronics", "clothing", "food", "furniture", "books", "sports", "beauty", "other"],
    },
    image:       { type: String, default: "" },
    brand:       { type: String, default: "" },
    stock:       { type: Number, default: 0, min: 0 },

    // Carbon data
    carbonGramsPerUnit: { type: Number, required: true, min: 0 },   // CO2 grams
    carbonLabel: {
      type: String,
      enum: ["low", "medium", "high", "very-high"],
      default: "medium",
    },
    carbonBreakdown: {
      manufacturing: { type: Number, default: 0 },
      shipping:      { type: Number, default: 0 },
      packaging:     { type: Number, default: 0 },
      disposal:      { type: Number, default: 0 },
    },

    // Blockchain
    blockchainVerified: { type: Boolean, default: false },
    txHash:             { type: String, default: "" },

    // Eco badges
    ecoBadges: [{ type: String }], // e.g. ["recycled", "carbon-neutral", "local"]

    reviews:     [reviewSchema],
    numReviews:  { type: Number, default: 0 },
    avgRating:   { type: Number, default: 0 },

    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Auto-compute carbon label before save
productSchema.pre("save", function (next) {
  const g = this.carbonGramsPerUnit;
  if (g < 500)         this.carbonLabel = "low";
  else if (g < 2000)   this.carbonLabel = "medium";
  else if (g < 10000)  this.carbonLabel = "high";
  else                 this.carbonLabel = "very-high";
  next();
});

module.exports = mongoose.model("Product", productSchema);
