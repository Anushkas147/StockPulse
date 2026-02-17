# ⚡ StockPulse — Smart Inventory Management System

A full-stack inventory management system built with **Spring Boot** and **React**, featuring real-time stock tracking, dispatch & ordering workflows, category management, and analytics.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📦 **Product Management** | Add, edit, delete products with name, quantity, and category |
| 🔍 **Instant Search** | Filter products by name, code, or category in real-time |
| 🚀 **Dispatch** | Dispatch products when stock meets required levels |
| 📥 **Order More** | Place orders with quantity controls when stock is low |
| ↩️ **Undo** | Revert last action using a stack-based undo system |
| 📈 **Analytics** | Stock health %, category breakdown, items needing attention |
| 📋 **Activity Log** | Tracks all actions (add, delete, dispatch, order, edit, undo) |
| 🏷️ **Categories** | Organize products: Electronics, Food & Beverage, Office Supplies, etc. |
| 📊 **Status Badges** | Visual indicators: In Stock (green), Low Stock (amber), Critical (red) |

---

## 🏗️ Tech Stack

### Backend
- **Java 17** + **Spring Boot**
- **Spring Data JPA** + **H2 Database** (in-memory)
- **REST API** with full CRUD + dispatch, order, undo endpoints

### Frontend
- **React 18** with functional components & hooks
- **React Router** for navigation
- **Axios** for API communication
- **React Toastify** for notifications
- Clean **white & teal** design with Inter font

### Data Structures Used
- **HashMap** — O(1) product lookup by code
- **Stack** — Undo functionality (last-in, first-out)
- **Queue** — Pending order management (first-in, first-out)
- **LinkedList** — Activity log with bounded size

---

## 🚀 Getting Started

### Prerequisites
- **Java 17+** and **Maven** (or use the included Maven wrapper)
- **Node.js 16+** and **npm**

### 1. Start the Backend
```bash
cd Backend/backend
./mvnw spring-boot:run      # Linux/Mac
.\mvnw.cmd spring-boot:run  # Windows
```
The API starts at **http://localhost:8080**

### 2. Start the Frontend
```bash
cd Frontend/inventory_1
npm install
npm start
```
The app opens at **http://localhost:3000**

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/items` | List all products (supports `?search=` and `?category=` params) |
| `POST` | `/api/items` | Add a new product |
| `PUT` | `/api/items/{code}` | Update a product |
| `DELETE` | `/api/items/{code}` | Delete a product |
| `POST` | `/api/dispatch` | Dispatch a product (deducts required from available) |
| `POST` | `/api/order` | Order more stock |
| `POST` | `/api/undo` | Undo last action |
| `GET` | `/api/stats` | Dashboard statistics |
| `GET` | `/api/activity` | Recent activity log |

---

## 📂 Project Structure

```
DS Project/
├── Backend/backend/
│   └── src/main/java/com/example/backend/
│       ├── controller/InventoryController.java
│       ├── service/InventoryService.java
│       ├── model/Product.java
│       └── repository/ProductRepository.java
├── Frontend/inventory_1/
│   └── src/
│       ├── App.js / App.css
│       ├── api.js
│       ├── components/  (Navbar, ItemModal, ItemTable)
│       └── pages/       (Dashboard, Items, Analytics)
└── README.md
```

---

## 🎨 UI Preview

- **Dashboard** — Stat cards, quick actions, activity feed
- **Inventory** — Searchable table with status badges, inline modals for dispatch/order/edit
- **Analytics** — Stock health chart, category breakdown, items needing attention

---

## 📝 License

This project is for educational purposes.
