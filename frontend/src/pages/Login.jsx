import { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { Lock, Mail, AlertCircle, UserPlus, ArrowLeft } from "lucide-react";
import { homeDoUsuario } from "../routes/roles";
import { extrairMensagemErro } from "../utils/formatadores";
import { Logotipo } from "../components/brand/Logo";

import { ThemeToggle } from "../components/ui/ThemeToggle";

export function Login() {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login, authenticated, user } = useContext(AuthContext);
    const navigate = useNavigate();

    // Quem já está logado e clica em "Login" vai direto para o seu painel.
    if (authenticated) {
        return <Navigate to={homeDoUsuario(user?.role)} replace />;
    }

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const userData = await login(email, senha);
            navigate(homeDoUsuario(userData?.role));
        } catch (err) {
            setError(extrairMensagemErro(err, "Email ou senha inválidos"));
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
                to="/"
                className="inline-flex items-center gap-2 text-sm text-stone-500 transition-colors hover:text-wine-700"
            >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao site
            </Link>

            <div className="text-center space-y-3">
                <Logotipo className="justify-center" />
                <p className="text-sm text-stone-500">Faça login para acessar sua área</p>
            </div>

                {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                        <AlertCircle className="w-5 h-5 shrink-0"/>
                        <span>{error}</span>
                    </div>
                )}
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className= "block text-sm font-medium text-stone-700 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"/>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border-stone-300 rounded-lg focus:ring-wine-500 focus:border-emeraldo-500 ouline-none text-sm transition-all"
                                placeholder="seu.email@exemplo.com"
                            />
                        </div>
                    </div>
                    <div>
                        <div className="mb-1 flex items-center justify-between">
                            <label className="block text-sm font-medium text-stone-700">Senha</label>
                            <Link
                                to="/esqueci-senha"
                                className="text-xs font-medium text-wine-600 hover:text-wine-700 hover:underline"
                            >
                                Esqueci minha senha
                            </Link>
                        </div>
                        <div className="relative">
                            <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"/>
                            <input
                                type="password"
                                required
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-wine-500 focus:border-wine-500 outline-none text-sm transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-wine-700 hover:bg-wine-800 text-white font-medium py-2.5 rounded-lg transition-colors shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center">
                        {loading ? 'Entrando...' : 'Entrar'}
                        </button>
                </form>

                <div className="pt-4 border-t border-stone-200 text-center space-y-2">
                    <p className="text-sm text-stone-600">Não tem uma conta?</p>
                    <Link
                        to="/cadastro"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-wine-200 bg-white px-4 py-2.5 text-sm font-medium text-wine-700 transition-colors hover:bg-wine-50"
                    >
                        <UserPlus className="w-4 h-4" />
                        Criar conta
                    </Link>
                </div>
            </div>
        </div>
    );
}