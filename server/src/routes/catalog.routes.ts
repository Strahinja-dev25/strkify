import { Router, Request, Response } from "express";

import { prisma } from "../lib/prisma";

const router = Router();

// 1. LISTA SVIH ŽANROVA: GET /api/catalog/genres
router.get("/genres", async (_req: Request, res: Response) => {
    try {
        const genres = await prisma.genre.findMany({
            orderBy: { name: "asc" },
            include: {
                _count: { select: { songs: true } },
            },
        });
        
        res.status(200).json({ genres });
    } catch (error) {
        console.error("Get genres error:", error);
        res.status(500).json({ error: "Greška prilikom učitavanja žanrova" });
    }
});

// 2. LISTA IZVOĐAČA (sa opcionalnom pretragom ?search=...): GET /api/catalog/artists
router.get("/artists", async (req: Request, res: Response) => {
    try {
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        const artists = await prisma.artist.findMany({
            where: search
                ? { name: { contains: search, mode: "insensitive" } }
                : undefined,
            orderBy: { playCount: "desc" },
            include: {
                _count: {
                    select: { songs: true, albums: true, followers: true },
                },
            },
        });

        res.status(200).json({ artists });
    } catch (error) {
        console.error("Get artists error:", error);
        res.status(500).json({ error: "Greška prilikom učitavanja izvođača" });
    }
});

// 3. PROFIL JEDNOG IZVOĐAČA: GET /api/catalog/artists/:id
router.get("/artists/:id", async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);

        const artist = await prisma.artist.findUnique({
            where: { id },
            include: {
                albums: {
                    orderBy: { releaseYear: "desc" },
                    include: { _count: { select: { songs: true } } },
                },
                songs: {
                    include: {
                        song: {
                            include: {
                                album: { select: { id: true, title: true, coverUrl: true } },
                            },
                        },
                    },
                },
                _count: { select: { followers: true } },
            },
        });

        if (!artist) {
            res.status(404).json({ error: "Izvođač nije pronađen" });
            return;
        }

        res.status(200).json({ artist });
    } catch (error) {
        console.error("Get artist error:", error);
        res.status(500).json({ error: "Greška prilikom učitavanja izvođača" });
    }
});

// 4. LISTA ALBUMA: GET /api/catalog/albums
router.get("/albums", async (_req: Request, res: Response) => {
    try {
        const albums = await prisma.album.findMany({
            orderBy: { releaseYear: "desc" },
            include: {
                artist: { select: { id: true, name: true, imageUrl: true } },
                _count: { select: { songs: true } },
            },
        });

        res.status(200).json({ albums });
    } catch (error) {
        console.error("Get albums error:", error);
        res.status(500).json({ error: "Greška prilikom učitavanja albuma" });
    }
});

// 5. DETALJI JEDNOG ALBUMA SA PESMAMA: GET /api/catalog/albums/:id
router.get("/albums/:id", async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);

        const album = await prisma.album.findUnique({
            where: { id },
            include: {
                artist: { select: { id: true, name: true, imageUrl: true } },
                songs: {
                    orderBy: { trackNumber: "asc" },
                    include: {
                        artists: {
                            include: { artist: { select: { id: true, name: true } } },
                        },
                    },
                },
            },
        });

        if (!album) {
            res.status(404).json({ error: "Album nije pronađen" });
            return;
        }

        res.status(200).json({ album });
    } catch (error) {
        console.error("Get album error:", error);
        res.status(500).json({ error: "Greška prilikom učitavanja albuma" });
    }
});

export default router;
