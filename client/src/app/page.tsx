import Image from "next/image";

export default function Home() {
    return (
        <main className="min-h-screen bg-strkify-bg text-strkify-text flex flex-col items-center justify-center p-6">
            <div className="bg-strkify-card border border-strkify-primary/30 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl shadow-strkify-primary/10">
                
                {/* Strkify ikonica */}
                <div className="flex justify-center mb-6">
                    <Image
                        src="/images/strkify-icon.png"
                        alt="Strkify Logo"
                        width={88}
                        height={88}
                        preload
                        className="drop-shadow-[0_0_15px_rgba(56,189,248,0.35)]"
                    />
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight bg-linear-to-r from-white via-strkify-sky to-strkify-primary bg-clip-text text-transparent mb-2">
                    Strkify
                </h1>

                <p className="text-strkify-muted text-sm mb-8">
                    Next-Gen Music Streaming Platform
                </p>

                {/* Test dugme */}
                <button className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-linear-to-r from-strkify-primary to-strkify-sky hover:opacity-90 transition cursor-pointer">
                    Sistem je spreman za muziku
                </button>

                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center justify-center gap-2 text-xs text-strkify-muted">
                    <span>Powered by</span>
                    <Image
                        src="/images/strkium-logo.png"
                        alt="Strkium"
                        width={110}
                        height={80}
                        className="h-auto w-20 object-contain opacity-85 hover:opacity-100 transition"
                    />
                </div>
            </div>
        </main>
    );
}
