import { createContext, useState, useEffect } from "react";
import api from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("@MaricelmaApp:token");
        const storedUser = localStorage.getItem("@MaricelmaApp:user");

        if (token && storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem("@MaricelmaApp:user");
            }
        }
        setLoading(false);
    }, []);

    async function login(email, senha) {
        const response = await api.post("/login", { email, senha });
        const { token, nome, role } = response.data;

        const userData = { email, nome, role };

        localStorage.setItem("@MaricelmaApp:token", token);
        localStorage.setItem("@MaricelmaApp:user", JSON.stringify(userData));
        setUser(userData);

        return userData;
    }

    function logout() {
        localStorage.removeItem("@MaricelmaApp:token");
        localStorage.removeItem("@MaricelmaApp:user");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ authenticated: !!user, user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
