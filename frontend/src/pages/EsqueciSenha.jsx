import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import api from "../services/api";
import { extrairMensagemErro } from "../utils/formatadores";
import { Logotipo } from "../components/brand/Logo";

import { ThemeToggle } from "../components/ui/ThemeToggle";

export function EsqueciSenha() {
    const [email, setEmail] = useState("");
    const [sucesso, setSucesso] = useState(false);
    const [tokenDev, setTokenDev] = useState("");
    const [erro, setErro] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(evento) {
        evento.preventDefault();
        setErro("");
        setLoading(true);

        try {
            const { data } = await api.post("/login/esqueci-senha", { email });
            setTokenDev(data?.token ?? "");
            setSucesso(true);
        } catch (excecao) {
            setErro(extrairMensagemErro(excecao, "Ocorreu um erro ao enviar o e-mail. Tente novamente."));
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
                    <h2 className="text-lg font-semibold text-stone-800">Esqueci minha senha</h2>
                    <p className="text-sm text-stone-500">
                        Digite seu e-mail abaixo e enviaremos um link para redefinir sua senha.
                    </p>
                </div>

                {sucesso ? (
                    <div className="space-y-4">
                        <div className="p-4 bg-wine-50 text-wine-800 rounded-lg border border-wine-200 text-center space-y-2">
                            <CheckCircle2 className="w-8 h-8 text-wine-600 mx-auto" />
                            <p className="font-semibold">Solicitação registrada!</p>
                            <p className="text-xs text-wine-700">
                                Se este e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.
                            </p>
                        </div>

                        {tokenDev && (
                            <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800 space-y-2">
                                <p className="font-semibold flex items-center gap-1">
                                    <KeyRound className="w-4 h-4" />
                                    Token de desenvolvimento
                                </p>
                                <p className="break-all font-mono">{tokenDev}</p>
                                <Link
                                    to={`/redefinir-senha?token=${encodeURIComponent(tokenDev)}`}
                                    className="inline-flex items-center gap-1 font-semibold text-amber-900 underline underline-offset-2"
                                >
                                    Redefinir senha agora
                                </Link>
                            </div>
                        )}

                        {!tokenDev && (
                            <Link
                                to="/redefinir-senha"
                                className="block text-center text-sm font-medium text-wine-600 hover:text-wine-700 hover:underline"
                            >
                                Já tenho o token
                            </Link>
                        )}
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
                            <label className="block text-sm font-medium text-stone-700 mb-1" htmlFor="email">
                                E-mail registrado
                            </label>
                            <div className="relative">
                                <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(evento) => setEmail(evento.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 focus:border-wine-500 outline-none text-sm transition-all"
                                    placeholder="Digite seu e-mail"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-wine-600 hover:bg-wine-700 text-white font-medium py-2.5 rounded-lg transition-colors shadow-md disabled:opacity-50 flex items-center justify-center"
                        >
                            {loading ? "Enviando..." : "Enviar Link de Redefinição"}
                        </button>

                        <Link
                            to="/redefinir-senha"
                            className="block text-center text-sm font-medium text-stone-500 hover:text-stone-800"
                        >
                            Já tenho um token
                        </Link>
                    </form>
                )}
            </div>
        </div>
    );
}
