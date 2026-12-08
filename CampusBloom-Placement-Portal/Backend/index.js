import "./config/env.js";

import express from "express";
import cors from "cors";

import studentRoute from "./routes/studentRoutes.js";
import companyRoute from "./routes/companyRoute.js";
import contactRoute from "./routes/contactRoutes.js";
import statsRoute from "./routes/statsRoutes.js";
import { connectDB } from "./config/db.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow tools like Postman / Thunder Client (no origin header)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) return callback(null, true);

      // allow Vercel preview deployments of this project
      if (origin.endsWith(".vercel.app") && origin.includes("campusbloom")) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.json({ success: true, message: "CampusBloom Placement Portal API is running 🌸" });
});

app.use("/student", studentRoute);
app.use("/company", companyRoute);
app.use("/contact", contactRoute);
app.use("/stats", statsRoute);

// unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// errors (bad JSON body, CORS, etc.)
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ success: false, message: err.message || "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🌸 Server running on http://localhost:${PORT}`);
});
