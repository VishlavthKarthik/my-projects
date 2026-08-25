# 🛒 ApexMart - Full-Stack E-Commerce Application

A complete, modern **Full-Stack E-Commerce Web Application** built with **Node.js, Express, RESTful APIs, and a responsive frontend UI**.

---

## 🌟 Features

- **Storefront & Product Catalog**:
  - Filter by category (`Audio`, `Wearables`, `Electronics`, `Footwear`, `Accessories`).
  - Real-time search with instant results.
  - Sorting (price, customer rating, featured).
  - High-res product galleries, dynamic pricing & sale discount calculations.
- **Shopping Cart & Checkout**:
  - Slide-out cart drawer with live quantity increments.
  - Subtotal, tax, and free-shipping calculations.
  - Multi-step checkout with shipping address validation and simulated payment processing.
- **Customer Account & Orders**:
  - JWT Authentication (Register, Login, Profile).
  - Order history with tracking number and live shipment status (`Processing`, `Shipped`, `Delivered`).
  - Customer product reviews and 5-star ratings.
- **Admin Management Dashboard**:
  - Real-time KPI metrics (Sales Revenue, Total Orders, Active Customers, Low-Stock alerts).
  - Product inventory management (Add new products, update prices, delete items).
  - Order fulfillment management (view customer orders, update delivery status).

---

## 🏗️ Architecture

```
FullStack_Ecommerce_App/
├── backend/
│   ├── config/                # App & Database configuration
│   ├── controllers/           # Auth, Products, Cart, Orders, Admin
│   ├── data/                  # Pre-seeded catalog data & persistence
│   ├── middleware/            # JWT auth & Admin authorization
│   ├── routes/                # REST API routes (/api/products, /api/cart, etc.)
│   └── server.js              # Express backend server
├── frontend/
│   └── public/
│       └── index.html         # Interactive Single Page Application
├── tests/
│   └── api.test.js            # Automated backend & API test suite
├── package.json               # Monorepo scripts
└── README.md
```

---

## 🚀 Quick Start

### 1. Installation
```bash
# Navigate to the project
cd FullStack_Ecommerce_App

# Install backend dependencies
cd backend && npm install && cd ..
```

### 2. Start the Application
```bash
# Start the full-stack server
npm start
```

Visit the application at: **`http://localhost:4000`**

### 3. Demo Credentials
| Role | Email | Password |
|---|---|---|
| **Customer** | `customer@ecommerce.com` | `user123` |
| **Admin** | `admin@ecommerce.com` | `admin123` |

---

## 🧪 Automated Testing

```bash
npm test
```

---

## 📄 License
MIT © [Vishlavth Karthik](https://github.com/VishlavthKarthik)
