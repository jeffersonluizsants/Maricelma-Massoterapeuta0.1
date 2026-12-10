import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    Heart,
    Leaf,
    LogIn,
    Menu,
    Sparkles,
    X,
} from "lucide-react";
import api from "../services/api";
import { Logotipo, MarcaLogo } from "../components/brand/Logo";
import { useAuth } from "../hooks/useAuth";
import { homeDoUsuario } from "../routes/roles";
import { formatarMoeda } from "../utils/formatadores";
import {
    CLASSE_BOTAO_PRIMARIO,
    CLASSE_BOTAO_SECUNDARIO,
} from "../components/ui/estilos";

const BENEFICIOS = [
    {
        icone: Heart,
        titulo: "Atendimento personalizado",
        descricao: "Cada sessão é adaptada à sua necessidade, com escuta e atenção individual.",
    },
    {
        icone: Leaf,
        titulo: "Ambiente acolhedor",
        descricao: "Um espaço tranquilo, pensado para você desacelerar e respirar.",
    },
    {
        icone: Sparkles,
        titulo: "Técnicas terapêuticas",
        descricao: "Massagens relaxantes, terapêuticas e drenagem para aliviar tensões.",
    },
    {
        icone: CalendarCheck2,
        titulo: "Agenda organizada",
        descricao: "Horários confirmados com antecedência, sem espera e sem correria.",
    },
];

const PASSOS = [
    { titulo: "Escolha o atendimento", descricao: "Veja os serviços e o que combina com o seu momento." },
    { titulo: "Agende seu horário", descricao: "Crie sua conta e reserve a sessão em poucos cliques." },
    { titulo: "Desacelere", descricao: "Chegue, respire e aproveite o cuidado do início ao fim." },
];

const WHATSAPP = import.meta.env.VITE_WHATSAPP;
const ANO_ATUAL = new Date().getFullYear();

export function Home() {
    const { user, authenticated } = useAuth();
    const [servicos, setServicos] = useState([]);
    const [menuAberto, setMenuAberto] = useState(false);

    useEffect(() => {
        let ativo = true;

        async function carregarServicos() {
            try {
                const { data } = await api.get("/servicos");
                if (ativo) setServicos(Array.isArray(data) ? data : []);
            } catch {
                if (ativo) setServicos([]);
            }
        }

        carregarServicos();
        return () => {
            ativo = false;
        };
    }, []);

    const destinoPainel = authenticated ? homeDoUsuario(user?.role) : "/login";
    const rotuloPainel = authenticated ? "Meu painel" : "Entrar";

    return (
        <div className="min-h-screen bg-white">
            <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/85 backdrop-blur">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
                    <Link to="/" aria-label="Início">
                        <Logotipo compacto />
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex">
                        <a href="#servicos" className="transition hover:text-wine-700">Atendimentos</a>
                        <a href="#sobre" className="transition hover:text-wine-700">Sobre</a>
                        <a href="#como-funciona" className="transition hover:text-wine-700">Como funciona</a>
                        <a href="#contato" className="transition hover:text-wine-700">Contato</a>
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link to={destinoPainel} className={`${CLASSE_BOTAO_PRIMARIO} hidden sm:inline-flex`}>
                            <LogIn className="h-4 w-4" />
                            {rotuloPainel}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMenuAberto((atual) => !atual)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-300 text-stone-600 md:hidden"
                            aria-label="Abrir menu"
                        >
                            {menuAberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                {menuAberto && (
                    <nav className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
                        <div className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                            <a href="#servicos" onClick={() => setMenuAberto(false)} className="rounded-lg px-3 py-2 hover:bg-stone-50">Atendimentos</a>
                            <a href="#sobre" onClick={() => setMenuAberto(false)} className="rounded-lg px-3 py-2 hover:bg-stone-50">Sobre</a>
                            <a href="#como-funciona" onClick={() => setMenuAberto(false)} className="rounded-lg px-3 py-2 hover:bg-stone-50">Como funciona</a>
                            <a href="#contato" onClick={() => setMenuAberto(false)} className="rounded-lg px-3 py-2 hover:bg-stone-50">Contato</a>
                            <Link to={destinoPainel} className={CLASSE_BOTAO_PRIMARIO}>
                                <LogIn className="h-4 w-4" />
                                {rotuloPainel}
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main>
                {/* Hero */}
                <section className="relative overflow-hidden bg-gradient-to-b from-blush-50 via-white to-stone-50">
                    <MarcaLogo className="pointer-events-none absolute -right-16 top-8 h-72 w-auto text-wine-900/[0.05] sm:h-96" />
                    <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-blush-200/40 blur-3xl" />

                    <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-wine-200 bg-white px-3 py-1 text-xs font-semibold tracking-wide text-wine-700">
                                <Sparkles className="h-3.5 w-3.5" />
                                Maricelma Ribeiro · Massoterapeuta
                            </span>

                            <h1 className="mt-5 font-serif text-4xl leading-[1.12] text-wine-900 sm:text-5xl">
                                Bem-estar que se sente no corpo e na mente
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600">
                                Massagens terapêuticas, relaxantes e tratamentos corporais em um espaço
                                pensado para você desacelerar, aliviar tensões e cuidar de si.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link to="/cadastro" className={CLASSE_BOTAO_PRIMARIO}>
                                    <CalendarCheck2 className="h-4 w-4" />
                                    Agendar sessão
                                </Link>
                                {WHATSAPP ? (
                                    <a
                                        href={`https://wa.me/${WHATSAPP}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={CLASSE_BOTAO_SECUNDARIO}
                                    >
                                        Falar no WhatsApp
                                    </a>
                                ) : (
                                    <a href="#servicos" className={CLASSE_BOTAO_SECUNDARIO}>
                                        Ver atendimentos
                                        <ArrowRight className="h-4 w-4" />
                                    </a>
                                )}
                            </div>

                            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-500">
                                {["Atendimento individual", "Ambiente reservado", "Horário confirmado"].map((item) => (
                                    <li key={item} className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="h-4 w-4 text-wine-500" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="relative hidden lg:block">
                            <div className="mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-[2.5rem] border border-blush-200 bg-gradient-to-br from-wine-700 to-wine-900 shadow-2xl">
                                <div className="text-center text-white">
                                    <MarcaLogo className="mx-auto h-32 w-auto text-white/90" />
                                    <p className="mt-6 font-serif text-2xl">Maricelma Ribeiro</p>
                                    <p className="mt-1 text-xs uppercase tracking-[0.35em] text-white/70">
                                        Massoterapeuta
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Serviços */}
                <section id="servicos" className="mx-auto w-full max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-wine-600">
                            Atendimentos
                        </p>
                        <h2 className="mt-3 font-serif text-3xl text-wine-900 sm:text-4xl">
                            Escolha o cuidado de que você precisa
                        </h2>
                        <p className="mt-3 text-stone-600">
                            Sessões conduzidas com técnica e atenção individual. Valores e duração
                            de cada atendimento estão indicados abaixo.
                        </p>
                    </div>

                    {servicos.length === 0 ? (
                        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
                            Os atendimentos estão sendo atualizados. Fale com a clínica para saber mais.
                        </div>
                    ) : (
                        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {servicos.map((servico) => (
                                <article
                                    key={servico.id}
                                    className="group flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blush-300 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush-100 text-wine-700">
                                            <Sparkles className="h-5 w-5" />
                                        </div>
                                        {servico.possuiPlano && (
                                            <span className="rounded-full bg-wine-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-wine-700 ring-1 ring-inset ring-wine-200">
                                                Pacote
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-4 text-base font-semibold text-stone-800">{servico.nome}</h3>
                                    {servico.descricao && (
                                        <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-stone-500">
                                            {servico.descricao}
                                        </p>
                                    )}

                                    <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                                        <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                                            <Clock className="h-3.5 w-3.5" />
                                            {servico.duracaoMinutos} min
                                        </span>
                                        <span className="text-base font-semibold text-wine-700">
                                            {formatarMoeda(servico.valor)}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    <div className="mt-10 flex justify-center">
                        <Link to="/cadastro" className={CLASSE_BOTAO_PRIMARIO}>
                            <CalendarCheck2 className="h-4 w-4" />
                            Quero agendar
                        </Link>
                    </div>
                </section>

                {/* Benefícios */}
                <section className="bg-stone-50 py-16 lg:py-20">
                    <div className="mx-auto w-full max-w-6xl px-4 lg:px-8">
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {BENEFICIOS.map(({ icone: Icone, titulo, descricao }) => (
                                <div key={titulo} className="rounded-2xl border border-stone-200 bg-white p-6">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-wine-50 text-wine-700">
                                        <Icone className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-4 text-sm font-semibold text-stone-800">{titulo}</h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{descricao}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Como funciona */}
                <section id="como-funciona" className="mx-auto w-full max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-wine-600">
                            Como funciona
                        </p>
                        <h2 className="mt-3 font-serif text-3xl text-wine-900 sm:text-4xl">
                            Simples do começo ao fim
                        </h2>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {PASSOS.map((passo, indice) => (
                            <div key={passo.titulo} className="relative rounded-2xl border border-stone-200 p-6">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-wine-700 font-serif text-lg text-white">
                                    {indice + 1}
                                </span>
                                <h3 className="mt-4 text-sm font-semibold text-stone-800">{passo.titulo}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{passo.descricao}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Sobre */}
                <section id="sobre" className="bg-wine-900 py-16 text-white lg:py-20">
                    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 lg:grid-cols-[auto_1fr] lg:items-center lg:px-8">
                        <div className="flex justify-center">
                            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/20 bg-white/5">
                                <MarcaLogo className="h-20 w-auto text-white/85" />
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blush-300">
                                Sobre o espaço
                            </p>
                            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                                Um cuidado que começa na escuta
                            </h2>
                            <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
                                A massoterapia vai além do relaxamento: é um cuidado com o corpo inteiro.
                                Cada atendimento é conduzido com atenção às suas necessidades, respeitando
                                seu ritmo e suas limitações, em um ambiente reservado e tranquilo.
                            </p>
                            <p className="mt-3 max-w-2xl leading-relaxed text-white/80">
                                O objetivo é simples: que você saia da sessão se sentindo mais leve,
                                com o corpo mais confortável e a mente mais calma.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link
                                    to="/cadastro"
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-wine-800 transition hover:bg-blush-50"
                                >
                                    <CalendarCheck2 className="h-4 w-4" />
                                    Agendar sessão
                                </Link>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                                >
                                    <LogIn className="h-4 w-4" />
                                    Área do cliente
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contato */}
                <section id="contato" className="mx-auto w-full max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
                    <div className="rounded-3xl border border-blush-200 bg-gradient-to-br from-blush-50 to-white p-8 text-center sm:p-12">
                        <h2 className="font-serif text-3xl text-wine-900 sm:text-4xl">
                            Pronta para começar?
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-stone-600">
                            Crie sua conta em poucos instantes e reserve o melhor horário para você.
                            Se preferir, fale diretamente com a clínica.
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Link to="/cadastro" className={CLASSE_BOTAO_PRIMARIO}>
                                <CalendarCheck2 className="h-4 w-4" />
                                Criar conta e agendar
                            </Link>
                            {WHATSAPP && (
                                <a
                                    href={`https://wa.me/${WHATSAPP}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={CLASSE_BOTAO_SECUNDARIO}
                                >
                                    Falar no WhatsApp
                                </a>
                            )}
                            <Link to="/login" className={CLASSE_BOTAO_SECUNDARIO}>
                                Já sou cliente
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-stone-200 bg-white py-10">
                <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row lg:px-8">
                    <Logotipo compacto />
                    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-stone-500">
                        <a href="#servicos" className="hover:text-wine-700">Atendimentos</a>
                        <a href="#sobre" className="hover:text-wine-700">Sobre</a>
                        <a href="#contato" className="hover:text-wine-700">Contato</a>
                        <Link to="/login" className="hover:text-wine-700">Área restrita</Link>
                    </div>
                </div>
                <p className="mt-6 text-center text-xs text-stone-400">
                    © {ANO_ATUAL} Maricelma Ribeiro Massoterapeuta. Todos os direitos reservados.
                </p>
            </footer>
        </div>
    );
}
