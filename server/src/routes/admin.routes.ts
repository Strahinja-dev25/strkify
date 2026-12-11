import { Router, Request, Response } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma";

import { requireAdmin, requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Zaključava SVE rute u ovom fajlu odjednom!
// Prvo proverava da li si ulogovan (requireAuth), pa onda da li si ADMIN (requireAdmin).
// (apiLimiter već radi ispred ovog routera u index.ts!)
router.use(requireAuth, requireAdmin);

const createGenreSchema = z.object({
    name: z.string().trim().min(2, "Naziv žanra je prekratak").max(40),
});

const createArtistSchema = z.object({
    name: z.string().trim().min(1, "Ime izvođača je obavezno").max(100),
    bio: z.string().trim().max(1000).optional(),
    country: z.string().trim().length(2).toUpperCase().optional(),
    imageUrl: z.string().trim().min(1).optional(),
});

const createAlbumSchema = z.object({
    title: z.string().trim().min(1, "Naziv albuma je obavezan").max(120),
    // z.coerce.number() pretvara i tekst "2024" i broj 2024 u čist integer
    releaseYear: z.coerce
        .number()
        .int()
        .min(1900, "Neispravna godina")
        .max(new Date().getFullYear() + 1),
    artistId: z.string().trim().min(1, "artistId je obavezan"),
    coverUrl: z.string().trim().min(1).optional(),
});

// 1. DODAJ ŽANR: POST /api/admin/genres
router.post("/genres", async (req: Request, res: Response) => {
    try {
        const parsed = createGenreSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message });
            return;
        }

        const { name } = parsed.data;
        // Pravimo URL-prijateljski slug: npr. "Hip-Hop" -> "hip-hop"
        const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

        // mode: "insensitive" u Postgresu sprečava da neko doda i "Rock" i "rock"
        const existing = await prisma.genre.findFirst({
            where: {
                OR: [{ name: { equals: name, mode: "insensitive" } }, { slug }],
            },
        });

        if (existing) {
            res.status(409).json({ error: "Ovaj žanr već postoji" });
            return;
        }

        const genre = await prisma.genre.create({
            data: { name, slug },
        });

        res.status(201).json({ genre });
    } catch (error) {
        console.error("Create genre error:", error);
        res.status(500).json({ error: "Greška prilikom kreiranja žanra" });
    }
});

// 2. DODAJ IZVOĐAČA: POST /api/admin/artists
router.post("/artists", async (req: Request, res: Response) => {
    try {
        const parsed = createArtistSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message });
            return;
        }

        const artist = await prisma.artist.create({
            data: parsed.data,
        });

        res.status(201).json({ artist });
    } catch (error) {
        console.error("Create artist error:", error);
        res.status(500).json({ error: "Greška prilikom kreiranja izvođača" });
    }
});

// 3. DODAJ ALBUM: POST /api/admin/albums
router.post("/albums", async (req: Request, res: Response) => {
    try {
        const parsed = createAlbumSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.issues[0]?.message });
            return;
        }

        const { title, releaseYear, artistId, coverUrl } = parsed.data;

        // Uvek prvo proveri da li strani ključ (izvođač) postoji, da ne bi pukla baza sa sirovom greškom!
        const artistExists = await prisma.artist.findUnique({
            where: { id: artistId },
            select: { id: true },
        });

        if (!artistExists) {
            res.status(404).json({ error: "Izvođač sa tim ID-jem ne postoji" });
            return;
        }

        const album = await prisma.album.create({
            data: { title, releaseYear, artistId, coverUrl },
            include: {
                artist: { select: { id: true, name: true } },
            },
        });

        res.status(201).json({ album });
    } catch (error) {
        console.error("Create album error:", error);
        res.status(500).json({ error: "Greška prilikom kreiranja albuma" });
    }
});

export default router;
