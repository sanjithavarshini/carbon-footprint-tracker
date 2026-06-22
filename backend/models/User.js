const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role:     { type: String, enum: ["user", "admin"], default: "user" },
    avatar:   { type: String, default: "" },
    walletAddress: { type: String, default: "" },

    // Carbon stats (denormalized for quick reads)
    totalCarbonGrams: { type: Number, default: 0 },
    totalOrders:      { type: Number, default: 0 },
    ecoScore:         { type: Number, default: 100 }, // 0-100
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Compute eco score based on carbon (lower carbon = higher score)
userSchema.methods.computeEcoScore = function () {
  // Score degrades by 1 point per 500g CO2
  const deduction = Math.floor(this.totalCarbonGrams / 500);
  this.ecoScore = Math.max(0, 100 - deduction);
};

module.exports = mongoose.model("User", userSchema);
