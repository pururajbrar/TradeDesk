# TradeDesk 🚀

TradeDesk is a full-stack **MERN stock trading platform** with a marketing landing
site, a trading dashboard, and a REST API. Users can create an account, manage a watchlist, place
delivery (CNC) and intraday (MIS) orders, track holdings and positions, add or
withdraw virtual funds, review their order history, and ask the built-in AI Coach
about their portfolio and the demo market.

The project is split into three applications:

| App | Folder | Default URL | Purpose |
| --- | --- | --- | --- |
| Landing site | `frontend` | http://localhost:3000 | Marketing pages, signup and login |
| Trading dashboard | `dashboard` | http://localhost:3001 | Watchlist, orders, holdings, positions, funds |
| REST API | `backend` | http://localhost:3002 | Auth, trading engine and portfolio data |

## ✨ Features

### Authentication
- Email/password signup and login
- Passwords hashed with **bcryptjs**
- Stateless **JWT** authentication (`Authorization: Bearer <token>`)
- Protected dashboard routes and API endpoints
- Token hand-off from the landing site to the dashboard

### Trading
- Buy and sell stocks from the watchlist or holdings
- Delivery (**CNC**) orders update holdings
- Intraday (**MIS**) orders update positions
- Weighted-average cost calculation on every buy
- Validation for quantity, price, unknown stocks, insufficient funds and
  insufficient holdings
- Order history with type, product, quantity, price, amount and status

### Portfolio
- Live summary of margin available, margins used and opening balance
- Holdings with average cost, LTP, current value, P&L and day change
- Positions with product, LTP, P&L and a sell action
- Portfolio allocation doughnut chart and holdings bar chart
- Add or withdraw virtual funds
- Watchlist with search, add, remove, buy and sell actions

### AI helper
- Floating **AI Coach** available on every dashboard page
- Answers questions about portfolio value, funds, holdings, positions, orders,
  watchlist, stock quotes, market movers and trading basics
- Works out of the box with a built-in local coach — no API key required
- Optional OpenAI-compatible provider (OpenAI, OpenRouter, Groq, Ollama, etc.)
  configured through backend environment variables
- Portfolio context is built server-side; API keys never reach the browser
- The assistant cannot place, modify or cancel orders

### Demo data
- 24-stock market master with deterministic demo prices
- `npm run seed` creates a demo user with holdings, positions and orders

## 🛠 Tech Stack

- **Frontend:** React, React Router, Bootstrap (landing), MUI + Chart.js (dashboard)
- **Backend:** Node.js, Express 5, MongoDB, Mongoose
- **Auth:** JSON Web Tokens, bcryptjs
- **AI:** Built-in local coach + optional OpenAI-compatible chat completions
- **Tooling:** Create React App, nodemon, dotenv

## 📂 Project Structure

```
TradeDesk/
├── backend/
│   ├── data/stocks.js          # Demo stock master and indices
│   ├── middleware/             # JWT auth + error handling
│   ├── model/                  # Mongoose models
│   ├── routes/                 # auth, market, portfolio, funds, watchlist, ai
│   ├── schemas/                # Mongoose schemas
│   ├── services/               # trading engine + AI coach
│   ├── utils/                  # token + serializers
│   ├── index.js                # API entry point
│   ├── seed.js                 # Demo data seeder
│   └── .env.example
├── dashboard/
│   └── src/
│       ├── components/         # Dashboard pages, auth, order window, AI coach
│       ├── utils/format.js
│       └── api.js
├── frontend/
│   └── src/
│       ├── landing_page/       # Marketing pages, Login, Signup
│       └── api.js
├── package.json                # Convenience scripts
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally, **or** a MongoDB Atlas connection string
- npm

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or install each app separately:

```bash
cd backend && npm install
cd ../dashboard && npm install
cd ../frontend && npm install
```

### 2. Configure the backend

Create `backend/.env` from the example:

```bash
cd backend
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux
```

Default local configuration:

```env
PORT=3002
MONGO_URL=mongodb://127.0.0.1:27017/stock_trading
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
DEMO_EMAIL=demo@example.com
DEMO_PASSWORD=demo1234

# Optional AI provider — leave AI_API_KEY empty for the local coach
AI_API_KEY=
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

> If `MONGO_URL` is omitted, the backend falls back to
> `mongodb://127.0.0.1:27017/stock_trading`.
>
> If an existing `backend/.env` points at MongoDB Atlas and the connection fails,
> either whitelist your IP in Atlas or change `MONGO_URL` to the local URL above.

### 3. Seed demo data

```bash
npm run seed
```

This creates the demo account and resets its holdings, positions and orders.

**Demo credentials**

```
Email:    demo@example.com
Password: demo1234
```

### 4. Run the applications

Open three terminals from the project root:

```bash
npm run backend     # http://localhost:3002
npm run dashboard   # http://localhost:3001
npm run frontend    # http://localhost:3000
```

The dashboard and landing apps already include `.env` files that set their ports
and API URLs. You can change them using the `.env.example` files.

## 🔌 API Reference

All portfolio, funds and watchlist endpoints require:

```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | `{ name, email, password }` | Create an account and return a token |
| `POST` | `/auth/login` | `{ email, password }` | Log in and return a token |
| `GET` | `/auth/me` | – | Return the current user |

### Market

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/market` | Return all stocks and indices |
| `GET` | `/market/:name` | Return a single stock |

### Portfolio & Orders

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/allHoldings` | – | Current user's holdings |
| `GET` | `/allPositions` | – | Current user's open positions |
| `GET` | `/allOrders` | – | Current user's order history |
| `GET` | `/summary` | – | Funds, holdings, positions and order summary |
| `POST` | `/newOrder` | `{ name, qty, price, mode, product }` | Place a `BUY`/`SELL` order |

`mode` is `BUY` or `SELL`. `product` is `CNC` (delivery) or `MIS` (intraday).

### Funds

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/funds` | – | Available, used and opening balance |
| `POST` | `/funds/deposit` | `{ amount }` | Add virtual funds |
| `POST` | `/funds/withdraw` | `{ amount }` | Withdraw available funds |

### Watchlist

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/watchlist` | – | Current user's watchlist |
| `POST` | `/watchlist` | `{ name }` | Add a stock |
| `DELETE` | `/watchlist/:name` | – | Remove a stock |

### AI Coach

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/ai/chat` | `{ messages: [{ role, content }] }` | Ask the portfolio-aware AI coach |

`messages` is a short conversation history (`user` / `assistant`). You can also
send `{ message: "How is my portfolio doing?" }` for a single turn. The response
is `{ reply, source }`, where `source` is `local` (built-in coach) or `ai`
(external provider). The endpoint is authenticated and rate-limited to 30
requests per minute per user.

## 🤖 AI Coach

The dashboard includes a floating **AI Coach** button. It works in two modes:

1. **Local coach (default).** No API key is needed. It reads the signed-in user's
   funds, holdings, positions, recent orders, watchlist and the demo market feed,
   then answers with deterministic summaries, stock quotes, market movers and
   trading explanations.
2. **External provider (optional).** Set `AI_API_KEY` in `backend/.env` to use any
   OpenAI-compatible chat-completions endpoint. The backend adds the portfolio
   context to the system prompt, so the model can answer naturally without the
   browser ever seeing the key.

Example provider configurations:

```env
# OpenAI
AI_API_KEY=sk-...
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini

# OpenRouter
AI_API_KEY=sk-or-...
AI_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=openai/gpt-4o-mini

# Groq
AI_API_KEY=gsk_...
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.3-70b-versatile

# Local Ollama (any non-empty key works)
AI_API_KEY=ollama
AI_BASE_URL=http://localhost:11434/v1
AI_MODEL=llama3.2
```

If the provider is unreachable, misconfigured or returns an error, the backend
logs a warning and falls back to the local coach automatically. When an external
provider is configured, the user's portfolio context is sent to that provider;
leave `AI_API_KEY` empty to keep all data local.

The assistant is read-only: it can explain how to trade, but it cannot place,
modify or cancel orders. Its answers are educational and not financial advice.

## ⚙️ Environment Variables

### Backend

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3002` | API port |
| `MONGO_URL` | local MongoDB | MongoDB connection string |
| `JWT_SECRET` | dev fallback | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CORS_ORIGIN` | allow all | Comma-separated allowed origins |
| `DEMO_EMAIL` | `demo@example.com` | Demo account email used by the seeder |
| `DEMO_PASSWORD` | `demo1234` | Demo account password used by the seeder |
| `AI_API_KEY` | empty | Optional OpenAI-compatible provider key; empty uses the local coach |
| `AI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible API base URL |
| `AI_MODEL` | `gpt-4o-mini` | Model name sent to the provider |

### Dashboard

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Dashboard dev server port |
| `REACT_APP_API_URL` | `http://localhost:3002` | Backend base URL |

### Landing site

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | Landing dev server port |
| `REACT_APP_API_URL` | `http://localhost:3002` | Backend base URL |
| `REACT_APP_DASHBOARD_URL` | `http://localhost:3001` | Dashboard URL used after login |

## 🧪 Useful Scripts

From the project root:

```bash
npm run install:all   # Install all three apps
npm run seed          # Seed the demo account
npm run backend       # Start the API with nodemon
npm run dashboard     # Start the trading dashboard
npm run frontend      # Start the landing site
npm run build         # Production build for dashboard + landing
```

## 🧠 How Orders Work

1. The dashboard sends `POST /newOrder` with `name`, `qty`, `price`, `mode` and
   `product`.
2. The backend validates the stock, quantity, price, product and available funds.
3. `CNC` orders update the user's holdings. `MIS` orders update positions.
4. Buys recalculate the weighted average cost; sells reduce quantity and delete the
   holding/position when it reaches zero.
5. Funds are debited or credited and the order is stored with a `COMPLETED` status.

## 🩺 Troubleshooting

- **MongoDB connection error / Atlas IP whitelist:** use a local MongoDB URL or add
  your IP in MongoDB Atlas → Network Access. To override an existing `MONGO_URL`
  for one command in PowerShell:

  ```powershell
  $env:MONGO_URL="mongodb://127.0.0.1:27017/stock_trading"; npm run seed
  ```
- **Port already in use:** change `PORT` in the relevant `.env` file and update
  `REACT_APP_API_URL` / `REACT_APP_DASHBOARD_URL` accordingly.
- **Dashboard shows the login page:** the API must be running and the demo user must
  be seeded. Run `npm run seed`.
- **CORS error:** set `CORS_ORIGIN` in `backend/.env` to the dashboard and landing
  origins, or leave it empty to allow all origins in development.

## ⚠️ Disclaimer

This is a demo/educational project. Prices are static sample data and no real money
or real brokerage services are involved.
