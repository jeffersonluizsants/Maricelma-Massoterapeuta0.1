import { useCallback, useEffect, useMemo, useState } from "react";
import {
    CalendarCheck2,
    CalendarDays,
    CalendarPlus,
    CalendarX2,
    ChevronRight,
    Clock,
    LayoutDashboard,
    Loader2,
    Mail,
    Package,
    Phone,
    RefreshCw,
    Scissors,
    Sparkles,
    User,
} from "lucide-react";
import api from "../services/api";
import { LayoutPainel } from "../components/layout/LayoutPainel";
import { CartaoResumo } from "../components/ui/CartaoResumo";
import { Etiqueta } from "../components/ui/Etiqueta";
import { Aviso } from "../components/ui/Aviso";
import { Carregando, EstadoVazio } from "../components/ui/Estados";
import { useAuth } from "../hooks/useAuth";
import {
    ESTILO_STATUS_AGENDAMENTO,
    agoraParaInput,
    extrairMensagemErro,
    formatarData,
    formatarDataHora,
    formatarMoeda,
    iniciais,
} from "../utils/formatadores";
import {
    CLASSE_BOTAO_PRIMARIO,
    CLASSE_BOTAO_SECUNDARIO,
    CLASSE_CARTAO,
    CLASSE_INPUT,
    CLASSE_LABEL,
} from "../components/ui/estilos";

const ABAS = [
    { id: "inicio", rotulo: "Meu painel", icone: LayoutDashboard },
    { id: "agendar", rotulo: "Agendar sessão", icone: CalendarPlus },
    { id: "historico", rotulo: "Meus agendamentos", icone: CalendarDays },
    { id: "pacotes", rotulo: "Meus pacotes", icone: Package },
];

export function PainelCliente() {
    const { user } = useAuth();
    const [abaAtiva, setAbaAtiva] = useState("inicio");
    const [notificacao, setNotificacao] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const [perfil, setPerfil] = useState(null);
    const [servicos, setServicos] = useState([]);
    const [agendamentos, setAgendamentos] = useState([]);
    const [planos, setPlanos] = useState([]);

    const [formAgendamento, setFormAgendamento] = useState({
        servicoId: "",
        planoId: "",
        dataHora: "",
    });
    const [horariosOcupados, setHorariosOcupados] = useState([]);
    const [salvando, setSalvando] = useState(false);
    const [acaoEmAndamento, setAcaoEmAndamento] = useState("");
    const [filtroHistorico, setFiltroHistorico] = useState("TODOS");

    const avisar = useCallback((tipo, texto) => setNotificacao({ tipo, texto }), []);

    useEffect(() => {
        if (!notificacao) return undefined;
        const temporizador = setTimeout(() => setNotificacao(null), 4500);
        return () => clearTimeout(temporizador);
    }, [notificacao]);

    const carregarDados = useCallback(async () => {
        setCarregando(true);
        try {
            const { data: dadosPerfil } = await api.get("/me");
            setPerfil(dadosPerfil);

            const { data: dadosServicos } = await api.get("/servicos");
            setServicos(Array.isArray(dadosServicos) ? dadosServicos : []);

            if (dadosPerfil?.clienteId) {
                const [{ data: dadosAgendamentos }, { data: dadosPlanos }] = await Promise.all([
                    api.get("/agendamentos"),
                    api.get(`/planos/cliente/${dadosPerfil.clienteId}`),
                ]);

                setAgendamentos(
                    (Array.isArray(dadosAgendamentos) ? dadosAgendamentos : []).filter(
                        (item) => String(item.clienteId) === String(dadosPerfil.clienteId),
                    ),
                );
                setPlanos(Array.isArray(dadosPlanos) ? dadosPlanos : []);
            } else {
                setAgendamentos([]);
                setPlanos([]);
            }
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar seus dados."));
        } finally {
            setCarregando(false);
        }
    }, [avisar]);

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            await carregarDados();
            if (!ativo) return;
        }

        carregar();
        return () => {
            ativo = false;
        };
    }, [carregarDados]);

    const diaSelecionado = formAgendamento.dataHora ? formAgendamento.dataHora.slice(0, 10) : "";

    useEffect(() => {
        let ativo = true;

        async function carregarHorariosOcupados() {
            if (!perfil?.clienteId || !diaSelecionado) {
                if (ativo) setHorariosOcupados([]);
                return;
            }
            try {
                const { data } = await api.get(
                    `/agendamentos/cliente/${perfil.clienteId}/horarios-ocupados`,
                    { params: { dia: diaSelecionado } },
                );
                if (ativo) setHorariosOcupados(Array.isArray(data) ? data : []);
            } catch {
                if (ativo) setHorariosOcupados([]);
            }
        }

        carregarHorariosOcupados();
        return () => {
            ativo = false;
        };
    }, [perfil?.clienteId, diaSelecionado]);

    async function handleAgendar(evento) {
        evento.preventDefault();

        if (!perfil?.clienteId) {
            avisar("erro", "Seu cadastro de cliente ainda não foi vinculado. Fale com a clínica.");
            return;
        }
        if (!formAgendamento.servicoId) {
            avisar("erro", "Selecione o serviço desejado.");
            return;
        }
        if (!formAgendamento.dataHora) {
            avisar("erro", "Escolha a data e o horário da sessão.");
            return;
        }
        if (new Date(formAgendamento.dataHora).getTime() <= Date.now()) {
            avisar("erro", "Escolha uma data futura para o agendamento.");
            return;
        }
        if (conflitoDetectado) {
            avisar(
                "erro",
                `Você já tem um atendimento nesse período. Escolha um horário a partir das ${conflitoDetectado.termino}.`,
            );
            return;
        }

        setSalvando(true);
        try {
            await api.post("/agendamentos", {
                clienteId: Number(perfil.clienteId),
                servicoId: Number(formAgendamento.servicoId),
                planoId: formAgendamento.planoId ? Number(formAgendamento.planoId) : null,
                dataHora: formAgendamento.dataHora,
            });
            avisar("sucesso", "Sessão agendada com sucesso!");
            setFormAgendamento({ servicoId: "", planoId: "", dataHora: "" });
            setAbaAtiva("historico");
            carregarDados();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível agendar a sessão."));
        } finally {
            setSalvando(false);
        }
    }

    async function cancelarAgendamento(id) {
        if (!window.confirm("Deseja realmente cancelar esta sessão?")) return;

        setAcaoEmAndamento(`${id}:cancelar`);
        try {
            const { data } = await api.put(`/agendamentos/${id}/cancelar`);
            setAgendamentos((atuais) => atuais.map((item) => (item.id === data.id ? data : item)));
            avisar("sucesso", "Sessão cancelada.");
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível cancelar a sessão."));
        } finally {
            setAcaoEmAndamento("");
        }
    }

    const agendamentosOrdenados = useMemo(
        () => [...agendamentos].sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora)),
        [agendamentos],
    );

    const historicoFiltrado = useMemo(
        () =>
            agendamentosOrdenados.filter(
                (item) => filtroHistorico === "TODOS" || item.status === filtroHistorico,
            ),
        [agendamentosOrdenados, filtroHistorico],
    );

    const proximasSessoes = useMemo(
        () => agendamentosOrdenados.filter((item) => item.status === "AGENDADO"),
        [agendamentosOrdenados],
    );

    const realizadas = useMemo(
        () => agendamentos.filter((item) => item.status === "REALIZADO").length,
        [agendamentos],
    );

    const proxima = proximasSessoes[0] ?? null;

    const planosAtivos = useMemo(
        () => planos.filter((plano) => Number(plano.sessoesRestantes) > 0),
        [planos],
    );

    const sessoesDisponiveis = useMemo(
        () => planosAtivos.reduce((total, plano) => total + Number(plano.sessoesRestantes ?? 0), 0),
        [planosAtivos],
    );

    const servicoSelecionado = useMemo(
        () => servicos.find((servico) => String(servico.id) === String(formAgendamento.servicoId)),
        [servicos, formAgendamento.servicoId],
    );

    // Conflito do próprio cliente: considera o intervalo ocupado até o término
    // do serviço já marcado (início + duração).
    function calcularConflito() {
        if (!formAgendamento.dataHora || horariosOcupados.length === 0) return null;

        const inicioNovo = new Date(formAgendamento.dataHora).getTime();
        const duracao = Number(servicoSelecionado?.duracaoMinutos ?? 0);
        const fimNovo = inicioNovo + duracao * 60000;

        const conflito = horariosOcupados.find((ocupado) => {
            const inicioOcupado = new Date(ocupado.inicio).getTime();
            const fimOcupado = new Date(ocupado.fim).getTime();
            return inicioNovo < fimOcupado && fimNovo > inicioOcupado;
        });

        if (!conflito) return null;

        const formatarHora = (valor) =>
            new Date(valor).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

        return {
            servicoNome: conflito.servicoNome,
            inicio: formatarHora(conflito.inicio),
            termino: formatarHora(conflito.fim),
        };
    }

    const conflitoDetectado = calcularConflito();

    const planosDisponiveis = useMemo(() => {
        return planosAtivos.filter((plano) => {
            if (!formAgendamento.servicoId) return true;
            return String(plano.servicoId) === String(formAgendamento.servicoId);
        });
    }, [planosAtivos, formAgendamento.servicoId]);

    const valorEstimado = useMemo(() => {
        if (formAgendamento.planoId) {
            const plano = planos.find((item) => String(item.id) === String(formAgendamento.planoId));
            if (plano) {
                const porSessao = Number(plano.valorTotal) / Number(plano.totalSessoes || 1);
                return `Incluído no pacote (${formatarMoeda(porSessao)}/sessão)`;
            }
        }
        return servicoSelecionado ? formatarMoeda(servicoSelecionado.valor) : null;
    }, [formAgendamento.planoId, planos, servicoSelecionado]);

    return (
        <LayoutPainel
            titulo="Área do cliente"
            subtitulo="Seu espaço de bem-estar"
            abas={ABAS}
            abaAtiva={abaAtiva}
            onSelecionarAba={setAbaAtiva}
        >
            <Aviso tipo={notificacao?.tipo} texto={notificacao?.texto} onFechar={() => setNotificacao(null)} />

            {abaAtiva === "inicio" && (
                <section className="space-y-5">
                    <div className={`${CLASSE_CARTAO} bg-gradient-to-br from-emerald-600 to-emerald-700 text-white`}>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-lg font-bold">
                                    {iniciais(perfil?.nome ?? user?.nome)}
                                </div>
                                <div>
                                    <p className="text-sm text-emerald-100">Bem-vinda(o) de volta</p>
                                    <p className="text-xl font-bold">{perfil?.nome ?? user?.nome ?? "Cliente"}</p>
                                    <p className="text-xs text-emerald-100">{perfil?.email ?? user?.email}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAbaAtiva("agendar")}
                                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                            >
                                <CalendarPlus className="h-4 w-4" />
                                Agendar sessão
                            </button>
                        </div>
                    </div>

                    {carregando ? (
                        <Carregando texto="Carregando seu painel..." />
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <CartaoResumo
                                    titulo="Próximas sessões"
                                    valor={proximasSessoes.length}
                                    detalhe="Agendamentos confirmados"
                                    icone={CalendarDays}
                                    tom="emerald"
                                />
                                <CartaoResumo
                                    titulo="Sessões realizadas"
                                    valor={realizadas}
                                    detalhe="Histórico de atendimentos"
                                    icone={CalendarCheck2}
                                    tom="sky"
                                />
                                <CartaoResumo
                                    titulo="Sessões disponíveis"
                                    valor={sessoesDisponiveis}
                                    detalhe={`${planosAtivos.length} pacote(s) ativo(s)`}
                                    icone={Package}
                                    tom="amber"
                                />
                            </div>

                            <div className="grid gap-5 lg:grid-cols-2">
                                <div className={CLASSE_CARTAO}>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-800">Sua próxima sessão</h2>
                                        <Etiqueta tom="emerald">
                                            <Clock className="h-3 w-3" />
                                            {proxima ? "Confirmada" : "Livre"}
                                        </Etiqueta>
                                    </div>

                                    {!proxima ? (
                                        <EstadoVazio
                                            icone={CalendarDays}
                                            titulo="Nenhuma sessão agendada"
                                            descricao="Escolha um serviço e reserve seu próximo horário."
                                        />
                                    ) : (
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                            <p className="text-base font-semibold text-emerald-900">
                                                {proxima.servicoNome}
                                            </p>
                                            <p className="mt-1 flex items-center gap-2 text-sm text-emerald-700">
                                                <CalendarDays className="h-4 w-4" />
                                                {formatarDataHora(proxima.dataHora)}
                                            </p>
                                            {proxima.planoId && (
                                                <p className="mt-1 text-xs text-emerald-600">
                                                    Sessão vinculada ao pacote #{proxima.planoId}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => cancelarAgendamento(proxima.id)}
                                                disabled={acaoEmAndamento === `${proxima.id}:cancelar`}
                                                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                                            >
                                                {acaoEmAndamento === `${proxima.id}:cancelar` ? (
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                ) : (
                                                    <CalendarX2 className="h-3.5 w-3.5" />
                                                )}
                                                Cancelar sessão
                                            </button>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setAbaAtiva("agendar")}
                                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                                    >
                                        Agendar nova sessão
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>

                                <div className={CLASSE_CARTAO}>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-800">Serviços disponíveis</h2>
                                        <span className="text-xs text-slate-500">{servicos.length} opções</span>
                                    </div>

                                    {servicos.length === 0 ? (
                                        <EstadoVazio icone={Scissors} titulo="Nenhum serviço disponível" />
                                    ) : (
                                        <ul className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                                            {servicos.slice(0, 6).map((servico) => (
                                                <li
                                                    key={servico.id}
                                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-slate-800">
                                                            {servico.nome}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {servico.duracaoMinutos} min
                                                            {servico.possuiPlano ? " · aceita pacote" : ""}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 text-sm font-semibold text-emerald-700">
                                                        {formatarMoeda(servico.valor)}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </section>
            )}

            {abaAtiva === "agendar" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Agendar sessão</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Escolha o serviço, informe o horário e confirme sua reserva.
                        </p>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
                        <form onSubmit={handleAgendar} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div>
                                <label className={CLASSE_LABEL} htmlFor="cliente-servico">Serviço</label>
                                <select
                                    id="cliente-servico"
                                    value={formAgendamento.servicoId}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({
                                            ...atual,
                                            servicoId: evento.target.value,
                                            planoId: "",
                                        }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">Selecione o serviço</option>
                                    {servicos.map((servico) => (
                                        <option key={servico.id} value={servico.id}>
                                            {servico.nome} — {servico.duracaoMinutos} min — {formatarMoeda(servico.valor)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="cliente-plano">
                                    Usar pacote (opcional)
                                </label>
                                <select
                                    id="cliente-plano"
                                    value={formAgendamento.planoId}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({ ...atual, planoId: evento.target.value }))
                                    }
                                    disabled={planosDisponiveis.length === 0}
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">
                                        {planosAtivos.length === 0
                                            ? "Você não possui pacotes ativos"
                                            : planosDisponiveis.length === 0
                                              ? "Nenhum pacote para este serviço"
                                              : "Sem pacote (pagamento avulso)"}
                                    </option>
                                    {planosDisponiveis.map((plano) => (
                                        <option key={plano.id} value={plano.id}>
                                            {plano.servicoNome} — {plano.sessoesRestantes} sessão(ões) restante(s)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="cliente-data">Data e horário</label>
                                <input
                                    id="cliente-data"
                                    type="datetime-local"
                                    min={agoraParaInput()}
                                    value={formAgendamento.dataHora}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({ ...atual, dataHora: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                />
                                <p className="mt-1.5 text-xs text-slate-500">
                                    Atendimento de segunda a sexta das 08h às 18h e sábado das 08h às 12h.
                                </p>
                            </div>

                            {valorEstimado && (
                                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                                    Valor: <strong>{valorEstimado}</strong>
                                </div>
                            )}

                            {horariosOcupados.length > 0 && (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Já agendado neste dia
                                    </p>
                                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                                        {horariosOcupados.map((ocupado) => (
                                            <li key={ocupado.agendamentoId} className="flex items-center gap-1.5">
                                                <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-medium">{ocupado.servicoNome}</span>
                                                <span className="text-slate-400">
                                                    ·{" "}
                                                    {new Date(ocupado.inicio).toLocaleTimeString("pt-BR", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}{" "}
                                                    às{" "}
                                                    {new Date(ocupado.fim).toLocaleTimeString("pt-BR", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {conflitoDetectado && (
                                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
                                    <CalendarX2 className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>
                                        Você já tem <strong>{conflitoDetectado.servicoNome}</strong> das{" "}
                                        {conflitoDetectado.inicio} às {conflitoDetectado.termino}. Escolha um horário
                                        a partir das <strong>{conflitoDetectado.termino}</strong>.
                                    </span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={salvando || Boolean(conflitoDetectado)}
                                className={`${CLASSE_BOTAO_PRIMARIO} w-full`}
                            >
                                {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
                                {salvando ? "Agendando..." : "Confirmar agendamento"}
                            </button>
                        </form>

                        <div className="space-y-4">
                            <div className={CLASSE_CARTAO}>
                                <h2 className="text-sm font-semibold text-slate-800">Meus pacotes</h2>
                                <p className="mb-3 text-xs text-slate-500">
                                    Use as sessões do pacote para agendar sem custo adicional.
                                </p>

                                {planosAtivos.length === 0 ? (
                                    <EstadoVazio
                                        icone={Package}
                                        titulo="Nenhum pacote ativo"
                                        descricao="A clínica pode criar pacotes de sessões para você."
                                    />
                                ) : (
                                    <ul className="space-y-2">
                                        {planosAtivos.map((plano) => (
                                            <li key={plano.id} className="rounded-xl border border-slate-200 p-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-sm font-medium text-slate-800">{plano.servicoNome}</p>
                                                    <Etiqueta tom="emerald">{plano.sessoesRestantes} restante(s)</Etiqueta>
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {plano.totalSessoes - plano.sessoesRestantes} de {plano.totalSessoes}{" "}
                                                    sessões usadas
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className={CLASSE_CARTAO}>
                                <h2 className="text-sm font-semibold text-slate-800">Dados do cadastro</h2>
                                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                                    <li className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-slate-400" />
                                        {perfil?.nome ?? user?.nome ?? "—"}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-slate-400" />
                                        {perfil?.email ?? user?.email ?? "—"}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-slate-400" />
                                        {perfil?.clienteId ? "Vinculado à clínica" : "Cadastro não vinculado"}
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {abaAtiva === "historico" && (
                <section className="space-y-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Meus agendamentos</h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Acompanhe suas sessões e cancele agendamentos futuros.
                            </p>
                        </div>
                        <button type="button" onClick={carregarDados} className={CLASSE_BOTAO_SECUNDARIO}>
                            <RefreshCw className="h-4 w-4" />
                            Atualizar
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["TODOS", "AGENDADO", "REALIZADO", "CANCELADO"].map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setFiltroHistorico(status)}
                                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                                    filtroHistorico === status
                                        ? "bg-emerald-600 text-white shadow-sm"
                                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {status === "TODOS" ? "Todos" : ESTILO_STATUS_AGENDAMENTO[status].rotulo}
                            </button>
                        ))}
                    </div>

                    <div className={CLASSE_CARTAO}>
                        {carregando ? (
                            <Carregando texto="Carregando agendamentos..." />
                        ) : historicoFiltrado.length === 0 ? (
                            <EstadoVazio
                                icone={CalendarDays}
                                titulo="Nenhum agendamento encontrado"
                                descricao="Agende sua primeira sessão na aba “Agendar sessão”."
                            />
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {historicoFiltrado.map((item) => {
                                    const estilo =
                                        ESTILO_STATUS_AGENDAMENTO[item.status] ?? ESTILO_STATUS_AGENDAMENTO.AGENDADO;
                                    return (
                                        <li
                                            key={item.id}
                                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                                    <Sparkles className="h-5 w-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {item.servicoNome}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {formatarDataHora(item.dataHora)}
                                                        {item.planoId ? ` · pacote #${item.planoId}` : ""}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Etiqueta tom={estilo.tom}>{estilo.rotulo}</Etiqueta>
                                                {item.status === "AGENDADO" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => cancelarAgendamento(item.id)}
                                                        disabled={acaoEmAndamento === `${item.id}:cancelar`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                                                    >
                                                        {acaoEmAndamento === `${item.id}:cancelar` ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            <CalendarX2 className="h-3.5 w-3.5" />
                                                        )}
                                                        Cancelar
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </section>
            )}

            {abaAtiva === "pacotes" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Meus pacotes de tratamento</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Acompanhe o saldo de sessões de cada tratamento contratado.
                        </p>
                    </div>

                    {carregando ? (
                        <Carregando texto="Carregando pacotes..." />
                    ) : planos.length === 0 ? (
                        <div className={CLASSE_CARTAO}>
                            <EstadoVazio
                                icone={Package}
                                titulo="Nenhum pacote contratado"
                                descricao="Fale com a clínica para conhecer os pacotes de tratamento disponíveis."
                            />
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {planos.map((plano) => {
                                const usadas = Number(plano.totalSessoes) - Number(plano.sessoesRestantes);
                                const percentual =
                                    Number(plano.totalSessoes) > 0
                                        ? Math.min(100, Math.max(0, (usadas / Number(plano.totalSessoes)) * 100))
                                        : 0;
                                const semSaldo = Number(plano.sessoesRestantes) <= 0;

                                return (
                                    <div key={plano.id} className={CLASSE_CARTAO}>
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-base font-semibold text-slate-800">
                                                    {plano.servicoNome}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Iniciado em {formatarData(plano.dataInicio)}
                                                </p>
                                            </div>
                                            <Etiqueta tom={semSaldo ? "red" : "emerald"}>
                                                {semSaldo ? "Concluído" : `${plano.sessoesRestantes} restante(s)`}
                                            </Etiqueta>
                                        </div>

                                        <div className="mt-4">
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className={`h-full rounded-full transition-all ${
                                                        semSaldo ? "bg-red-400" : "bg-emerald-500"
                                                    }`}
                                                    style={{ width: `${percentual}%` }}
                                                />
                                            </div>
                                            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                                                <span>
                                                    {usadas} de {plano.totalSessoes} sessão(ões) utilizada(s)
                                                </span>
                                                <span className="font-semibold text-slate-700">
                                                    {formatarMoeda(plano.valorTotal)}
                                                </span>
                                            </div>
                                        </div>

                                        {!semSaldo && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFormAgendamento((atual) => ({
                                                        ...atual,
                                                        servicoId: String(plano.servicoId),
                                                        planoId: String(plano.id),
                                                    }));
                                                    setAbaAtiva("agendar");
                                                }}
                                                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                                            >
                                                <CalendarPlus className="h-3.5 w-3.5" />
                                                Agendar com este pacote
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            )}
        </LayoutPainel>
    );
}
