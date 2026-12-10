const tons = {
    emerald: "bg-wine-50 text-wine-700 ring-wine-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    sky: "bg-blush-50 text-blush-700 ring-blush-200",
    slate: "bg-stone-100 text-stone-600 ring-stone-200",
};

export function Etiqueta({ children, tom = "slate", className = "" }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                tons[tom] ?? tons.slate
            } ${className}`}
        >
            {children}
        </span>
    );
}
