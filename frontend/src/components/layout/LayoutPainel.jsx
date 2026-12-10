import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { iniciais } from "../../utils/formatadores";
import { Logotipo } from "../brand/Logo";
import { ThemeToggle } from "../ui/ThemeToggle";

export function LayoutPainel({ titulo, subtitulo, abas, abaAtiva, onSelecionarAba, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleSair() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="min-h-screen bg-stone-100">
            <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 lg:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <Logotipo compacto />
                        <span className="hidden truncate text-xs text-stone-400 sm:inline">
                            {subtitulo ?? titulo}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <ThemeToggle />
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium text-stone-800">{user?.nome || "Usuário"}</p>
                            <p className="text-xs text-stone-500">{user?.email || user?.role}</p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-wine-100 text-sm font-bold text-wine-700">
                            {iniciais(user?.nome)}
                        </div>
                        <button
                            type="button"
                            onClick={handleSair}
                            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                            <LogOut className="h-4 w-4" />
                            <span className="hidden sm:inline">Sair</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 lg:px-6">
                <aside className="hidden w-60 shrink-0 lg:block">
                    <nav className="sticky top-24 space-y-1 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm">
                        {abas.map((aba) => {
                            const Icone = aba.icone;
                            const ativa = abaAtiva === aba.id;
                            return (
                                <button
                                    key={aba.id}
                                    type="button"
                                    onClick={() => onSelecionarAba(aba.id)}
                                    aria-current={ativa ? "page" : undefined}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                                        ativa
                                            ? "bg-wine-600 text-white shadow-sm"
                                            : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                                    }`}
                                >
                                    <Icone className="h-4 w-4 shrink-0" />
                                    {aba.rotulo}
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                <main className="min-w-0 flex-1 space-y-5">
                    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
                        {abas.map((aba) => {
                            const Icone = aba.icone;
                            const ativa = abaAtiva === aba.id;
                            return (
                                <button
                                    key={aba.id}
                                    type="button"
                                    onClick={() => onSelecionarAba(aba.id)}
                                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                                        ativa
                                            ? "bg-wine-600 text-white shadow-sm"
                                            : "border border-stone-200 bg-white text-stone-600"
                                    }`}
                                >
                                    <Icone className="h-4 w-4" />
                                    {aba.rotulo}
                                </button>
                            );
                        })}
                    </div>

                    {children}
                </main>
            </div>
        </div>
    );
}
