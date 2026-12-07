import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Banknote,
    CalendarCheck2,
    CalendarClock,
    CalendarDays,
    CalendarPlus,
    CalendarX2,
    Clock,
    LayoutDashboard,
    Loader2,
    Lock,
    PlusCircle,
    RefreshCw,
    Search,
    ShieldOff,
    TrendingDown,
    TrendingUp,
    Users,
    Wallet,
} from "lucide-react";
import api from "../services/api";
import { LayoutPainel } from "../components/layout/LayoutPainel";
import { CartaoResumo } from "../components/ui/CartaoResumo";
import { Etiqueta } from "../components/ui/Etiqueta";
import { Aviso } from "../components/ui/Aviso";
import { Carregando, EstadoVazio } from "../components/ui/Estados";
import {
    CATEGORIAS_DESPESA,
    ESTILO_STATUS_AGENDAMENTO,
    ROTULO_CATEGORIA_DESPESA,
    agoraParaInput,
    extrairMensagemErro,
    fimDoMesAtual,
    formatarData,
    formatarDataHora,
    formatarMoeda,
    hojeParaInput,
    inicioDoMesAtual,
    paraNumero,
} from "../utils/formatadores";
import {
    CLASSE_BOTAO_PRIMARIO,
    CLASSE_BOTAO_SECUNDARIO,
    CLASSE_CARTAO,
    CLASSE_INPUT,
    CLASSE_LABEL,
} from "../components/ui/estilos";

const ABAS = [
    { id: "visao", rotulo: "Visão geral", icone: LayoutDashboard },
    { id: "agenda", rotulo: "Agenda", icone: CalendarDays },
    { id: "bloqueios", rotulo: "Bloqueios", icone: Lock },
    { id: "financeiro", rotulo: "Financeiro", icone: Wallet },
];

export function PainelProfissional() {
    const [abaAtiva, setAbaAtiva] = useState("visao");
    const [notificacao, setNotificacao] = useState(null);
    const [carregando, setCarregando] = useState(true);

    const [servicos, setServicos] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [agendamentos, setAgendamentos] = useState([]);
    const [despesas, setDespesas] = useState([]);
    const [bloqueios, setBloqueios] = useState([]);
    const [dashboard, setDashboard] = useState(null);

    const [periodo, setPeriodo] = useState({ inicio: inicioDoMesAtual(), fim: fimDoMesAtual() });

    const [formAgendamento, setFormAgendamento] = useState({
        clienteId: "",
        servicoId: "",
        dataHora: "",
    });
    const [salvandoAgendamento, setSalvandoAgendamento] = useState(false);
    const [acaoEmAndamento, setAcaoEmAndamento] = useState("");
    const [filtroAgenda, setFiltroAgenda] = useState({ status: "AGENDADO", busca: "" });

    const [formBloqueio, setFormBloqueio] = useState({
        motivo: "",
        dataHoraInicio: "",
        dataHoraFim: "",
    });
    const [salvandoBloqueio, setSalvandoBloqueio] = useState(false);

    const [formDespesa, setFormDespesa] = useState({
        descricao: "",
        valor: "",
        dataPagamento: hojeParaInput(),
        categoria: "INSUMOS",
    });
    const [salvandoDespesa, setSalvandoDespesa] = useState(false);

    const avisar = useCallback((tipo, texto) => setNotificacao({ tipo, texto }), []);

    useEffect(() => {
        if (!notificacao) return undefined;
        const temporizador = setTimeout(() => setNotificacao(null), 4500);
        return () => clearTimeout(temporizador);
    }, [notificacao]);

    const carregarAgendamentos = useCallback(async () => {
        try {
            const { data } = await api.get("/agendamentos");
            setAgendamentos(Array.isArray(data) ? data : []);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar a agenda."));
        }
    }, [avisar]);

    const carregarDespesas = useCallback(async () => {
        try {
            const { data } = await api.get("/financeiro/despesas");
            setDespesas(Array.isArray(data) ? data : []);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar as despesas."));
        }
    }, [avisar]);

    const carregarBloqueios = useCallback(async () => {
        try {
            const { data } = await api.get("/bloqueios");
            setBloqueios(Array.isArray(data) ? data : []);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar os bloqueios."));
        }
    }, [avisar]);

    const carregarDashboard = useCallback(async () => {
        try {
            const { data } = await api.get("/financeiro/dashboard", {
                params: { inicio: periodo.inicio, fim: periodo.fim },
            });
            setDashboard(data ?? null);
        } catch (excecao) {
            setDashboard(null);
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar o resumo financeiro."));
        }
    }, [periodo.inicio, periodo.fim, avisar]);

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            setCarregando(true);
            try {
                const [servicosResposta, clientesResposta] = await Promise.all([
                    api.get("/servicos"),
                    api.get("/clientes"),
                ]);
                if (!ativo) return;
                setServicos(Array.isArray(servicosResposta.data) ? servicosResposta.data : []);
                setClientes(Array.isArray(clientesResposta.data) ? clientesResposta.data : []);
                await Promise.all([carregarAgendamentos(), carregarDespesas(), carregarBloqueios()]);
            } catch (excecao) {
                if (ativo) avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar os dados."));
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        carregar();
        return () => {
            ativo = false;
        };
    }, [carregarAgendamentos, carregarDespesas, carregarBloqueios, avisar]);

    useEffect(() => {
        let ativo = true;

        async function carregarResumo() {
            await carregarDashboard();
            if (!ativo) return;
        }

        carregarResumo();
        return () => {
            ativo = false;
        };
    }, [carregarDashboard]);

    async function handleCriarAgendamento(evento) {
        evento.preventDefault();
        if (!formAgendamento.clienteId || !formAgendamento.servicoId) {
            avisar("erro", "Selecione o cliente e o serviço.");
            return;
        }
        if (!formAgendamento.dataHora) {
            avisar("erro", "Informe a data e o horário do atendimento.");
            return;
        }
        if (new Date(formAgendamento.dataHora).getTime() <= Date.now()) {
            avisar("erro", "O agendamento precisa ser para uma data futura.");
            return;
        }

        setSalvandoAgendamento(true);
        try {
            await api.post("/agendamentos", {
                clienteId: Number(formAgendamento.clienteId),
                servicoId: Number(formAgendamento.servicoId),
                planoId: null,
                dataHora: formAgendamento.dataHora,
            });
            avisar("sucesso", "Agendamento criado com sucesso.");
            setFormAgendamento({ clienteId: "", servicoId: "", dataHora: "" });
            carregarAgendamentos();
            carregarDashboard();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível criar o agendamento."));
        } finally {
            setSalvandoAgendamento(false);
        }
    }

    async function alterarStatusAgendamento(id, acao) {
        if (acao === "cancelar" && !window.confirm("Deseja realmente cancelar este atendimento?")) return;

        setAcaoEmAndamento(`${id}:${acao}`);
        try {
            const { data } = await api.put(`/agendamentos/${id}/${acao}`);
            setAgendamentos((atuais) => atuais.map((item) => (item.id === data.id ? data : item)));
            avisar("sucesso", acao === "concluir" ? "Atendimento concluído." : "Atendimento cancelado.");
            carregarDashboard();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível atualizar o atendimento."));
        } finally {
            setAcaoEmAndamento("");
        }
    }

    async function handleCriarBloqueio(evento) {
        evento.preventDefault();
        if (!formBloqueio.motivo.trim()) {
            avisar("erro", "Informe o motivo do bloqueio.");
            return;
        }
        if (!formBloqueio.dataHoraInicio || !formBloqueio.dataHoraFim) {
            avisar("erro", "Informe o início e o fim do bloqueio.");
            return;
        }
        if (formBloqueio.dataHoraFim <= formBloqueio.dataHoraInicio) {
            avisar("erro", "O fim do bloqueio deve ser posterior ao início.");
            return;
        }

        setSalvandoBloqueio(true);
        try {
            await api.post("/bloqueios", {
                motivo: formBloqueio.motivo.trim(),
                dataHoraInicio: formBloqueio.dataHoraInicio,
                dataHoraFIm: formBloqueio.dataHoraFim,
            });
            avisar("sucesso", "Bloqueio registrado na agenda.");
            setFormBloqueio({ motivo: "", dataHoraInicio: "", dataHoraFim: "" });
            carregarBloqueios();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível registrar o bloqueio."));
        } finally {
            setSalvandoBloqueio(false);
        }
    }

    async function removerBloqueio(id) {
        if (!window.confirm("Remover este bloqueio da agenda?")) return;

        setAcaoEmAndamento(`bloqueio:${id}`);
        try {
            await api.delete(`/bloqueios/${id}`);
            setBloqueios((atuais) => atuais.filter((item) => item.id !== id));
            avisar("sucesso", "Bloqueio removido.");
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível remover o bloqueio."));
        } finally {
            setAcaoEmAndamento("");
        }
    }

    async function handleCriarDespesa(evento) {
        evento.preventDefault();
        if (!formDespesa.descricao.trim()) {
            avisar("erro", "Informe a descrição da despesa.");
            return;
        }
        if (paraNumero(formDespesa.valor) <= 0) {
            avisar("erro", "O valor deve ser maior que zero.");
            return;
        }

        setSalvandoDespesa(true);
        try {
            await api.post("/financeiro/despesas", {
                descricao: formDespesa.descricao.trim(),
                valor: paraNumero(formDespesa.valor),
                dataPagamento: formDespesa.dataPagamento,
                categoria: formDespesa.categoria,
            });
            avisar("sucesso", "Despesa lançada com sucesso.");
            setFormDespesa({
                descricao: "",
                valor: "",
                dataPagamento: hojeParaInput(),
                categoria: formDespesa.categoria,
            });
            carregarDespesas();
            carregarDashboard();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível lançar a despesa."));
        } finally {
            setSalvandoDespesa(false);
        }
    }

    const agendamentosFiltrados = useMemo(() => {
        const termo = filtroAgenda.busca.trim().toLowerCase();
        return [...agendamentos]
            .filter((item) => filtroAgenda.status === "TODOS" || item.status === filtroAgenda.status)
            .filter(
                (item) =>
                    !termo ||
                    item.clienteNome?.toLowerCase().includes(termo) ||
                    item.servicoNome?.toLowerCase().includes(termo),
            )
            .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));
    }, [agendamentos, filtroAgenda]);

    const hoje = new Date();
    const ehHoje = (valor) => {
        const data = new Date(valor);
        return (
            data.getFullYear() === hoje.getFullYear() &&
            data.getMonth() === hoje.getMonth() &&
            data.getDate() === hoje.getDate()
        );
    };

    const atendimentosHoje = useMemo(
        () => agendamentos.filter((item) => item.status === "AGENDADO" && ehHoje(item.dataHora)),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [agendamentos],
    );

    const proximos = useMemo(
        () =>
            agendamentos
                .filter((item) => item.status === "AGENDADO")
                .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora)),
        [agendamentos],
    );

    const bloqueiosOrdenados = useMemo(
        () => [...bloqueios].sort((a, b) => new Date(a.dataHoraInicio) - new Date(b.dataHoraInicio)),
        [bloqueios],
    );

    const despesasOrdenadas = useMemo(
        () => [...despesas].sort((a, b) => String(b.dataPagamento).localeCompare(String(a.dataPagamento))),
        [despesas],
    );

    const resumo = {
        faturamentoBruto: dashboard?.faturamentoBruto ?? 0,
        totalDespesas: dashboard?.totalDespesas ?? 0,
        lucroLiquido: dashboard?.lucroLiquido ?? 0,
        totalAtendimentoRealizados: dashboard?.totalAtendimentoRealizados ?? 0,
        totalAgendamentosPendentes: dashboard?.totalAgendamentosPendentes ?? 0,
    };

    function aplicarPeriodo(evento) {
        evento.preventDefault();
        if (periodo.inicio > periodo.fim) {
            avisar("erro", "A data inicial não pode ser posterior à data final.");
            return;
        }
        carregarDashboard();
    }

    return (
        <LayoutPainel
            titulo="Área do profissional"
            subtitulo="Rotina de atendimentos"
            abas={ABAS}
            abaAtiva={abaAtiva}
            onSelecionarAba={setAbaAtiva}
        >
            <Aviso tipo={notificacao?.tipo} texto={notificacao?.texto} onFechar={() => setNotificacao(null)} />

            {abaAtiva === "visao" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Visão geral do dia</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {hoje.toLocaleDateString("pt-BR", {
                                weekday: "long",
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                            })}
                        </p>
                    </div>

                    {carregando && agendamentos.length === 0 ? (
                        <Carregando texto="Carregando sua rotina..." />
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <CartaoResumo
                                    titulo="Atendimentos hoje"
                                    valor={atendimentosHoje.length}
                                    detalhe="Sessões confirmadas para hoje"
                                    icone={CalendarClock}
                                    tom="emerald"
                                />
                                <CartaoResumo
                                    titulo="Pendentes"
                                    valor={resumo.totalAgendamentosPendentes}
                                    detalhe="Aguardando atendimento no período"
                                    icone={CalendarDays}
                                    tom="amber"
                                />
                                <CartaoResumo
                                    titulo="Realizados"
                                    valor={resumo.totalAtendimentoRealizados}
                                    detalhe="Concluídos no período"
                                    icone={CalendarCheck2}
                                    tom="sky"
                                />
                                <CartaoResumo
                                    titulo="Faturamento"
                                    valor={formatarMoeda(resumo.faturamentoBruto)}
                                    detalhe={`${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`}
                                    icone={TrendingUp}
                                    tom="emerald"
                                />
                            </div>

                            <div className="grid gap-5 lg:grid-cols-2">
                                <div className={CLASSE_CARTAO}>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-800">Próximos atendimentos</h2>
                                        <span className="text-xs text-slate-500">{proximos.length} pendente(s)</span>
                                    </div>

                                    {proximos.length === 0 ? (
                                        <EstadoVazio
                                            icone={CalendarDays}
                                            titulo="Nenhum atendimento pendente"
                                            descricao="Sua agenda está livre no momento."
                                        />
                                    ) : (
                                        <ul className="divide-y divide-slate-100">
                                            {proximos.slice(0, 5).map((item) => (
                                                <li key={item.id} className="flex items-center gap-3 py-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                                        <Clock className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-medium text-slate-800">
                                                            {item.clienteNome}
                                                        </p>
                                                        <p className="truncate text-xs text-slate-500">
                                                            {item.servicoNome} · {formatarDataHora(item.dataHora)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => alterarStatusAgendamento(item.id, "concluir")}
                                                        disabled={acaoEmAndamento === `${item.id}:concluir`}
                                                        className="shrink-0 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-60"
                                                    >
                                                        Concluir
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setAbaAtiva("agenda")}
                                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                                    >
                                        Ver agenda completa
                                    </button>
                                </div>

                                <div className={CLASSE_CARTAO}>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-sm font-semibold text-slate-800">Base de clientes</h2>
                                        <span className="text-xs text-slate-500">{clientes.length} cadastrado(s)</span>
                                    </div>

                                    {clientes.length === 0 ? (
                                        <EstadoVazio icone={Users} titulo="Nenhum cliente cadastrado" />
                                    ) : (
                                        <ul className="max-h-[320px] divide-y divide-slate-100 overflow-y-auto pr-1">
                                            {clientes.slice(0, 6).map((cliente) => (
                                                <li key={cliente.id} className="py-3">
                                                    <p className="text-sm font-medium text-slate-800">{cliente.nome}</p>
                                                    <p className="text-xs text-slate-500">
                                                        {cliente.telefone} · {cliente.email}
                                                    </p>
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

            {abaAtiva === "agenda" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Agenda de atendimentos</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Conclua sessões realizadas, cancele imprevistos e registre atendimentos manuais.
                        </p>
                    </div>

                    <form onSubmit={handleCriarAgendamento} className={`${CLASSE_CARTAO} space-y-4`}>
                        <div className="flex items-center gap-2">
                            <CalendarPlus className="h-4 w-4 text-emerald-600" />
                            <h2 className="text-sm font-semibold text-slate-800">Agendar atendimento</h2>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div>
                                <label className={CLASSE_LABEL} htmlFor="prof-cliente">Cliente</label>
                                <select
                                    id="prof-cliente"
                                    value={formAgendamento.clienteId}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({ ...atual, clienteId: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">Selecione o cliente</option>
                                    {clientes.map((cliente) => (
                                        <option key={cliente.id} value={cliente.id}>
                                            {cliente.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="prof-servico">Serviço</label>
                                <select
                                    id="prof-servico"
                                    value={formAgendamento.servicoId}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({ ...atual, servicoId: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">Selecione o serviço</option>
                                    {servicos.map((servico) => (
                                        <option key={servico.id} value={servico.id}>
                                            {servico.nome} ({servico.duracaoMinutos} min)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="prof-data">Data e horário</label>
                                <input
                                    id="prof-data"
                                    type="datetime-local"
                                    min={agoraParaInput()}
                                    value={formAgendamento.dataHora}
                                    onChange={(evento) =>
                                        setFormAgendamento((atual) => ({ ...atual, dataHora: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={salvandoAgendamento} className={CLASSE_BOTAO_PRIMARIO}>
                            {salvandoAgendamento ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
                            {salvandoAgendamento ? "Agendando..." : "Confirmar agendamento"}
                        </button>
                    </form>

                    <div className={CLASSE_CARTAO}>
                        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <h2 className="text-sm font-semibold text-slate-800">
                                {agendamentosFiltrados.length} atendimento(s)
                            </h2>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="search"
                                        value={filtroAgenda.busca}
                                        onChange={(evento) =>
                                            setFiltroAgenda((atual) => ({ ...atual, busca: evento.target.value }))
                                        }
                                        placeholder="Buscar cliente ou serviço"
                                        className={`${CLASSE_INPUT} pl-9 sm:w-64`}
                                    />
                                </div>

                                <select
                                    value={filtroAgenda.status}
                                    onChange={(evento) =>
                                        setFiltroAgenda((atual) => ({ ...atual, status: evento.target.value }))
                                    }
                                    className={`${CLASSE_INPUT} sm:w-44`}
                                >
                                    <option value="TODOS">Todos os status</option>
                                    <option value="AGENDADO">Agendados</option>
                                    <option value="REALIZADO">Realizados</option>
                                    <option value="CANCELADO">Cancelados</option>
                                </select>

                                <button
                                    type="button"
                                    onClick={carregarAgendamentos}
                                    className={CLASSE_BOTAO_SECUNDARIO}
                                    aria-label="Atualizar agenda"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {carregando && agendamentos.length === 0 ? (
                            <Carregando texto="Carregando agenda..." />
                        ) : agendamentosFiltrados.length === 0 ? (
                            <EstadoVazio
                                icone={CalendarDays}
                                titulo="Nenhum atendimento encontrado"
                                descricao="Ajuste os filtros ou registre um novo atendimento."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                            <th className="px-3 py-3 font-semibold">Cliente</th>
                                            <th className="px-3 py-3 font-semibold">Serviço</th>
                                            <th className="px-3 py-3 font-semibold">Data / hora</th>
                                            <th className="px-3 py-3 font-semibold">Status</th>
                                            <th className="px-3 py-3 text-right font-semibold">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {agendamentosFiltrados.map((item) => {
                                            const estilo =
                                                ESTILO_STATUS_AGENDAMENTO[item.status] ??
                                                ESTILO_STATUS_AGENDAMENTO.AGENDADO;
                                            const emAndamento = acaoEmAndamento.startsWith(`${item.id}:`);
                                            return (
                                                <tr key={item.id} className="transition hover:bg-slate-50/70">
                                                    <td className="px-3 py-3 font-medium text-slate-800">
                                                        {item.clienteNome}
                                                    </td>
                                                    <td className="px-3 py-3 text-slate-600">{item.servicoNome}</td>
                                                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                        {formatarDataHora(item.dataHora)}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <Etiqueta tom={estilo.tom}>{estilo.rotulo}</Etiqueta>
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                disabled={item.status !== "AGENDADO" || emAndamento}
                                                                onClick={() => alterarStatusAgendamento(item.id, "concluir")}
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                                                            >
                                                                {acaoEmAndamento === `${item.id}:concluir` ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <CalendarCheck2 className="h-3.5 w-3.5" />
                                                                )}
                                                                Concluir
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={item.status !== "AGENDADO" || emAndamento}
                                                                onClick={() => alterarStatusAgendamento(item.id, "cancelar")}
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                                                            >
                                                                {acaoEmAndamento === `${item.id}:cancelar` ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <CalendarX2 className="h-3.5 w-3.5" />
                                                                )}
                                                                Cancelar
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {abaAtiva === "bloqueios" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Bloqueios de agenda</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Bloqueie horários de compromissos pessoais, almoço ou folgas. Agendamentos nesses períodos
                            são recusados automaticamente.
                        </p>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                        <form onSubmit={handleCriarBloqueio} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <Lock className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Novo bloqueio</h2>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="bloqueio-motivo">Motivo</label>
                                <input
                                    id="bloqueio-motivo"
                                    type="text"
                                    value={formBloqueio.motivo}
                                    onChange={(evento) =>
                                        setFormBloqueio((atual) => ({ ...atual, motivo: evento.target.value }))
                                    }
                                    placeholder="Ex.: Almoço, congresso, folga"
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="bloqueio-inicio">Início</label>
                                <input
                                    id="bloqueio-inicio"
                                    type="datetime-local"
                                    value={formBloqueio.dataHoraInicio}
                                    onChange={(evento) =>
                                        setFormBloqueio((atual) => ({ ...atual, dataHoraInicio: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="bloqueio-fim">Fim</label>
                                <input
                                    id="bloqueio-fim"
                                    type="datetime-local"
                                    value={formBloqueio.dataHoraFim}
                                    onChange={(evento) =>
                                        setFormBloqueio((atual) => ({ ...atual, dataHoraFim: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <button type="submit" disabled={salvandoBloqueio} className={`${CLASSE_BOTAO_PRIMARIO} w-full`}>
                                {salvandoBloqueio ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                                {salvandoBloqueio ? "Registrando..." : "Bloquear período"}
                            </button>
                        </form>

                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-slate-800">Bloqueios ativos</h2>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">{bloqueios.length} registro(s)</span>
                                    <button
                                        type="button"
                                        onClick={carregarBloqueios}
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-600"
                                        aria-label="Atualizar bloqueios"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {carregando && bloqueios.length === 0 ? (
                                <Carregando texto="Carregando bloqueios..." />
                            ) : bloqueiosOrdenados.length === 0 ? (
                                <EstadoVazio
                                    icone={ShieldOff}
                                    titulo="Nenhum bloqueio registrado"
                                    descricao="Todos os horários de funcionamento estão disponíveis."
                                />
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {bloqueiosOrdenados.map((bloqueio) => {
                                        const ativo = new Date(bloqueio.dataHoraFim) >= new Date();
                                        return (
                                            <li
                                                key={bloqueio.id}
                                                className="flex flex-wrap items-center justify-between gap-3 py-3"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                                        <Lock className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-slate-800">
                                                            {bloqueio.motivo}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {formatarDataHora(bloqueio.dataHoraInicio)} até{" "}
                                                            {formatarDataHora(bloqueio.dataHoraFim)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Etiqueta tom={ativo ? "amber" : "slate"}>
                                                        {ativo ? "Ativo" : "Encerrado"}
                                                    </Etiqueta>
                                                    <button
                                                        type="button"
                                                        onClick={() => removerBloqueio(bloqueio.id)}
                                                        disabled={acaoEmAndamento === `bloqueio:${bloqueio.id}`}
                                                        className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                                                    >
                                                        {acaoEmAndamento === `bloqueio:${bloqueio.id}` ? (
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        ) : (
                                                            "Remover"
                                                        )}
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {abaAtiva === "financeiro" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Financeiro</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Acompanhe o resultado por período e registre as despesas da clínica.
                        </p>
                    </div>

                    <form onSubmit={aplicarPeriodo} className={`${CLASSE_CARTAO} flex flex-col gap-3 lg:flex-row lg:items-end`}>
                        <div className="lg:w-48">
                            <label className={CLASSE_LABEL} htmlFor="prof-periodo-inicio">Data inicial</label>
                            <input
                                id="prof-periodo-inicio"
                                type="date"
                                value={periodo.inicio}
                                onChange={(evento) => setPeriodo((atual) => ({ ...atual, inicio: evento.target.value }))}
                                className={CLASSE_INPUT}
                            />
                        </div>
                        <div className="lg:w-48">
                            <label className={CLASSE_LABEL} htmlFor="prof-periodo-fim">Data final</label>
                            <input
                                id="prof-periodo-fim"
                                type="date"
                                value={periodo.fim}
                                onChange={(evento) => setPeriodo((atual) => ({ ...atual, fim: evento.target.value }))}
                                className={CLASSE_INPUT}
                            />
                        </div>
                        <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>
                            <RefreshCw className="h-4 w-4" />
                            Aplicar período
                        </button>
                    </form>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <CartaoResumo
                            titulo="Faturamento bruto"
                            valor={formatarMoeda(resumo.faturamentoBruto)}
                            detalhe="Atendimentos realizados"
                            icone={TrendingUp}
                            tom="emerald"
                        />
                        <CartaoResumo
                            titulo="Despesas"
                            valor={formatarMoeda(resumo.totalDespesas)}
                            detalhe="Pagas no período"
                            icone={TrendingDown}
                            tom="red"
                        />
                        <CartaoResumo
                            titulo="Lucro líquido"
                            valor={formatarMoeda(resumo.lucroLiquido)}
                            detalhe="Resultado do período"
                            icone={Banknote}
                            tom="sky"
                        />
                        <CartaoResumo
                            titulo="Atendimentos"
                            valor={resumo.totalAtendimentoRealizados}
                            detalhe={`${resumo.totalAgendamentosPendentes} pendente(s)`}
                            icone={CalendarCheck2}
                            tom="amber"
                        />
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
                        <form onSubmit={handleCriarDespesa} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <Banknote className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Lançar despesa</h2>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="prof-despesa-descricao">Descrição</label>
                                <input
                                    id="prof-despesa-descricao"
                                    type="text"
                                    value={formDespesa.descricao}
                                    onChange={(evento) =>
                                        setFormDespesa((atual) => ({ ...atual, descricao: evento.target.value }))
                                    }
                                    placeholder="Ex.: Materiais de consumo"
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="prof-despesa-valor">Valor (R$)</label>
                                    <input
                                        id="prof-despesa-valor"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={formDespesa.valor}
                                        onChange={(evento) =>
                                            setFormDespesa((atual) => ({ ...atual, valor: evento.target.value }))
                                        }
                                        placeholder="0,00"
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="prof-despesa-data">Pagamento</label>
                                    <input
                                        id="prof-despesa-data"
                                        type="date"
                                        value={formDespesa.dataPagamento}
                                        onChange={(evento) =>
                                            setFormDespesa((atual) => ({ ...atual, dataPagamento: evento.target.value }))
                                        }
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="prof-despesa-categoria">Categoria</label>
                                <select
                                    id="prof-despesa-categoria"
                                    value={formDespesa.categoria}
                                    onChange={(evento) =>
                                        setFormDespesa((atual) => ({ ...atual, categoria: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    {CATEGORIAS_DESPESA.map((categoria) => (
                                        <option key={categoria} value={categoria}>
                                            {ROTULO_CATEGORIA_DESPESA[categoria]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button type="submit" disabled={salvandoDespesa} className={`${CLASSE_BOTAO_PRIMARIO} w-full`}>
                                {salvandoDespesa ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                                {salvandoDespesa ? "Lançando..." : "Lançar despesa"}
                            </button>
                        </form>

                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-800">Despesas registradas</h2>
                                <button
                                    type="button"
                                    onClick={carregarDespesas}
                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-600"
                                    aria-label="Atualizar despesas"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                </button>
                            </div>

                            {carregando && despesas.length === 0 ? (
                                <Carregando texto="Carregando despesas..." />
                            ) : despesasOrdenadas.length === 0 ? (
                                <EstadoVazio
                                    icone={Wallet}
                                    titulo="Nenhuma despesa registrada"
                                    descricao="Lance a primeira despesa no formulário ao lado."
                                />
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                                <th className="px-3 py-3 font-semibold">Descrição</th>
                                                <th className="px-3 py-3 font-semibold">Categoria</th>
                                                <th className="px-3 py-3 font-semibold">Pagamento</th>
                                                <th className="px-3 py-3 text-right font-semibold">Valor</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {despesasOrdenadas.map((despesa) => (
                                                <tr key={despesa.id} className="transition hover:bg-slate-50/70">
                                                    <td className="px-3 py-3 font-medium text-slate-800">
                                                        {despesa.descricao}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <Etiqueta tom="slate">
                                                            {ROTULO_CATEGORIA_DESPESA[despesa.categoria] ?? despesa.categoria}
                                                        </Etiqueta>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                        {formatarData(despesa.dataPagamento)}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-red-600">
                                                        - {formatarMoeda(despesa.valor)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}
        </LayoutPainel>
    );
}
