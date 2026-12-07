import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function Aviso({ tipo = "sucesso", texto, onFechar }) {
    if (!texto) return null;

    const sucesso = tipo === "sucesso";
    const estilo = sucesso
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-red-200 bg-red-50 text-red-700";

    return (
        <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${estilo}`}>
            {sucesso ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            )}
            <p className="flex-1">{texto}</p>
            <button
                type="button"
                onClick={onFechar}
                className="rounded-md p-1 transition hover:bg-black/5"
                aria-label="Fechar aviso"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}
