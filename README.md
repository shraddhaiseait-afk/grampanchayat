# GramConnect – Digital Complaint Portal for Gram Panchayat

**GramConnect** is a full-stack civic-tech digital governance platform built to empower villagers to register local grievances, pinpoint exact issue locations on an interactive map, and track resolution transparently—without repeated visits to the Gram Panchayat office.

---

## 1. Key Features

### Public Civic Portal
- **Government-Style Landing Page**: Live animated statistics (Total, Resolved, Pending, Avg. Resolution Time), 9 complaint categories, 4-step workflow, privacy-protected public complaint feed, village success stories, and 24×7 emergency helplines.
- **Bilingual Support (English & ಕನ್ನಡ)**: Instant language toggle in the header powered by an extensible i18n dictionary (`frontend/src/i18n/translations.js`).
- **Light & Dark Mode**: Persistent theme switching across all public and dashboard pages.
- **Public Issue Map**: OpenStreetMap via Leaflet showing privacy-safe approximate locations (deterministic coordinate jittering, zero personal information exposed).

### Smart Complaint Submission & Tracking
- **Smart Complaint Categorization**: Automatically suggests the most relevant category based on keywords in the title and description.
- **Priority Detection**: Flags urgent/hazardous descriptions (`emergency`, `dangerous`, `overflowing`, `broken`, `unsafe`, `live wire`, etc.) and allows admin confirmation or override.
- **Duplicate Complaint Detection**: Warns citizens if an active complaint with similar keywords already exists in the same village/ward/category.
- **Interactive Map Pinning & Evidence Upload**: Pin exact GPS/map coordinates and upload up to 5 photo evidence files (`JPG`, `PNG`, `WEBP`).
- **Auto-Generated Tracking ID**: Assigns sequential IDs (`GPC-2026-0001`) with a 5-stage visual progress stepper (`Submitted → Verified → Assigned → In Progress → Resolved`) plus `Rejected` and `Reopened` states.

### Citizen Dashboard (`/dashboard`)
- Personalized stats, search/filter, and Card/Table view toggle.
- View full status audit trail, edit complaints prior to verification, cancel before processing, add supplementary notes, reopen resolved issues, and rate the resolution (1–5 stars).
- Real-time Notification Center and Profile Settings.

### Gram Panchayat Admin Console (`/admin`)
- Secure role-based admin sidebar: **Overview, Complaints, Departments, Officers, Citizens, Reports & Analytics, Settings**.
- Filter complaints by ID, village, ward, category, priority, and status.
- Assign departments & field officers, set expected resolution dates, confirm/override priority, and post official remarks that notify citizens automatically.
- **Interactive Analytics (`Recharts`)**: Monthly received vs. resolved bar chart, category distribution donut chart, ward-wise stacked chart, resolved vs. pending chart, department performance line chart, date filters, and **Download CSV Report**.

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Lucide React, Recharts, Leaflet / React-Leaflet, Axios |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `express-validator` |
| **Database** | MongoDB (with automatic **Demo Persistence Mode** JSON store fallback if local MongoDB is not running) |

---

## 3. Project Architecture

```text
Grampanchayath web/
├── backend/
│   ├── config/db.js              # MongoDB connection + Demo Persistence fallback detector
│   ├── middleware/
│   │   ├── auth.js               # JWT verification (protect) & role guard (authorize)
│   │   ├── upload.js             # Multer image validation (JPG/PNG/WEBP, 5MB limit)
│   │   └── errorHandler.js       # Centralized API error handling
│   ├── models/                   # Mongoose schemas: User, Complaint, Department, Officer, Notification, Category
│   ├── routes/                   # authRoutes, complaintRoutes, adminRoutes, notificationRoutes
│   ├── utils/
│   │   ├── smartEngine.js        # Categorization, priority detection & duplicate detection
│   │   ├── seedData.js           # 18 realistic sample complaints, 7 departments, 7 officers, sample users
│   │   ├── dataService.js        # Unified repository (MongoDB Mongoose or Demo JSON Store)
│   │   └── seedRunner.js         # Standalone seed script
│   ├── uploads/                  # Uploaded citizen evidence images
│   ├── .env.example              # Environment variable template
│   └── server.js                 # Express app entrypoint
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, Logo, StatusBadge, StatusTimeline, ComplaintMap, DashboardLayout
│   │   ├── context/              # AuthContext, LanguageContext, ThemeContext, ToastContext
│   │   ├── i18n/translations.js  # English & Kannada dictionaries
│   │   ├── pages/                # Landing, Login, Register, ForgotPassword, Submit, Track, Map, CitizenDashboard, AdminDashboard
│   │   ├── services/api.js       # Axios instance with JWT interceptor
│   │   └── utils/constants.js    # Categories, villages, wards, colors, date formatters
│   ├── .env.example
│   └── vite.config.js            # Dev proxy for /api and /uploads
└── README.md
```

---

## 4. Demo Mode & Credentials

GramConnect ships with **Demo Mode** enabled (`DEMO_MODE=true`), pre-seeded with **18 realistic complaints** across all 9 categories and 7 statuses, 7 departments, 7 field officers, and sample notifications.

### Demo Accounts (Three User Roles)
| Role | Email | Mobile (OTP Login) | Password |
| :--- | :--- | :--- | :--- |
| **Citizen** | `ramesh.patil@gramconnect.in` | `9876543210` | `Citizen@123` |
| **Panchayat Staff** | `staff@gramconnect.in` | `9880011223` | `Staff@123` |
| **Admin / Officer (PDO)** | `admin@gramconnect.in` | `9900112233` | `Admin@123` |

You can also use the **One-Click Citizen, Staff, and Admin Demo** buttons or the **Mobile & OTP** login tab (with built-in Demo SMS OTP simulator) on the Landing and Login pages during your presentation.

---

## 5. Installation & Setup Guide

### Production Deployment (Render)

This repository includes a Render Blueprint at `render.yaml`. It builds the React frontend and runs the Express API in the same web service, so browser API requests stay on the deployed origin. In the Render dashboard, choose **New > Blueprint**, connect this GitHub repository, and apply the `render.yaml` service.

Before the service starts, create a MongoDB database (MongoDB Atlas works) and enter these values in the Render service environment:

| Variable | Value |
| :--- | :--- |
| `MONGO_URI` | Production MongoDB connection string, with a database user and database name |
| `ADMIN_NAME` | Name for the first Panchayat administrator |
| `ADMIN_EMAIL` | Email used to sign in to the admin console |
| `ADMIN_MOBILE` | A valid 10-digit Indian mobile number |
| `ADMIN_VILLAGE` | The administrator's Gram Panchayat name |
| `ADMIN_PASSWORD` | A unique password of at least 12 characters |

Render generates `JWT_SECRET` for the service. `NODE_ENV=production` and `DEMO_MODE=false` are set in the Blueprint. On first startup, the app creates the default categories, departments and officers, then creates the administrator from the supplied values. It does not load the public demo accounts or sample complaints into the production database. Keep `MONGO_URI` and the administrator password private. The Render free web service can sleep when idle, and uploaded evidence files on its local filesystem are temporary. Use a paid always-on service and persistent or object storage for uninterrupted availability and durable uploads.

The existing `vercel.json` and `netlify.toml` configure frontend static hosting only; they do not deploy the Express API. Use the included Render Blueprint for the complete application unless you configure a separate backend and set `VITE_API_URL` accordingly.

### Prerequisites
- Node.js `v20+` (the backend uses Mongoose 9)
- MongoDB Community Server or MongoDB Atlas URI *(optional — if MongoDB is unavailable, the backend automatically starts in Demo Persistence Mode using `backend/data/demo-db.json`)*

### Step 1: Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update as needed:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/gramconnect
JWT_SECRET=your_strong_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
DEMO_MODE=true
```

### Step 2: Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 3: Run the Application
Open two terminals:

**Terminal 1 (Backend API on port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend Vite dev server on port 5173):**
```bash
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

### Optional: Re-seed Demo Data
```bash
cd backend
npm run seed
```

