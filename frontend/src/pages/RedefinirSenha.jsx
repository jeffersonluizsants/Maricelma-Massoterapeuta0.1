import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock } from "lucide-react";
import api from "../services/api";
import { extrairMensagemErro } from "../utils/formatadores";

const CLASSE_INPUT =
    "w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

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
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-slate-200">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar para o login
                </Link>

                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-2">
                        <KeyRound className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">Redefinir senha</h2>
                    <p className="text-sm text-slate-500">
                        Informe o token recebido por e-mail e escolha uma nova senha.
                    </p>
                </div>

                {sucesso ? (
                    <div className="p-4 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                        <p className="font-semibold">Senha redefinida!</p>
                        <p className="text-xs text-emerald-700">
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
                            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="token">
                                Token de recuperação
                            </label>
                            <div className="relative">
                                <KeyRound className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
                            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="novaSenha">
                                Nova senha
                            </label>
                            <div className="relative">
                                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
                            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="confirmarSenha">
                                Confirmar nova senha
                            </label>
                            <div className="relative">
                                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-lg transition-colors shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? "Redefinindo..." : "Redefinir senha"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
