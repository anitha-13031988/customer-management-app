# Customer Management App 

Full-stack CRUD app with **Node.js + Express + SQLite** (server) and **React + Vite** (client).

## Quick Start

### 1) Server (backend)
```bash
cd server
npm install
npm run seed   # optional demo data
npm start      # http://localhost:5000
```

### 2) Client (frontend)
```bash
cd ../client
npm install
npm run dev    # http://localhost:5173
```

The client expects the API at `http://localhost:5000/api`. 

## Features
- Customers: create, list, update, delete
- Addresses per customer: create, list, update, delete
- Search by name/phone, filter by city, sort, and paginate
- SQLite with foreign keys; cascade delete of addresses on customer removal

## Routes
- `POST /api/customers`
- `GET /api/customers?q=&city=&page=&limit=&sortBy=&sortOrder=`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `POST /api/customers/:id/addresses`
- `GET /api/customers/:id/addresses`
- `PUT /api/addresses/:addressId`
- `DELETE /api/addresses/:addressId`
```

