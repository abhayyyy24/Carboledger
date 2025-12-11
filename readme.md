# Carboledger – Multi-Tenant Material Inventory API  
Backend Intern Assignment (Node.js + Express + Prisma + MySQL)

This project implements a fully functional **multi-tenant backend system** supporting isolated data per tenant, RBAC authorization, FREE vs PRO plan behavior, analytics, soft delete, and full CRUD for materials and transactions.

---

# 🚀 Tech Stack

- **Node.js**
- **Express**
- **Prisma ORM**
- **MySQL**
- **Zod (Validation)**

---

# 🏗️ Multi-Tenant Architecture (6-line explanation)

The system identifies tenants using the `x-tenant-id` header.  
Every DB model includes a `tenantId`, and every Prisma query filters by this value to guarantee **strict row-level isolation**.  
Users also contain a `tenantId`, and the `x-user-id` header ensures actions are performed by users belonging to the same tenant.  
RBAC enforces role restrictions (only ADMIN can create materials or transactions).  
Tenant plan differences are implemented (FREE plan max 5 materials, PRO plan has advanced analytics).  
Soft delete ensures removed materials are not returned in queries.

---

# 📦 Folder Structure

```
carboledger-backend/
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── index.js
│   ├── prismaClient.js
│   ├── validators.js
│   ├── middleware/
│   │   ├── tenant.js
│   │   └── auth.js
│   ├── routes/
│   │   ├── tenants.js
│   │   ├── materials.js
│   │   ├── transactions.js
│   │   └── analytics.js
│   └── utils/
│       └── sendError.js
├── .env.example
├── package.json
├── README.md
└── .gitignore
```

---

# ⚙️ Setup Instructions

## 1️⃣ Clone repository
```bash
git clone <your-repo-url>
cd carboledger-backend
```

## 2️⃣ Install dependencies
```bash
npm install
```

## 3️⃣ Setup environment  
Copy `.env.` → `.env` and update:

```
DATABASE_URL="mysql://root:password@localhost:3306/carboledger"
PORT=4000
```

Ensure database exists:
```sql
CREATE DATABASE carboledger;
```

## 4️⃣ Generate Prisma client
```bash
npx prisma generate
```

## 5️⃣ Run migrations
```bash
npx prisma migrate dev --name init
```

## 6️⃣ Seed sample tenants + users
```bash
node prisma/seed.js
```

## 7️⃣ Start server
```bash
npm start
```

Server runs at:

```
http://localhost:4000
```

---

# 🔑 Required Headers (Important)

| Header | Description |
|--------|-------------|
| **x-tenant-id** | Tenant ID |
| **x-user-id** | User making the request |

---

# ⭐ FREE vs PRO Plan Logic

| Plan | Behavior |
|------|----------|
| **FREE** | Max **5 materials**, limited analytics |
| **PRO** | Unlimited materials + advanced analytics |

---

# 🔐 RBAC (Role-Based Access Control)

| Role | Permissions |
|------|-------------|
| **ADMIN** | Can create materials, create transactions, delete materials |
| **USER** | Can only view materials & analytics |

---

# 📘 API Documentation

---

# 🧱 **1. Tenant Endpoints (Public)**

## **Create Tenant**
`POST /tenants`

### Body:
```json
{
  "name": "MyCompany",
  "plan": "PRO"
}
```

### Response:
```json
{
  "tenant": { "id": 1, "name": "MyCompany", "plan": "PRO" },
  "admin": {
    "id": 1,
    "email": "admin+timestamp@mycompany.local",
    "role": "ADMIN"
  }
}
```

---

# 🧱 **2. Material Endpoints (Tenant-Scoped)**

### Required headers:
```
x-tenant-id: <tenantId>
x-user-id: <userId>
```

---

## **Create Material (ADMIN only)**  
`POST /materials`

### Body:
```json
{
  "name": "Cement",
  "unit": "kg",
  "currentStock": 200
}
```

### FREE plan behavior:
```
{ "error": "FREE plan limit reached (max 5 materials)" }
```

### Success:
```json
{
  "id": 10,
  "tenantId": 1,
  "name": "Cement",
  "unit": "kg",
  "currentStock": 200
}
```

---

## **List Materials**
`GET /materials`

### Optional filters:
```
?name=rubber
?unit=kg
?limit=20
?offset=0
```

### Response:
```json
{
  "data": [
    {
      "id": 1,
      "name": "Steel",
      "unit": "kg",
      "currentStock": 500
    }
  ]
}
```

---

## **Get Material With Transactions**
`GET /materials/:id`

### Example Response:
```json
{
  "material": { "id": 2, "name": "Cement", "unit": "kg", "currentStock": 150 },
  "transactions": [
    { "id": 1, "type": "IN", "quantity": 100 },
    { "id": 2, "type": "OUT", "quantity": 50 }
  ]
}
```

---

## **Soft Delete Material (ADMIN only)**
`DELETE /materials/:id`

### Response:
```json
{ "success": true }
```

---

# 🔄 **3. Transaction Endpoints**

### Required headers:
```
x-tenant-id: <tenantId>
x-user-id: <userId>
```

---

## **Create Transaction**
`POST /materials/:id/transactions`

### Body:
```json
{
  "type": "IN",
  "quantity": 50
}
```

### OUT validation:
```
{ "error": "Insufficient stock for OUT transaction" }
```

### Success:
```json
{ "success": true }
```

---

# 📊 **4. Analytics Endpoints**

## **Get Summary**
`GET /analytics/summary`

### FREE Response:
```json
{
  "totalMaterials": 3,
  "totalIn": 300,
  "totalOut": 120
}
```

### PRO Response:
```json
{
  "totalMaterials": 10,
  "totalIn": 1200,
  "totalOut": 800,
  "topMaterials": [
    { "name": "Steel", "currentStock": 500 },
    { "name": "Cement", "currentStock": 300 }
  ]
}
```

---

# 🌟 Bonus Features Implemented

✔ Role-based access control (ADMIN/USER)  
✔ FREE vs PRO plan logic  
✔ Material search & filters  
✔ Soft delete  
✔ Analytics summary (with PRO extras)  
✔ Transactional stock updates  

---

This repository demonstrates a complete multi-tenant backend system with clean architecture, strict tenant isolation, and production-level best practices using Prisma + Express.

