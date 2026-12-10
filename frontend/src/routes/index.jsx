import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { PrivateRoute } from "./privateRoute";

import { Login } from "../pages/Login";
import { EsqueciSenha } from "../pages/EsqueciSenha";
import { RedefinirSenha } from "../pages/RedefinirSenha";
import { Cadastro } from "../pages/Cadastro";
import { PainelAdmin } from "../pages/PainelAdmin";
import { PainelCliente } from "../pages/PainelCliente";
import { PainelProfissional } from "../pages/PainelProfissional";

export function AppRoutes() {
    useEffect(() => {
        document.title = "Maricelma Ribeiro • Massoterapeuta";
    }, []);

    return (
        <Routes>
            {/* Rotas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/esqueci-senha" element={<EsqueciSenha />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />
            <Route path="/cadastro" element={<Cadastro />} />

            {/* Área do cliente */}
            <Route element={<PrivateRoute allowedRoles={["CLIENTE", "ADMIN"]} />}>
                <Route path="/cliente" element={<PainelCliente />} />
            </Route>

            {/* Área do profissional */}
            <Route element={<PrivateRoute allowedRoles={["PROFISSIONAL", "ADMIN"]} />}>
                <Route path="/profissional" element={<PainelProfissional />} />
            </Route>

            {/* Área administrativa */}
            <Route element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
                <Route path="/admin" element={<PainelAdmin />} />
            </Route>

            {/* Redirecionamento padrão */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}
