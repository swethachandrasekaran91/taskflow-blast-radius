# TaskFlow AI — Intelligent MERN Task & Scope Blast-Radius Platform

**TaskFlow AI** is a full-stack MERN (MongoDB, Express, React, Node.js) SaaS project and task management platform powered by **Google Gemini AI**. Beyond standard CRUD and analytics, it introduces an **AI Project Task Generator** and a **"What-If" Scope Creep & Blast Radius Simulator** that predicts how mid-project requirement changes impact active or completed engineering tasks before committing them to your roadmap.

---

## Core Highlights

- **AI Project Task Generator (`/api/ai/generate-tasks`)**
  - Enter any project title (e.g., *Student Management System*, *E-commerce Website*) and generate a structured 6–10 task SDLC roadmap with priorities, categories, estimated durations, and staggered due dates.
  - Review, selectively toggle, or inline-edit tasks before bulk-saving to MongoDB.
- **"What-If" Scope Creep & Blast Radius Simulator (`/api/scope/simulate` & `/api/scope/apply`)**
  - Test proposed requirement changes safely in a dry-run against your live MongoDB task list.
  - Computes **Risk Level** (`Low`, `Medium`, `High`, `Critical`), **Blast Radius %**, **Estimated Schedule Slippage (`+N Days`)**, and architectural tradeoff recommendations.
  - Highlights impacted tasks directly inside **My Tasks** (Table & Grid views) as **BREAKING** (crimson) or **REWORK** (amber) with per-task diagnostic reasoning.
  - **One-Click Roadmap Merge & Auto-Heal Timeline:** Automatically re-opens breaking completed tasks to `in-progress`, logs scope warnings, inserts new engineering tasks, and optionally shifts unfinished impacted due dates forward by `+delayDays`.
- **SaaS Analytics & Interactive Calendar**
  - **Overview & Analytics:** Real-time MongoDB metrics, completion velocity, weekly productivity charts, status distribution, and category/priority breakdowns via **Recharts**.
  - **Calendar View:** Monthly navigation, priority indicators, overdue flags, and quick task creation on any date.
- **Secure Multi-User Authentication**
  - JWT-based sessions (`7d` expiry), `bcryptjs` password hashing, strict per-user task ownership on every route, and profile/password management in **Settings**.
- **Obsidian Black & Electric Orange Design System**
  - Custom responsive dark UI (`#09090b` + `#f97316`), vector SVG `BrandLogo` and favicon, and full mobile drawer support.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Axios, Recharts, Lucide React, Custom CSS |
| **Backend** | Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB |
| **AI Integration** | Google Gemini REST API (`gemini-3.5-flash-lite` / fallback chain) |

---

## Project Structure

```text
task_management/
├── backend/
│   ├── config/db.js               # MongoDB connection setup
│   ├── middleware/authMiddleware.js # JWT verification & user injection
│   ├── models/
│   │   ├── Task.js                # Task schema (status, priority, category, duration, dueDate)
│   │   └── User.js                # User schema
│   ├── routes/
│   │   ├── authRoutes.js          # Register, login, profile & password endpoints
│   │   ├── taskRoutes.js          # Protected CRUD + bulk task creation
│   │   ├── aiRoutes.js            # Gemini AI Project Task Generator
│   │   └── scopeRoutes.js         # Scope Creep & Blast Radius Simulator + Auto-Heal merge
│   ├── utils/geminiClient.js      # Shared Gemini HTTPS REST client & JSON parser
│   ├── .env.example               # Safe environment variable template
│   └── server.js                  # Express app entry point
├── frontend/
│   ├── public/favicon.svg         # Custom TaskFlow AI vector favicon
│   ├── src/
│   │   ├── api/client.js          # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── ai/AiProjectTaskGenerator.jsx
│   │   │   ├── ai/ScopeSimulator.jsx
│   │   │   ├── common/            # BrandLogo, Badges, ConfirmModal
│   │   │   ├── layout/            # Sidebar, Topbar
│   │   │   └── modals/            # TaskModal, TaskDetailModal
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/                 # Dashboard, Tasks, Calendar, Analytics, Settings, Auth
│   │   ├── App.css
│   │   ├── index.css
│   │   └── App.jsx
└── LICENSE                        # MIT License
```

---

## Local Setup & Running

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally (`mongodb://localhost:27017/task_management`) or MongoDB Atlas URI
- **Google Gemini API Key**

### 2. Configure Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your credentials:
```env
MONGO_URI=mongodb://localhost:27017/task_management
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the backend server:
```bash
node server.js
```
The API will run at `http://localhost:5000`.

### 3. Configure & Run Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Overview

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | No | Register user & return JWT |
| `POST` | `/api/auth/login` | No | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Yes | Fetch logged-in user profile |
| `PUT` | `/api/auth/profile` | Yes | Update name and email |
| `PUT` | `/api/auth/change-password` | Yes | Change password |
| `GET` | `/api/tasks` | Yes | Fetch user's tasks |
| `POST` | `/api/tasks` | Yes | Create a task |
| `POST` | `/api/tasks/bulk` | Yes | Bulk-insert generated roadmap tasks |
| `PUT` | `/api/tasks/:id` | Yes | Update user's task |
| `PATCH` | `/api/tasks/:id/status` | Yes | Quick-update task status |
| `DELETE` | `/api/tasks/:id` | Yes | Delete user's task |
| `POST` | `/api/ai/generate-tasks` | Yes | Generate SDLC task roadmap with Gemini AI |
| `POST` | `/api/scope/simulate` | Yes | Analyze scope change Blast Radius & delay |
| `POST` | `/api/scope/apply` | Yes | Merge approved updates, re-open broken tasks & auto-shift dates |

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
