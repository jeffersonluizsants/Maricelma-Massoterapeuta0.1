import { ClipboardList, Loader2 } from "lucide-react";

export function Carregando({ texto = "Carregando..." }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-stone-400">
            <Loader2 className="h-6 w-6 animate-spin text-wine-600" />
            <span className="text-sm">{texto}</span>
        </div>
    );
}

export function EstadoVazio({ icone: Icone = ClipboardList, titulo, descricao }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-stone-400 shadow-sm">
                <Icone className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm font-semibold text-stone-700">{titulo}</p>
                {descricao && <p className="mt-1 text-xs text-stone-500">{descricao}</p>}
            </div>
        </div>
    );
}
