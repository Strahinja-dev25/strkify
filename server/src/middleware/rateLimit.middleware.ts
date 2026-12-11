import { rateLimit } from "express-rate-limit";

// 1. Opšti limit za ceo API (da aplikacija normalno radi, ali štiti od spama)
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Vremenski prozor: 15 minuta
    limit: 200, // Maksimalno 200 zahteva po IP adresi za 15 minuta
    standardHeaders: "draft-8", // Šalje moderne RateLimit headere klijentu
    legacyHeaders: false, // Gasi stare X-RateLimit headere
    message: {
        error: "Previše zahteva sa ove adrese, pokušajte ponovo za nekoliko minuta.",
    },
});

// 2. Strogi limit SAMO za Login i Registraciju (štiti od pogađanja šifri!)
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minuta
    limit: 15, // Maksimalno 15 pokušaja logina/registracije u 15 minuta
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Previše pokušaja prijave. Sačekajte 15 minuta pa pokušajte ponovo.",
    },
});
