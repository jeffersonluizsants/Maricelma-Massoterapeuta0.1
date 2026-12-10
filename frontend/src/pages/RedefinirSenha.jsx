import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock } from "lucide-react";
import api from "../services/api";
import { extrairMensagemErro } from "../utils/formatadores";
import { Logotipo } from "../components/brand/Logo";

const CLASSE_INPUT =
    "w-full rounded-lg border border-stone-300 bg-white pl-10 pr-4 py-2 text-sm text-stone-800 outline-none transition focus:border-wine-500 focus:ring-2 focus:ring-wine-500/30";

import { ThemeToggle } from "../components/ui/ThemeToggle";

export function RedefinirSenha() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [token, setToken] = useState(searchParams.get("token") ?? "");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(evento) {
        evento.preventDefault();
        setErro("");

        if (novaSenha.length < 6) {
            setErro("A nova senha deve ter pelo menos 6 caracteres.");
            return;
        }
        if (novaSenha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        setLoading(true);
        try {
            await api.post("/login/redefinir-senha", { token: token.trim(), novaSenha });
            setSucesso(true);
            setTimeout(() => navigate("/login", { replace: true }), 2500);
        } catch (excecao) {
            setErro(
                extrairMensagemErro(
                    excecao,
                    "Não foi possível redefinir a senha. Verifique o token e tente novamente.",
                ),
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-stone-100 p-4">
            <div className="absolute right-4 top-4">
                <ThemeToggle />
            </div>
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-stone-200">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors mb-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar para o login
                </Link>

                <div className="text-center space-y-2">
                    <Logotipo className="justify-center" />
                    <h2 className="text-lg font-semibold text-stone-800">Redefinir senha</h2>
                    <p className="text-sm text-stone-500">
                        Informe o token recebido por e-mail e escolha uma nova senha.
                    </p>
                </div>

                {sucesso ? (
                    <div className="p-4 bg-wine-50 text-wine-800 rounded-lg border border-wine-200 text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-wine-600 mx-auto" />
                        <p className="font-semibold">Senha redefinida!</p>
                        <p className="text-xs text-wine-700">
                            Você será redirecionado para o login em instantes.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {erro && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <span>{erro}</span>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1" htmlFor="token">
                                Token de recuperação
                            </label>
                            <div className="relative">
                                <KeyRound className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    id="token"
                                    type="text"
                                    required
                                    value={token}
                                    onChange={(evento) => setToken(evento.target.value)}
                                    className={CLASSE_INPUT}
                                    placeholder="Cole aqui o token recebido"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1" htmlFor="novaSenha">
                                Nova senha
                            </label>
                            <div className="relative">
                                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    id="novaSenha"
                                    type="password"
                                    required
                                    value={novaSenha}
                                    onChange={(evento) => setNovaSenha(evento.target.value)}
                                    className={CLASSE_INPUT}
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1" htmlFor="confirmarSenha">
                                Confirmar nova senha
                            </label>
                            <div className="relative">
                                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    id="confirmarSenha"
                                    type="password"
                                    required
                                    value={confirmarSenha}
                                    onChange={(evento) => setConfirmarSenha(evento.target.value)}
                                    className={CLASSE_INPUT}
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-wine-600 hover:bg-wine-700 text-white font-medium py-2.5 rounded-lg transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? "Redefinindo..." : "Redefinir senha"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
