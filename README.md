# 🌱 Carbon Footprint Tracker — E-Commerce Platform

A full-stack e-commerce platform that tracks and verifies carbon emissions per product using React, Node.js, MongoDB, and Ethereum smart contracts.

---

## 📁 Project Structure

```
carbon-tracker/
├── frontend/          # React app (Vite)
├── backend/           # Node.js + Express + MongoDB
├── contracts/         # Solidity smart contracts
└── docs/              # API docs
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas URI)
- MetaMask browser extension
- Hardhat (for smart contracts)

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # Fill in your values
npm run dev
```

Backend runs at: `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

### 3. Smart Contract Deployment (Hardhat)

```bash
cd contracts
npm install
npx hardhat compile
npx hardhat node                          # Local blockchain
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed contract address into `frontend/.env` and `backend/.env`.

---

## 🔑 Environment Variables

### backend/.env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/carbon_tracker
JWT_SECRET=your_jwt_secret_here
CONTRACT_ADDRESS=0x_deployed_contract_address
RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=hardhat_test_private_key
```

### frontend/.env
```
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=0x_deployed_contract_address
VITE_RPC_URL=http://127.0.0.1:8545
```

---

## 🌿 Features

| Feature | Description |
|---|---|
| 🛍️ Product Catalog | Browse products with real-time carbon scores |
| 🔥 Carbon Scoring | Each product has kg CO₂ equivalent data |
| ✅ Blockchain Verification | Carbon data recorded on Ethereum |
| 📊 Sustainability Dashboard | User carbon footprint history & analytics |
| 🏆 Eco Leaderboard | Top eco-friendly purchases ranked |
| 🔐 Auth | JWT-based user authentication |
| 🛒 Cart & Orders | Full shopping cart with carbon summary |
| 👑 Admin Panel | Manage products & carbon data |

---

## 📡 API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/products | Get all products |
| POST | /api/products | Add product (admin) |
| GET | /api/products/:id | Get single product |
| POST | /api/orders | Place order |
| GET | /api/orders/my | Get user orders |
| GET | /api/carbon/leaderboard | Top eco users |
| POST | /api/carbon/record | Record carbon on blockchain |
| GET | /api/carbon/verify/:txHash | Verify carbon record |

---

## 🏗️ Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, Recharts, ethers.js
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, ethers.js
- **Blockchain**: Solidity, Hardhat, ethers.js
- **Database**: MongoDB Atlas / Local

---

## 👩‍💻 Developer

**Sanjithavarshini M K** — Computer Science and Business Systems, RMD Engineering College
