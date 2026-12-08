import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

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

// Health Check ruta (standard u industriji da se proveri da li API radi)
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    app: "Strkify API",
    poweredBy: "Strkium",
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Strkify server running on http://localhost:${PORT}`);
});
