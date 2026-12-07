export function CartaoResumo({ titulo, valor, detalhe, icone: Icone, tom = "emerald" }) {
    const tons = {
        emerald: "bg-emerald-50 text-emerald-600",
        red: "bg-red-50 text-red-600",
        sky: "bg-sky-50 text-sky-600",
        amber: "bg-amber-50 text-amber-600",
        slate: "bg-slate-100 text-slate-600",
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{titulo}</p>
                    <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight text-slate-900 tabular-nums sm:text-2xl">
                        {valor}
                    </p>
                    {detalhe && <p className="mt-1 text-xs text-slate-500">{detalhe}</p>}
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
