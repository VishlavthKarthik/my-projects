# 🚀 Full-Stack Engineering Portfolio Projects

Welcome to the collection of production-grade applications and REST APIs built with **Node.js, Express, MySQL, WebSockets (Socket.IO), and modern interactive web UIs**.

---

## 📂 Projects Directory

| # | Project Name | Tech Stack | Description | Status |
|---|---|---|---|---|
| 1 | [**Task Manager REST API**](./-Task-Manager-API-Backend-Node.js-MySQL-) | Node.js, Express, MySQL2, JWT, Helmet | Enterprise Task & Workflow Management API with RBAC, database schema, filtering, search, metrics & interactive docs explorer | ✅ Complete & Tested |
| 2 | [**ApexMart - FullStack E-Commerce**](./FullStack_Ecommerce_App) | Node.js, Express, REST API, Tailwind CSS | Full-Stack Storefront with product catalog, cart drawer, multi-step checkout, tracking & admin dashboard | ✅ Complete & Tested |
| 3 | [**PulseChat - Real-Time Chat App**](./real-time-chat-app) | Node.js, Socket.IO, WebSockets, Express | Real-time multi-channel collaboration platform with direct messaging, presence tracking, typing indicators & reactions | ✅ Complete & Tested |

---

## 🛠️ Global Quick Start & Testing

### 1. Test All Projects
Run the automated test suites across all three projects simultaneously:
```bash
npm run test:all
```

---

## 📖 Individual Project Guides

### 1. [Task Manager REST API Backend](./-Task-Manager-API-Backend-Node.js-MySQL-)
- **Directory**: `/-Task-Manager-API-Backend-Node.js-MySQL-`
- **Default Port**: `5000`
- **Key Highlights**:
  - Secure JWT authentication with `bcryptjs` password hashing.
  - Complete MySQL schema (`database/schema.sql`) with tables for `users`, `tasks`, `categories`, and `task_history`.
  - Advanced filtering (`status`, `priority`, `search`, `page`, `limit`), sorting, and task stats endpoint (`/api/v1/tasks/stats`).
  - Interactive browser documentation UI on `http://localhost:5000`.

### 2. [Full-Stack E-Commerce Web App](./FullStack_Ecommerce_App)
- **Directory**: `/FullStack_Ecommerce_App`
- **Default Port**: `4000`
- **Key Highlights**:
  - Pre-seeded rich catalog of 20+ products across multiple categories with HD images.
  - Slide-out interactive Cart Drawer with promo codes, subtotal & tax calculations.
  - Multi-step checkout with simulated payments & printable invoice tracking.
  - Role-based Admin Dashboard with sales metrics, inventory management & order updates.

### 3. [Real-Time Collaboration & Chat App](./real-time-chat-app)
- **Directory**: `/real-time-chat-app`
- **Default Port**: `3000`
- **Key Highlights**:
  - Sub-millisecond real-time communication via Socket.IO.
  - Public channels (`#general`, `#tech-talk`, `#random`, `#project-updates`) + custom channel creation.
  - 1-on-1 private Direct Messages with online presence indicators (online / away / busy).
  - Live typing indicator, emoji reaction badges, and search.

---

## 👨‍💻 Author
**Vishlavth Karthik**  
- GitHub: [@VishlavthKarthik](https://github.com/VishlavthKarthik)

---

## 📄 License
MIT License. Open-source and free to use.
