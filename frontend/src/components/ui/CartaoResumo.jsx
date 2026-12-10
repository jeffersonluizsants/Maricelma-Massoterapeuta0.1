export function CartaoResumo({ titulo, valor, detalhe, icone: Icone, tom = "emerald" }) {
    const tons = {
        emerald: "bg-wine-50 text-wine-600",
        red: "bg-red-50 text-red-600",
        sky: "bg-blush-100 text-blush-600",
        amber: "bg-amber-50 text-amber-600",
        slate: "bg-stone-100 text-stone-600",
    };

    return (
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{titulo}</p>
                    <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight text-stone-900 tabular-nums sm:text-2xl">
                        {valor}
                    </p>
                    {detalhe && <p className="mt-1 text-xs text-stone-500">{detalhe}</p>}
                </div>
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        tons[tom] ?? tons.emerald
                    }`}
                >
                    <Icone className="h-5 w-5" />
                </div>
            </div>
        </div>
    );
}
