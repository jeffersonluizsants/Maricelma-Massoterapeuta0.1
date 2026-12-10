export function MarcaLogo({ className = "h-10 w-auto" }) {
    return (
        <svg
            viewBox="0 0 120 80"
            className={className}
            fill="none"
            role="img"
            aria-label="Lotus Maricelma Ribeiro"
        >
            <g stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
                <path
                    d="M5 44C22 34 45 41 59 62 38 64 16 56 5 44Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                />
                <path
                    d="M115 44C98 34 75 41 61 62 82 64 104 56 115 44Z"
                    fill="currentColor"
                    fillOpacity="0.24"
                />
                <path
                    d="M33 15C31 33 41 50 59 58 54 40 46 25 33 15Z"
                    fill="currentColor"
                    fillOpacity="0.38"
                />
                <path
                    d="M87 15C89 33 79 50 61 58 66 40 74 25 87 15Z"
                    fill="currentColor"
                    fillOpacity="0.38"
                />
                <path
                    d="M60 6C55 20 51 40 60 60 69 40 65 20 60 6Z"
                    fill="currentColor"
                    fillOpacity="0.52"
                />
            </g>
        </svg>
    );
}

export function Logotipo({ variante = "escuro", compacto = false, className = "" }) {
    const corPrincipal = variante === "claro" ? "text-white" : "text-wine-800";
    const corSecundaria = variante === "claro" ? "text-white/80" : "text-wine-600";

    return (
        <div className={`flex min-w-0 items-center gap-3 ${className}`}>
            <MarcaLogo className={`${compacto ? "h-9" : "h-12"} w-auto shrink-0 ${corPrincipal}`} />
            <div className="min-w-0">
                <p
                    className={`truncate font-semibold leading-tight tracking-wide ${corPrincipal} ${
                        compacto ? "text-sm sm:text-base" : "text-xl"
                    }`}
                >
                    Maricelma Ribeiro
                </p>
                <p
                    className={`${compacto ? "text-[10px]" : "text-xs"} font-serif tracking-[0.18em] ${corSecundaria}`}
                >
                    Massoterapeuta
                </p>
            </div>
        </div>
    );
}
