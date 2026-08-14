# 📦 WareSphere — Enterprise Fashion & Apparel WMS

[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg?style=flat&logo=FastAPI&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF.svg?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![SQLite](https://img.shields.io/badge/SQLite-3.0-003B57.svg?style=flat&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

**WareSphere** is a high-performance, full-stack **Warehouse Management System (WMS)** built specifically for **Fashion, Clothing & Apparel Logistics**. It enables multi-warehouse inventory control, size & color matrix tracking, order lifecycle fulfillment, inbound receiving, audit logging, and features an integrated **AI Logistics Assistant**.

---

## 🚀 Main Features

* 👗 **Apparel Inventory Matrix**: Manage stock levels, size variants (S, M, L, XL, 32, etc.), color variations, SKUs, reserve allocations, and damaged item reporting.
* 🏬 **Multi-Fulfillment Centers**: Seamlessly monitor stock across distinct fulfillment centers (e.g., *Reno Fulfillment Center*, *Columbus Fulfillment Center*).
* 🛒 **Order Processing Lifecycle**: Track customer orders through complete stages: `Pending` ➔ `Reserved` ➔ `Picking` ➔ `Packed` ➔ `Ready` ➔ `Shipped` with carrier integration (FedEx, UPS, DHL).
* 🚛 **Inbound Receiving Flow**: Process inbound supplier shipments, match expected vs. received quantities, and auto-update stock levels.
* 🤖 **Embedded AI Assistant**: Ask questions in plain English regarding low-stock items, top apparel categories, warehouse allocations, and reorder metrics.
* 🔔 **Real-Time Alert Center**: Automated notifications for critical stock levels, low-stock thresholds, and warehouse activities.
* 📜 **Comprehensive Audit Trail**: Track every item movement, order status change, user action, and quantity adjustment with detailed timestamps.
* 🔐 **Role-Based Access Control (RBAC)**: Fine-grained permissions for `Super Admin`, `Manager`, `Staff`, and `Viewer`.

---

## 🎨 Technology Stack

### **Backend**
* **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.10+)
* **Database & ORM**: SQLAlchemy with SQLite (production-ready for PostgreSQL / MySQL)
* **Authentication**: OAuth2 JWT Bearer Tokens with Passlib (`bcrypt`) hashing
* **Validation**: Pydantic v2 schemas

### **Frontend**
* **Framework**: React 18 with TypeScript
* **Build Tool**: [Vite](https://vitejs.dev/)
* **Styling**: Tailwind CSS & Lucide Icons
* **Animations & UI**: Framer Motion, Recharts & Canvas Confetti
* **API Client**: Axios with centralized request interceptors

---

## 📁 Repository Structure

```text
WareSphere/
├── backend/
│   ├── app/
│   │   ├── api/          # API Route Controllers (auth, products, inventory, orders, etc.)
│   │   ├── core/         # Core config & JWT security utilities
│   │   ├── crud/         # Data Access Layer / Database operations
│   │   ├── db/           # Database engine & session management
│   │   ├── models/       # SQLAlchemy ORM Models
│   │   ├── schemas/      # Pydantic Schemas & DTOs
│   │   ├── services/     # Business logic & AI logistics algorithms
│   │   └── main.py       # FastAPI Application Entrypoint
│   ├── seed.py           # Database seeder with realistic fashion WMS dataset
│   ├── test_receive_flow.py # Automated integration tests for inbound flow
│   ├── requirements.txt  # Backend dependencies
│   └── Dockerfile.backend
│
├── frontend/
│   ├── src/
│   │   ├── components/   # UI Layout, Header, AIAssistantDrawer, Modals
│   │   ├── pages/        # Dashboard, Inventory, Orders, Receiving, Audit, Settings
│   │   ├── services/     # Axios API services
│   │   ├── types/        # TypeScript interfaces
│   │   ├── App.tsx       # Main router & app composition
│   │   └── index.css     # Global styles & Tailwind directives
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile.frontend
│
├── docker-compose.yml    # Container orchestration for backend & frontend
└── README.md
```

---

## 🛠️ Quick Start & Installation

### Option 1: Running with Docker Compose (Recommended)

1. Clone the repository:
   ```bash
   git clone https://github.com/ambule-28/WareSphere.git
   cd WareSphere
   ```

2. Spin up containers:
   ```bash
   docker compose up --build
   ```

3. Seed the database with sample data:
   ```bash
   docker compose exec backend python seed.py
   ```

---

### Option 2: Manual Local Setup

#### 1. Backend Setup (FastAPI)

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database
python seed.py

# Start Uvicorn server
python -m uvicorn app.main:app --reload --port 8000
```
* Backend API will run at: `http://localhost:8000`
* Swagger API Documentation: `http://localhost:8000/docs`

#### 2. Frontend Setup (React + Vite)

```bash
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```
* Application web interface will run at: `http://localhost:5173`

---

## 🔑 Default Test Accounts

After running `python seed.py`, the following demo accounts are available (all use password: `password`):

| Role | Email | Default Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@waresphere.com` | `password` | Full system control & settings |
| **Manager** | `manager@waresphere.com` | `password` | Apparel inventory & warehouse management |
| **Staff** | `staff@waresphere.com` | `password` | Receiving, order packing & stock adjustments |
| **Viewer** | `viewer@waresphere.com` | `password` | Read-only analytics & reporting |

---

## 🔌 Core API Routes

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/auth/token` | `POST` | Authenticate user & get JWT token |
| `/api/v1/stats` | `GET` | Dashboard KPI metrics & warehouse analytics |
| `/api/v1/products` | `GET`, `POST` | List & create fashion apparel products |
| `/api/v1/inventory` | `GET`, `PUT` | View inventory level & update stock matrix |
| `/api/v1/orders` | `GET`, `POST` | List & update customer orders |
| `/api/v1/ai/ask` | `POST` | Query WareSphere AI Logistics Assistant |
| `/api/v1/audit` | `GET` | Retrieve complete system audit logs |
| `/api/v1/notifications` | `GET`, `PUT` | System alerts & notification read states |

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.
