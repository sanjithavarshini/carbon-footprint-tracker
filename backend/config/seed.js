require("dotenv").config();
const mongoose = require("mongoose");
const Product  = require("../models/Product");
const User     = require("../models/User");

const connectDB = require("./db");

const sampleProducts = [
  {
    name: "Wireless Bluetooth Earbuds",
    description: "High-quality wireless earbuds with active noise cancellation and 30hr battery life.",
    price: 2499,
    category: "electronics",
    brand: "SoundWave",
    stock: 50,
    carbonGramsPerUnit: 3200,
    carbonBreakdown: { manufacturing: 2400, shipping: 500, packaging: 200, disposal: 100 },
    ecoBadges: ["recycled-packaging"],
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400",
  },
  {
    name: "Organic Cotton T-Shirt",
    description: "Sustainably sourced organic cotton tee, GOTS certified, available in 12 colours.",
    price: 799,
    category: "clothing",
    brand: "EcoWear",
    stock: 120,
    carbonGramsPerUnit: 450,
    carbonBreakdown: { manufacturing: 300, shipping: 80, packaging: 50, disposal: 20 },
    ecoBadges: ["organic", "carbon-neutral", "local"],
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
  },
  {
    name: "Bamboo Laptop Stand",
    description: "Ergonomic laptop stand crafted from sustainable bamboo. Adjustable height.",
    price: 1299,
    category: "furniture",
    brand: "GreenDesk",
    stock: 75,
    carbonGramsPerUnit: 320,
    carbonBreakdown: { manufacturing: 200, shipping: 80, packaging: 30, disposal: 10 },
    ecoBadges: ["recycled", "local", "carbon-neutral"],
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400",
  },
  {
    name: "4K Smart TV 55\"",
    description: "Ultra HD 4K Smart TV with HDR10+ and built-in streaming apps.",
    price: 42999,
    category: "electronics",
    brand: "VisionTech",
    stock: 20,
    carbonGramsPerUnit: 52000,
    carbonBreakdown: { manufacturing: 40000, shipping: 8000, packaging: 2000, disposal: 2000 },
    ecoBadges: [],
    image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400",
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "1L double-walled insulated water bottle. Keeps drinks cold 24h, hot 12h.",
    price: 699,
    category: "sports",
    brand: "HydroPure",
    stock: 200,
    carbonGramsPerUnit: 280,
    carbonBreakdown: { manufacturing: 180, shipping: 60, packaging: 20, disposal: 20 },
    ecoBadges: ["recycled", "carbon-neutral"],
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400",
  },
  {
    name: "Python Programming Masterclass",
    description: "Comprehensive Python book covering data structures, OOP, and ML basics.",
    price: 499,
    category: "books",
    brand: "TechPress",
    stock: 300,
    carbonGramsPerUnit: 150,
    carbonBreakdown: { manufacturing: 100, shipping: 30, packaging: 15, disposal: 5 },
    ecoBadges: ["recycled-packaging"],
    image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400",
  },
  {
    name: "Gaming Mechanical Keyboard",
    description: "RGB mechanical keyboard with Cherry MX switches and aluminium frame.",
    price: 5999,
    category: "electronics",
    brand: "PixelForce",
    stock: 40,
    carbonGramsPerUnit: 8500,
    carbonBreakdown: { manufacturing: 6500, shipping: 1200, packaging: 500, disposal: 300 },
    ecoBadges: [],
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400",
  },
  {
    name: "Yoga Mat — Natural Rubber",
    description: "Eco-friendly natural rubber yoga mat, non-slip, 6mm thick.",
    price: 1799,
    category: "sports",
    brand: "ZenFlex",
    stock: 90,
    carbonGramsPerUnit: 620,
    carbonBreakdown: { manufacturing: 400, shipping: 150, packaging: 50, disposal: 20 },
    ecoBadges: ["organic", "recycled"],
    image: "https://images.unsplash.com/photo-1601925228054-24fd434cd7d9?w=400",
  },
];

const adminUser = {
  name: "Admin",
  email: "admin@carbontracker.com",
  password: "Admin@123",
  role: "admin",
};

async function seed() {
  await connectDB();

  console.log("🌱 Seeding database...");

  await Product.deleteMany();
  await User.deleteMany({ role: "admin" });

  await Product.insertMany(sampleProducts);
  await User.create(adminUser);

  console.log(`✅ Seeded ${sampleProducts.length} products`);
  console.log("✅ Admin user created: admin@carbontracker.com / Admin@123");

  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
