import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { prisma } from "./lib/prisma";

import { apiLimiter } from "./middleware/rateLimit.middleware";

import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import catalogRoutes from "./routes/catalog.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Bitno za produkciju (Render/Vercel): veruj tačno jednom proxy serveru ispred nas
// da bi rate-limiter video pravu IP adresu korisnika, a ne IP adresu Render-a!
app.set("trust proxy", 1);

// Bezbednosna zaglavlja
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true, // Ovo će trebati kasnije za HttpOnly cookies (Auth)
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/catalog", catalogRoutes);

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
