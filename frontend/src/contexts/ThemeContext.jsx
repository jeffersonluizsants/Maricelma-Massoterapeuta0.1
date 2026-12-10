import { createContext, useEffect, useState } from "react";

const CHAVE = "@MaricelmaApp:theme";

export const ThemeContext = createContext({ tema: "light", alternar: () => {} });

function temaInicial() {
    if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
        return "dark";
    }
    try {
        const salvo = localStorage.getItem(CHAVE);
        if (salvo === "dark" || salvo === "light") return salvo;
    } catch {
        // localStorage indisponível: usa o padrão claro.
    }
    return "light";
}

export function ThemeProvider({ children }) {
    const [tema, setTema] = useState(temaInicial);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", tema === "dark");
        document.documentElement.style.colorScheme = tema;
        try {
            localStorage.setItem(CHAVE, tema);
        } catch {
            // sem persistência, segue em memória
        }
    }, [tema]);

    function alternar() {
        setTema((atual) => (atual === "dark" ? "light" : "dark"));
    }

    return <ThemeContext.Provider value={{ tema, alternar }}>{children}</ThemeContext.Provider>;
}
