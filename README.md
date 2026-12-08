# ElectroMart — Student Full-Stack Project

This version keeps the original HTML/CSS/JavaScript storefront and connects it to a Node.js + Express REST API. It is intentionally designed as a learning project.

## Features
- Existing responsive storefront, search, category filters and local browser cart
- Express REST API (`GET /api/products`)
- Signup and login endpoints with bcrypt password hashing and JWT sessions
- Demo order endpoint (`POST /api/orders`) that calculates prices on the server
- Optional MongoDB persistence using MongoDB Atlas
- In-memory mode works without MongoDB to make first-time setup easier

## Requirements
- Node.js (LTS recommended)
- VS Code (or another editor)
- Optional: MongoDB Atlas account for persistent users/orders

## Run it locally
1. Extract this folder and open `backend` in the terminal.
2. Install packages:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set a long random `JWT_SECRET`.
4. Optional database: put your MongoDB Atlas connection string in `MONGODB_URI` in `.env`. If you leave it blank, the server runs in in-memory demo mode; users/orders reset when the server restarts.
5. Start the API:
   ```bash
   npm run dev
   ```
6. Confirm the API works by opening `http://localhost:5000/api/health` and `http://localhost:5000/api/products`.
7. Open the project's `index.html` in Chrome. Keep the backend terminal running while using the site. If you open the HTML by double-clicking it, its requests are sent to `http://localhost:5000`.

## Main API routes
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API status |
| GET | `/api/products` | List products |
| POST | `/api/auth/signup` | Create account (name, email, password) |
| POST | `/api/auth/login` | Sign in (email, password) |
| POST | `/api/orders` | Save a demo order (customer and items) |
| GET | `/api/orders/my` | Get signed-in user's orders (Bearer token required) |

## Test with Postman / Thunder Client
- `GET http://localhost:5000/api/products`
- `POST http://localhost:5000/api/auth/signup`, JSON body:
  ```json
  {"name":"Demo Student","email":"student@example.com","password":"DemoPass123"}
  ```
- `POST http://localhost:5000/api/auth/login`, JSON body:
  ```json
  {"email":"student@example.com","password":"DemoPass123"}
  ```
- `POST http://localhost:5000/api/orders`, JSON body:
  ```json
  {"customer":{"name":"Demo Student","email":"student@example.com","address":"Demo address"},"items":[{"productId":1,"quantity":1}]}
  ```

## Important notes
- This is a student demo, not a production-ready store. It has no payment gateway, real shipping, inventory management, email verification, password reset, rate limiting or full production hardening.
- Never commit `.env` or real credentials to GitHub. Use a unique JWT secret.
- Orders are demo orders only; no payment is taken or delivery arranged.
- The cart remains in browser localStorage. Account/order data persist across restarts only when MongoDB is connected.
- For a deployed frontend, update `API_BASE` in `index.html` to your deployed backend URL and configure CORS to allow only your frontend domain.
