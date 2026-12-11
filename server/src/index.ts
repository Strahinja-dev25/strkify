import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import { prisma } from "./lib/prisma";

import authRoutes from "./routes/auth.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true, // Ovo će trebati kasnije za HttpOnly cookies (Auth)
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

// Health Check ruta (standard u industriji da se proveri da li API radi)
app.get("/api/health", async (req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "connected",
      app: "Strkify API",
      poweredBy: "Strkium",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Strkify server running on http://localhost:${PORT}`);
});
