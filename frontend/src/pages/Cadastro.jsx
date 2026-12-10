import { useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import {User,Mail,Phone,ArrowLeft,AlertCircle,Lock as LockIcon } from "lucide-react";
import { Logotipo } from "../components/brand/Logo";
import api from "../services/api";
import { extrairMensagemErro } from "../utils/formatadores";

import { ThemeToggle } from "../components/ui/ThemeToggle";

export function Cadastro() {
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [telefone, setTelefone] = useState("");
    const [erro, setErro] = useState("");
    const [loading, setLoading] = useState(false);


    const navigate = useNavigate();

    async function handleCadastro(e) {
        e.preventDefault();
        setErro("");
        setLoading(true);

        if (senha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            setLoading(false);
            return;
        }

        try {
            await api.post("/login/cadastrar", {
                nome,
                email,
                senha,
            });

            navigate("/login", { state: { message: "Cadastro realizado com sucesso! Faça login para continuar." } });
        } catch (error) {
            setErro(extrairMensagemErro(error, "Erro ao cadastrar usuário. Tente novamente."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-stone-100 p-4">
            <div className="absolute right-4 top-4">
                <ThemeToggle />
            </div>
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 space-y-6 border border-stone-200">
                <Link to="/login" className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors"
                >
                <ArrowLeft className="w-4 h-4" />
                Voltar para Login
                </Link>
                <div className="text-center space-y-2">
                    <Logotipo className="justify-center" />
                    <h2 className="text-lg font-semibold text-stone-800">Criar conta</h2>
                    <p className="text-sm text-stone-500">
                        Cadastre-se para agendar suas sessões.
                    </p>
                </div>

                {erro && (
                    <div className="flex items-center gap-2 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span>{erro}</span>
                    </div>
                )}
                <form onSubmit={handleCadastro} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-stone-700">
                            Nome Completo</label>
                            <div className="relative">
                            <User className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                required
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Digite seu nome completo"
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 outline-none text-sm"
                                />
                            </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">E-mail</label>
                        <div className="relative">
                            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Digite seu e-mail"
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 outline-none text-sm"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">Telefone / WhatApp</label>
                        <div className="relative">
                            <Phone className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="tel"
                                required
                                value={telefone}
                                onChange={(e) => setTelefone(e.target.value)}
                                placeholder="(xx) xxxxx-xxxx"
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 outline-none text-sm"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">Senha</label>
                        <div className="relative">
                            <LockIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="password"
                                required
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="************"
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 outline-none text-sm"
                            />
                        </div>
                        <div>
                        <label className="block text-sm font-medium text-stone-700 mb-1">Confirmar Senha</label>
                        <div className="relative">
                            <LockIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                type="password"
                                required
                                value={confirmarSenha}
                                onChange={(e) => setConfirmarSenha(e.target.value)}
                                placeholder="************"
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 outline-none text-sm"
                            />
                        </div>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-wine-500 hover:bg-wine-700 text-white font-medium py-2.5 rounded-lg transition-colors shadow-md disabled:opacity-50 flex items-center justify-center"
                    >
                        {loading ? "Cadastrando..." : "Finalizar Cadastro"}
                    </button>
                    </form>
                    </div>
        </div>
    );
}
