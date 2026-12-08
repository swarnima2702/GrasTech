# 🌸 CampusBloom – Placement Management Portal

A full-stack **MERN** (MongoDB, Express, React, Node.js) placement management website where **students** build their placement profile, **recruiters** post campus drives, and everyone can browse companies and student profiles, all in a modern purple UI.

![Home page](screenshots/home.jpg)

---

## ✨ Features

**Students**
- Register with **email OTP verification** (6-digit code, valid 5 minutes, max 5 attempts, 60s resend limit)
- Login / logout with **JWT** authentication and **bcrypt** hashed passwords
- **Forgot password** with OTP reset
- **Apply to drives** in one click from the Companies page or the dashboard, and withdraw while still "Applied"
- Student dashboard with **real data**: offers, active applications, upcoming interviews (date + recruiter note), recommended drives, and how many open drives ask for each of your skills
- Edit profile (incl. graduation year & certifications, saved to MongoDB) and download a text resume

**Recruiters (Company accounts)**
- Separate recruiter registration and login (also OTP-verified)
- **Post new placement drives**, which appear instantly on the public Companies page
- Open / close and delete their own drives
- **Applicants tab**: see who applied to each drive, move them through stages (Applied → In review → Interview → Selected / Not selected), schedule an interview and leave a note for the student
- Analytics built from real applications: hiring pipeline, selection rate, applicants per drive
- Edit company profile (name changes sync to all their drives)

**Public pages**
- Home, Companies (search + "open drives only" filter), Students (search), About, Contact, 404 page
- Home and About show **live numbers** (registered students, recruiting companies, highest package, open drives)
- Contact form **saves messages to MongoDB** (simple spam limit: 5 messages per 10 minutes per IP)
- Fully responsive, with a mobile hamburger menu

**Admin**
- An admin account (created by the seed script) can add, edit and delete any drive, add students, see every application and read contact messages through the API

---

## 🛠️ Tech Stack

| Part | Tech |
|------|------|
| Frontend | React 19, Vite, React Router, Tailwind CSS v4, lucide-react icons, Poppins + Dancing Script fonts |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB (local or Atlas) |
| Auth | JWT, bcrypt, email OTP via Nodemailer (Gmail), optional Google sign-in |

---

## 📁 Folder Structure

```
CampusBloom-Placement-Portal/
├── Backend/
│   ├── config/          # db.js (MongoDB connection), env.js (dotenv)
│   ├── controllers/     # auth, otp, student, company logic
│   ├── middleware/      # auth.js (JWT check), admin.js (role checks)
│   ├── models/          # student, company (drive), companyAccount, application, contactMessage, otp
│   ├── routes/          # studentRoutes, companyRoute, contactRoutes, statsRoutes
│   ├── services/        # authService, otpService, emailService
│   ├── utils/           # fallbackStore.js (in-memory mode if DB is down), package.js
│   ├── seed/seed.js     # demo accounts, sample drives, demo applications
│   ├── tests/           # node:test unit tests
│   ├── index.js         # Express app entry point
│   └── .env.example
├── Frontend/
│   ├── public/          # favicon
│   ├── src/
│   │   ├── components/  # Navbar, Footer, cards, Modal, FormField, HeroIllustration...
│   │   ├── hooks/       # useStats.js (live numbers for Home / About)
│   │   ├── pages/       # Home, Companies, Students, About, Contact, Login,
│   │   │                # StudentRegistration, StudentDashboard, CompanyDashboard, NotFound
│   │   ├── services/    # api.js (fetch helper)
│   │   ├── utils/       # auth.js, format.js, validation.js, applications.js
│   │   ├── App.jsx      # routes + protected routes
│   │   ├── main.jsx
│   │   └── index.css    # Tailwind + pink theme
│   └── .env.example
└── screenshots/
```

---

## 🚀 How to Run

### 1. Requirements
- **Node.js 20+**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas connection string

### 2. Backend
```bash
cd Backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```
Open `.env` and set at least `MONGO_URI`, `JWT_SECRET`, and `ADMIN_PASSWORD`. The seed script creates the admin account using `ADMIN_EMAIL` (default: `swarnimajais2719@gmail.com`) and the password you set in `ADMIN_PASSWORD`. Then:
```bash
npm run seed    # optional: adds demo accounts, sample drives and demo applications
npm run dev     # starts the API on http://localhost:5000
```

### 3. Frontend (in a new terminal)
```bash
cd Frontend
npm install
npm run dev     # opens on http://localhost:5173
```
(Optional) create `Frontend/.env` with `VITE_API_URL=http://localhost:5000` if your backend runs somewhere else.

---

## 🔑 Demo Accounts (after `npm run seed`)

Password for student and recruiter demo accounts: **`Bloom@123`**

| Role | Email | Login tab |
|------|-------|-----------|
| Student | ananya@campusbloom.in | Student |
| Recruiter | hr@pinkpixel.in | Recruiter |
| Admin | swarnimajais2719@gmail.com | Student (password from `Backend/.env`) |

---

## 💌 OTP Emails

- **While developing**, leave `EMAIL_USER` / `EMAIL_PASS` empty. The OTP is printed in the **backend terminal**, like this:
  ```
  💌 [DEV OTP] riya@gmail.com (signup) → 482913
  ```
- **To send real emails**, use a Gmail account with 2-Step Verification turned on, create an **App Password** (Google Account → Security → App passwords), and put it in `.env`:
  ```
  EMAIL_USER=yourgmail@gmail.com
  EMAIL_PASS=your16charapppassword
  ```

---

## 🔌 API Endpoints

**Student** – `/student`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/student/otp/request` | Public | Send signup / reset OTP |
| POST | `/student/otp/verify` | Public | Verify OTP → create account or reset password |
| POST | `/student/login` | Public | Login, returns JWT |
| POST | `/student/google` | Public | Google sign-in (needs `GOOGLE_CLIENT_ID`) |
| GET | `/student` | Public | List students (no emails / passwords) |
| GET | `/student/me` | Student | Logged-in student profile |
| PUT | `/student/me` | Student | Update profile |
| GET | `/student/applications` | Student | My applications (with drive details) |
| POST | `/student/applications` | Student | Apply to a drive `{ driveId }` |
| DELETE | `/student/applications/:id` | Student | Withdraw (only while status is "Applied") |
| POST | `/student` | Admin | Add a student manually |

**Company / Drives** – `/company`
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/company/otp/request` | Public | Send recruiter signup / reset OTP |
| POST | `/company/otp/verify` | Public | Verify OTP → create recruiter account |
| POST | `/company/login` | Public | Recruiter login |
| GET | `/company` | Public | All drives |
| GET | `/company/:id` | Public | One drive |
| GET | `/company/mine` | Recruiter | Drives posted by me |
| GET / PUT | `/company/profile` | Recruiter | View / update company profile |
| GET | `/company/applications` | Recruiter / Admin | Applicants to my drives (admin: all) |
| PUT | `/company/applications/:id` | Owner / Admin | Update `{ status, interviewAt, note }` |
| POST | `/company` | Recruiter / Admin | Post a drive |
| PUT | `/company/:id` | Owner / Admin | Update a drive |
| DELETE | `/company/:id` | Owner / Admin | Delete a drive |

**Other**
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/contact` | Public | Send a contact message |
| GET | `/contact` | Admin | Read all contact messages |
| GET | `/stats` | Public | Live numbers for the Home / About pages |

Protected routes need the header `Authorization: Bearer <token>`.

---

## 🧪 Tests
```bash
cd Backend
npm test
```

---

## 📸 Screenshots

| Companies | Login |
|---|---|
| ![Companies](screenshots/companies.jpg) | ![Login](screenshots/login.jpg) |

| Student Dashboard | Recruiter Dashboard |
|---|---|
| ![Student dashboard](screenshots/student-dashboard.jpg) | ![Company dashboard](screenshots/company-dashboard.jpg) |

**Mobile**

![Mobile views](screenshots/mobile.jpg)

---

## 🌷 Deploying (optional)
- **Frontend** → Vercel / Netlify (build command `npm run build`, output `dist`, set `VITE_API_URL` to your backend URL)
- **Backend** → Render / Railway (start command `npm start`, add the `.env` values in the dashboard, set `CLIENT_URL` to your frontend URL)
- **Database** → MongoDB Atlas free tier

---

Made with 💖 during MERN stack training.
