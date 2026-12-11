import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "../lib/prisma";
import {
    clearAuthCookie,
    setAuthCookie,
    signAuthToken,
} from "../lib/jwt";

import { requireAuth } from "../middleware/auth.middleware";
import { authLimiter } from "../middleware/rateLimit.middleware";

const router = Router();

// Bezbedna polja korisnika — passwordHash se NIKAD ne vraća!
const safeUserSelect = {
    id: true,
    email: true,
    username: true,
    avatarUrl: true,
    role: true,
    country: true,
    createdAt: true,
};

const registerSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Unesite ispravnu email adresu")),
    username: z
        .string()
        .trim()
        .min(3, "Korisničko ime mora imati bar 3 karaktera")
        .max(24, "Korisničko ime može imati najviše 24 karaktera")
        .regex(/^[a-zA-Z0-9_]+$/, "Dozvoljena su samo slova, brojevi i donja crta"),
    password: z
        .string()
        .min(6, "Šifra mora imati najmanje 6 karaktera")
        .max(100, "Šifra je predugačka"),
    country: z.string().trim().length(2).toUpperCase().optional(),
});

const loginSchema = z.object({
    identifier: z.string().trim().min(1, "Unesite email ili korisničko ime"),
    password: z.string().min(1, "Unesite šifru"),
});

// 1. REGISTRACIJA: POST /api/auth/register
router.post("/register", authLimiter, async (req: Request, res: Response) => {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: parsed.error.issues[0]?.message || "Neispravni podaci",
            });
            return;
        }

        const { email, username, password, country } = parsed.data;

        // Provera da li email ili username već postoje
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [{ email }, { username }],
            },
            select: { email: true, username: true },
        });

        if (existingUser) {
            const message =
                existingUser.email === email
                ? "Ovaj email je već registrovan"
                : "Ovo korisničko ime je zauzeto";
            res.status(409).json({ error: message }); // 409 = Conflict
            return;
        }

        // 12 "salt rounds" znači da bcrypt namerno uspori računanje da spreči pogađanje šifre
        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                email,
                username,
                passwordHash,
                country,
            },
            select: safeUserSelect,
        });

        // Odmah uloguj korisnika posle registracije
        const token = signAuthToken({ userId: user.id, role: user.role });
        setAuthCookie(res, token);

        res.status(201).json({ user });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ error: "Greška na serveru prilikom registracije" });
    }
});

// 2. PRIJAVA: POST /api/auth/login (radi i sa emailom i sa username-om!)
router.post("/login", authLimiter, async (req: Request, res: Response) => {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: parsed.error.issues[0]?.message || "Neispravni podaci",
            });
            return;
        }

        const { identifier, password } = parsed.data;

        const user = await prisma.user.findFirst({
            where: {
                OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
            },
        });

        if (!user) {
            res.status(401).json({ error: "Pogrešni podaci za prijavu" });
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            res.status(401).json({ error: "Pogrešni podaci za prijavu" });
            return;
        }

        const token = signAuthToken({ userId: user.id, role: user.role });
        setAuthCookie(res, token);

        // Vraćamo samo bezbedna polja
        res.status(200).json({
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                avatarUrl: user.avatarUrl,
                role: user.role,
                country: user.country,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Greška na serveru prilikom prijave" });
    }
});

// 3. ODJAVA: POST /api/auth/logout
router.post("/logout", (_req: Request, res: Response) => {
    clearAuthCookie(res);
    res.status(200).json({ message: "Uspešna odjava" });
});

// 4. KO SAM JA (zaštićena ruta!): GET /api/auth/me
router.get("/me", requireAuth, async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.userId },
            select: safeUserSelect,
        });

        if (!user) {
            clearAuthCookie(res);
            res.status(401).json({ error: "Korisnik nije pronađen" });
            return;
        }

        res.status(200).json({ user });
    } catch (error) {
        console.error("Me error:", error);
        res.status(500).json({ error: "Greška na serveru" });
    }
});

export default router;
