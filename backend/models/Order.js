const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product:     { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name:        { type: String, required: true },
  image:       { type: String },
  price:       { type: Number, required: true },
  quantity:    { type: Number, required: true, min: 1 },
  carbonGrams: { type: Number, required: true }, // per unit × qty
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    orderItems: [orderItemSchema],

    shippingAddress: {
      fullName: String,
      address:  String,
      city:     String,
      state:    String,
      pincode:  String,
      country:  { type: String, default: "India" },
    },

    paymentMethod:  { type: String, default: "COD" },
    paymentResult:  {
      id: String, status: String, updateTime: String, email: String,
    },

    totalPrice:       { type: Number, required: true },
    shippingPrice:    { type: Number, default: 0 },
    taxPrice:         { type: Number, default: 0 },

    // Carbon
    totalCarbonGrams: { type: Number, required: true },
    carbonOffset:     { type: Boolean, default: false }, // user opted to offset

    // Blockchain
    blockchainTxHash:    { type: String, default: "" },
    blockchainRecorded:  { type: Boolean, default: false },
    blockchainVerified:  { type: Boolean, default: false },

    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    isPaid:      { type: Boolean, default: false },
    paidAt:      Date,
    isDelivered: { type: Boolean, default: false },
    deliveredAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
