import { useContext } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeContext } from "../../contexts/ThemeContext";

export function ThemeToggle({ className = "" }) {
    const { tema, alternar } = useContext(ThemeContext);
    const escuro = tema === "dark";

    return (
        <button
            type="button"
            onClick={alternar}
            aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
            title={escuro ? "Tema claro" : "Tema escuro"}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 transition hover:border-wine-200 hover:bg-wine-50 hover:text-wine-700 dark:border-noite-700 dark:text-stone-400 dark:hover:bg-noite-800 ${className}`}
        >
            {escuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
    );
}
