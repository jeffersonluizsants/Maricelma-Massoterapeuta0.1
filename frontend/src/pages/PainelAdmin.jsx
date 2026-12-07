import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ArrowRight,
    Banknote,
    CalendarCheck2,
    CalendarDays,
    CalendarPlus,
    CalendarX2,
    ChevronRight,
    ClipboardList,
    Clock,
    LayoutDashboard,
    Loader2,
    Mail,
    Package,
    Phone,
    PlusCircle,
    RefreshCw,
    Scissors,
    Search,
    TrendingDown,
    TrendingUp,
    Users,
    Wallet,
    X,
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
    iniciais,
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
    { id: "servicos", rotulo: "Serviços", icone: Scissors },
    { id: "clientes", rotulo: "Clientes & Planos", icone: Users },
    { id: "agenda", rotulo: "Agenda", icone: CalendarDays },
    { id: "financeiro", rotulo: "Financeiro", icone: Wallet },
];

export function PainelAdmin() {
    const [abaAtiva, setAbaAtiva] = useState("visao");
    const [notificacao, setNotificacao] = useState(null);
    const [carregando, setCarregando] = useState(false);

    const [servicos, setServicos] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [agendamentos, setAgendamentos] = useState([]);
    const [despesas, setDespesas] = useState([]);
    const [dashboard, setDashboard] = useState(null);

    const [periodo, setPeriodo] = useState({ inicio: inicioDoMesAtual(), fim: fimDoMesAtual() });

    const [formServico, setFormServico] = useState({
        nome: "",
        descricao: "",
        duracaoMinutos: "60",
        valor: "",
        possuiPlano: false,
    });
    const [salvandoServico, setSalvandoServico] = useState(false);

    const [formCliente, setFormCliente] = useState({ nome: "", telefone: "", email: "" });
    const [salvandoCliente, setSalvandoCliente] = useState(false);

    const [formPlano, setFormPlano] = useState({
        clienteId: "",
        servicoId: "",
        totalSessoes: "",
        valorTotal: "",
    });
    const [salvandoPlano, setSalvandoPlano] = useState(false);
    const [clienteSelecionadoId, setClienteSelecionadoId] = useState("");
    const [planosCliente, setPlanosCliente] = useState([]);
    const [buscaClientes, setBuscaClientes] = useState("");

    const [formAgendamento, setFormAgendamento] = useState({
        clienteId: "",
        servicoId: "",
        planoId: "",
        dataHora: "",
    });
    const [mostrarFormAgendamento, setMostrarFormAgendamento] = useState(false);
    const [salvandoAgendamento, setSalvandoAgendamento] = useState(false);
    const [planosAgenda, setPlanosAgenda] = useState([]);
    const [acaoEmAndamento, setAcaoEmAndamento] = useState("");
    const [filtroAgenda, setFiltroAgenda] = useState({ status: "TODOS", busca: "" });

    const [formDespesa, setFormDespesa] = useState({
        descricao: "",
        valor: "",
        dataPagamento: hojeParaInput(),
        categoria: "INSUMOS",
    });
    const [salvandoDespesa, setSalvandoDespesa] = useState(false);

    useEffect(() => {
        if (!notificacao) return undefined;
        const temporizador = setTimeout(() => setNotificacao(null), 4500);
        return () => clearTimeout(temporizador);
    }, [notificacao]);

    const avisar = useCallback((tipo, texto) => setNotificacao({ tipo, texto }), []);

    const buscarPlanosDoCliente = useCallback(async (clienteId) => {
        const { data } = await api.get(`/planos/cliente/${clienteId}`);
        return Array.isArray(data) ? data : [];
    }, []);

    const carregarServicos = useCallback(async () => {
        try {
            const { data } = await api.get("/servicos");
            setServicos(Array.isArray(data) ? data : []);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar os serviços."));
        }
    }, [avisar]);

    const carregarClientes = useCallback(async () => {
        try {
            const { data } = await api.get("/clientes");
            setClientes(Array.isArray(data) ? data : []);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar os clientes."));
        }
    }, [avisar]);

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

        async function carregarTudo() {
            setCarregando(true);
            await Promise.all([
                carregarServicos(),
                carregarClientes(),
                carregarAgendamentos(),
                carregarDespesas(),
            ]);
            if (ativo) setCarregando(false);
        }

        carregarTudo();
        return () => {
            ativo = false;
        };
    }, [carregarServicos, carregarClientes, carregarAgendamentos, carregarDespesas]);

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

    useEffect(() => {
        let ativo = true;

        async function carregarPlanosDaAgenda() {
            if (!formAgendamento.clienteId) return;
            try {
                const lista = await buscarPlanosDoCliente(formAgendamento.clienteId);
                if (ativo) setPlanosAgenda(lista);
            } catch {
                if (ativo) setPlanosAgenda([]);
            }
        }

        carregarPlanosDaAgenda();
        return () => {
            ativo = false;
        };
    }, [formAgendamento.clienteId, buscarPlanosDoCliente]);

    async function abrirPlanosDoCliente(clienteId) {
        if (!clienteId) {
            setClienteSelecionadoId("");
            setPlanosCliente([]);
            return;
        }

        setClienteSelecionadoId(String(clienteId));
        try {
            const lista = await buscarPlanosDoCliente(clienteId);
            setPlanosCliente(lista);
        } catch (excecao) {
            setPlanosCliente([]);
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível carregar os planos deste cliente."));
        }
    }

    async function handleCriarServico(evento) {
        evento.preventDefault();
        if (!formServico.nome.trim()) {
            avisar("erro", "Informe o nome do serviço.");
            return;
        }
        if (paraNumero(formServico.duracaoMinutos) <= 0) {
            avisar("erro", "A duração deve ser maior que zero.");
            return;
        }
        if (paraNumero(formServico.valor) <= 0) {
            avisar("erro", "O valor do serviço deve ser maior que zero.");
            return;
        }

        setSalvandoServico(true);
        try {
            await api.post("/servicos", {
                nome: formServico.nome.trim(),
                descricao: formServico.descricao.trim(),
                duracaoMinutos: Math.trunc(paraNumero(formServico.duracaoMinutos)),
                valor: paraNumero(formServico.valor),
                possuiPlano: Boolean(formServico.possuiPlano),
            });
            avisar("sucesso", "Serviço cadastrado com sucesso.");
            setFormServico({ nome: "", descricao: "", duracaoMinutos: "60", valor: "", possuiPlano: false });
            carregarServicos();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível cadastrar o serviço."));
        } finally {
            setSalvandoServico(false);
        }
    }

    async function handleCriarCliente(evento) {
        evento.preventDefault();
        if (!formCliente.nome.trim() || !formCliente.telefone.trim() || !formCliente.email.trim()) {
            avisar("erro", "Preencha nome, telefone e e-mail do cliente.");
            return;
        }

        setSalvandoCliente(true);
        try {
            const { data } = await api.post("/clientes", {
                nome: formCliente.nome.trim(),
                telefone: formCliente.telefone.trim(),
                email: formCliente.email.trim(),
            });
            avisar("sucesso", "Cliente cadastrado com sucesso.");
            setFormCliente({ nome: "", telefone: "", email: "" });
            if (data?.id) setFormPlano((atual) => ({ ...atual, clienteId: String(data.id) }));
            carregarClientes();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível cadastrar o cliente."));
        } finally {
            setSalvandoCliente(false);
        }
    }

    async function handleCriarPlano(evento) {
        evento.preventDefault();
        if (!formPlano.clienteId || !formPlano.servicoId) {
            avisar("erro", "Selecione o cliente e o serviço do pacote.");
            return;
        }
        if (paraNumero(formPlano.totalSessoes) <= 0) {
            avisar("erro", "O total de sessões deve ser maior que zero.");
            return;
        }
        if (paraNumero(formPlano.valorTotal) <= 0) {
            avisar("erro", "O valor total do pacote deve ser maior que zero.");
            return;
        }

        setSalvandoPlano(true);
        try {
            await api.post("/planos", {
                clienteId: Number(formPlano.clienteId),
                servicoId: Number(formPlano.servicoId),
                totalSessoes: Math.trunc(paraNumero(formPlano.totalSessoes)),
                valorTotal: paraNumero(formPlano.valorTotal),
            });
            avisar("sucesso", "Pacote de tratamento criado com sucesso.");
            const clienteDoPlano = formPlano.clienteId;
            setFormPlano({ clienteId: clienteDoPlano, servicoId: "", totalSessoes: "", valorTotal: "" });
            await abrirPlanosDoCliente(clienteDoPlano);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível criar o pacote de tratamento."));
        } finally {
            setSalvandoPlano(false);
        }
    }

    async function handleCriarAgendamento(evento) {
        evento.preventDefault();
        if (!formAgendamento.clienteId || !formAgendamento.servicoId) {
            avisar("erro", "Selecione o cliente e o serviço do agendamento.");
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
                planoId: formAgendamento.planoId ? Number(formAgendamento.planoId) : null,
                dataHora: formAgendamento.dataHora,
            });
            avisar("sucesso", "Agendamento criado com sucesso.");
            setFormAgendamento({ clienteId: "", servicoId: "", planoId: "", dataHora: "" });
            setMostrarFormAgendamento(false);
            carregarAgendamentos();
            carregarDashboard();
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível criar o agendamento."));
        } finally {
            setSalvandoAgendamento(false);
        }
    }

    async function alterarStatusAgendamento(id, acao) {
        if (acao === "cancelar" && !window.confirm("Deseja realmente cancelar este agendamento?")) {
            return;
        }

        setAcaoEmAndamento(`${id}:${acao}`);
        try {
            const { data } = await api.put(`/agendamentos/${id}/${acao}`);
            setAgendamentos((atuais) => atuais.map((item) => (item.id === data.id ? data : item)));
            avisar("sucesso", acao === "concluir" ? "Atendimento concluído com sucesso." : "Agendamento cancelado.");
            carregarDashboard();
            if (clienteSelecionadoId) abrirPlanosDoCliente(clienteSelecionadoId);
        } catch (excecao) {
            avisar("erro", extrairMensagemErro(excecao, "Não foi possível atualizar o agendamento."));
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
            avisar("erro", "O valor da despesa deve ser maior que zero.");
            return;
        }
        if (!formDespesa.dataPagamento) {
            avisar("erro", "Informe a data de pagamento.");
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

    const servicoDoPlano = useMemo(
        () => servicos.find((servico) => String(servico.id) === String(formPlano.servicoId)),
        [servicos, formPlano.servicoId],
    );

    const valorSugeridoDoPlano = useMemo(() => {
        const sessoes = Math.trunc(paraNumero(formPlano.totalSessoes));
        if (!servicoDoPlano || sessoes <= 0) return null;
        return Number(servicoDoPlano.valor) * sessoes;
    }, [servicoDoPlano, formPlano.totalSessoes]);

    const clientesFiltrados = useMemo(() => {
        const termo = buscaClientes.trim().toLowerCase();
        const lista = [...clientes].sort((a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR"));
        if (!termo) return lista;
        return lista.filter(
            (cliente) =>
                cliente.nome?.toLowerCase().includes(termo) ||
                cliente.email?.toLowerCase().includes(termo) ||
                cliente.telefone?.toLowerCase().includes(termo),
        );
    }, [clientes, buscaClientes]);

    const clienteSelecionado = useMemo(
        () => clientes.find((cliente) => String(cliente.id) === String(clienteSelecionadoId)) ?? null,
        [clientes, clienteSelecionadoId],
    );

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

    const proximosAgendamentos = useMemo(
        () =>
            [...agendamentos]
                .filter((item) => item.status === "AGENDADO")
                .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora))
                .slice(0, 5),
        [agendamentos],
    );

    const clientesRecentes = useMemo(
        () =>
            [...clientes]
                .sort((a, b) => new Date(b.dataCadastro ?? 0) - new Date(a.dataCadastro ?? 0))
                .slice(0, 5),
        [clientes],
    );

    const despesasOrdenadas = useMemo(
        () => [...despesas].sort((a, b) => String(b.dataPagamento).localeCompare(String(a.dataPagamento))),
        [despesas],
    );

    const totalDespesasListadas = useMemo(
        () => despesas.reduce((total, item) => total + Number(item.valor ?? 0), 0),
        [despesas],
    );

    const planosDisponiveisParaAgenda = useMemo(() => {
        return planosAgenda.filter((plano) => {
            if (Number(plano.sessoesRestantes) <= 0) return false;
            if (!formAgendamento.servicoId) return true;
            return String(plano.servicoId) === String(formAgendamento.servicoId);
        });
    }, [planosAgenda, formAgendamento.servicoId]);

    const resumo = {
        faturamentoBruto: dashboard?.faturamentoBruto ?? 0,
        totalDespesas: dashboard?.totalDespesas ?? 0,
        lucroLiquido: dashboard?.lucroLiquido ?? 0,
        totalAtendimentoRealizados: dashboard?.totalAtendimentoRealizados ?? 0,
        totalAgendamentosPendentes: dashboard?.totalAgendamentosPendentes ?? 0,
    };

    function selecionarClienteDaAgenda(clienteId) {
        setFormAgendamento((atual) => ({ ...atual, clienteId, planoId: "" }));
        setPlanosAgenda([]);
    }

    function aplicarPeriodo(evento) {
        evento.preventDefault();
        if (!periodo.inicio || !periodo.fim) {
            avisar("erro", "Informe a data inicial e a data final do período.");
            return;
        }
        if (periodo.inicio > periodo.fim) {
            avisar("erro", "A data inicial não pode ser posterior à data final.");
            return;
        }
        carregarDashboard();
    }

    return (
        <LayoutPainel
            titulo="Painel administrativo"
            abas={ABAS}
            abaAtiva={abaAtiva}
            onSelecionarAba={setAbaAtiva}
        >
            <Aviso tipo={notificacao?.tipo} texto={notificacao?.texto} onFechar={() => setNotificacao(null)} />

            {abaAtiva === "visao" && (
                <section className="space-y-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Visão geral</h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Período analisado: {formatarData(periodo.inicio)} a {formatarData(periodo.fim)}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => setAbaAtiva("agenda")} className={CLASSE_BOTAO_SECUNDARIO}>
                                <CalendarDays className="h-4 w-4" />
                                Abrir agenda
                            </button>
                            <button type="button" onClick={() => setAbaAtiva("financeiro")} className={CLASSE_BOTAO_PRIMARIO}>
                                <Wallet className="h-4 w-4" />
                                Financeiro
                            </button>
                        </div>
                    </div>

                    {carregando && !dashboard ? (
                        <Carregando texto="Carregando indicadores..." />
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <CartaoResumo
                                titulo="Faturamento bruto"
                                valor={formatarMoeda(resumo.faturamentoBruto)}
                                detalhe="Atendimentos realizados no período"
                                icone={TrendingUp}
                                tom="emerald"
                            />
                            <CartaoResumo
                                titulo="Despesas"
                                valor={formatarMoeda(resumo.totalDespesas)}
                                detalhe="Lançamentos pagos no período"
                                icone={TrendingDown}
                                tom="red"
                            />
                            <CartaoResumo
                                titulo="Lucro líquido"
                                valor={formatarMoeda(resumo.lucroLiquido)}
                                detalhe="Faturamento menos despesas"
                                icone={Banknote}
                                tom="sky"
                            />
                            <CartaoResumo
                                titulo="Atendimentos"
                                valor={resumo.totalAtendimentoRealizados}
                                detalhe={`${resumo.totalAgendamentosPendentes} agendamento(s) pendente(s)`}
                                icone={CalendarCheck2}
                                tom="amber"
                            />
                        </div>
                    )}

                    <div className="grid gap-5 lg:grid-cols-2">
                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-800">Próximos atendimentos</h2>
                                <span className="text-xs text-slate-500">{proximosAgendamentos.length} em aberto</span>
                            </div>

                            {carregando && agendamentos.length === 0 ? (
                                <Carregando texto="Carregando agenda..." />
                            ) : proximosAgendamentos.length === 0 ? (
                                <EstadoVazio
                                    icone={CalendarDays}
                                    titulo="Nenhum agendamento pendente"
                                    descricao="Os próximos atendimentos confirmados aparecerão aqui."
                                />
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {proximosAgendamentos.map((item) => (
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
                                            <Etiqueta tom="amber">Agendado</Etiqueta>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <button
                                type="button"
                                onClick={() => setAbaAtiva("agenda")}
                                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                            >
                                Gerenciar agenda
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>

                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-800">Clientes recentes</h2>
                                <span className="text-xs text-slate-500">{clientes.length} cadastrado(s)</span>
                            </div>

                            {carregando && clientes.length === 0 ? (
                                <Carregando texto="Carregando clientes..." />
                            ) : clientesRecentes.length === 0 ? (
                                <EstadoVazio
                                    icone={Users}
                                    titulo="Nenhum cliente cadastrado"
                                    descricao="Cadastre o primeiro cliente na aba Clientes & Planos."
                                />
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {clientesRecentes.map((cliente) => (
                                        <li key={cliente.id} className="flex items-center gap-3 py-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                                                {iniciais(cliente.nome)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-slate-800">{cliente.nome}</p>
                                                <p className="truncate text-xs text-slate-500">{cliente.email}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAbaAtiva("clientes");
                                                    abrirPlanosDoCliente(cliente.id);
                                                }}
                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                                                aria-label={`Ver planos de ${cliente.nome}`}
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <button
                                type="button"
                                onClick={() => setAbaAtiva("clientes")}
                                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                            >
                                Gerenciar clientes
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {abaAtiva === "servicos" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Gestão de serviços</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Cadastre os atendimentos oferecidos e defina quais permitem pacote de sessões.
                        </p>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
                        <form onSubmit={handleCriarServico} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <PlusCircle className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Novo serviço</h2>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="servico-nome">Nome</label>
                                <input
                                    id="servico-nome"
                                    type="text"
                                    value={formServico.nome}
                                    onChange={(evento) => setFormServico((atual) => ({ ...atual, nome: evento.target.value }))}
                                    placeholder="Ex.: Massagem relaxante"
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="servico-descricao">Descrição</label>
                                <textarea
                                    id="servico-descricao"
                                    rows={3}
                                    value={formServico.descricao}
                                    onChange={(evento) =>
                                        setFormServico((atual) => ({ ...atual, descricao: evento.target.value }))
                                    }
                                    placeholder="Detalhes do atendimento"
                                    className={`${CLASSE_INPUT} resize-none`}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="servico-duracao">Duração (min)</label>
                                    <input
                                        id="servico-duracao"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={formServico.duracaoMinutos}
                                        onChange={(evento) =>
                                            setFormServico((atual) => ({ ...atual, duracaoMinutos: evento.target.value }))
                                        }
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="servico-valor">Valor (R$)</label>
                                    <input
                                        id="servico-valor"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={formServico.valor}
                                        onChange={(evento) =>
                                            setFormServico((atual) => ({ ...atual, valor: evento.target.value }))
                                        }
                                        placeholder="0,00"
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                            </div>

                            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                <input
                                    type="checkbox"
                                    checked={formServico.possuiPlano}
                                    onChange={(evento) =>
                                        setFormServico((atual) => ({ ...atual, possuiPlano: evento.target.checked }))
                                    }
                                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span>
                                    <span className="block text-sm font-medium text-slate-700">
                                        Permite plano de tratamento
                                    </span>
                                    <span className="block text-xs text-slate-500">
                                        Habilita a venda de pacotes com múltiplas sessões.
                                    </span>
                                </span>
                            </label>

                            <button type="submit" disabled={salvandoServico} className={`${CLASSE_BOTAO_PRIMARIO} w-full`}>
                                {salvandoServico ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                                {salvandoServico ? "Cadastrando..." : "Cadastrar serviço"}
                            </button>
                        </form>

                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-slate-800">Serviços ativos</h2>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">{servicos.length} serviço(s)</span>
                                    <button
                                        type="button"
                                        onClick={carregarServicos}
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-600"
                                        aria-label="Atualizar serviços"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {carregando && servicos.length === 0 ? (
                                <Carregando texto="Carregando serviços..." />
                            ) : servicos.length === 0 ? (
                                <EstadoVazio
                                    icone={Scissors}
                                    titulo="Nenhum serviço cadastrado"
                                    descricao="Use o formulário ao lado para criar o primeiro serviço."
                                />
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                                <th className="px-3 py-3 font-semibold">Serviço</th>
                                                <th className="px-3 py-3 font-semibold">Duração</th>
                                                <th className="px-3 py-3 font-semibold">Valor</th>
                                                <th className="px-3 py-3 font-semibold">Pacote</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {servicos.map((servico) => (
                                                <tr key={servico.id} className="transition hover:bg-slate-50/70">
                                                    <td className="px-3 py-3">
                                                        <p className="font-medium text-slate-800">{servico.nome}</p>
                                                        {servico.descricao && (
                                                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                                                                {servico.descricao}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                        {servico.duracaoMinutos} min
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-800">
                                                        {formatarMoeda(servico.valor)}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {servico.possuiPlano ? (
                                                            <Etiqueta tom="emerald">
                                                                <Package className="h-3 w-3" />
                                                                Disponível
                                                            </Etiqueta>
                                                        ) : (
                                                            <Etiqueta tom="slate">Avulso</Etiqueta>
                                                        )}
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

            {abaAtiva === "clientes" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Clientes & planos de tratamento</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Cadastre clientes, crie pacotes de sessões e acompanhe o saldo de cada tratamento.
                        </p>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-2">
                        <form onSubmit={handleCriarCliente} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Novo cliente</h2>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="cliente-nome">Nome completo</label>
                                <input
                                    id="cliente-nome"
                                    type="text"
                                    value={formCliente.nome}
                                    onChange={(evento) => setFormCliente((atual) => ({ ...atual, nome: evento.target.value }))}
                                    placeholder="Nome do cliente"
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="cliente-telefone">Telefone</label>
                                    <div className="relative">
                                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <input
                                            id="cliente-telefone"
                                            type="tel"
                                            value={formCliente.telefone}
                                            onChange={(evento) =>
                                                setFormCliente((atual) => ({ ...atual, telefone: evento.target.value }))
                                            }
                                            placeholder="(00) 00000-0000"
                                            className={`${CLASSE_INPUT} pl-9`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="cliente-email">E-mail</label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <input
                                            id="cliente-email"
                                            type="email"
                                            value={formCliente.email}
                                            onChange={(evento) =>
                                                setFormCliente((atual) => ({ ...atual, email: evento.target.value }))
                                            }
                                            placeholder="cliente@email.com"
                                            className={`${CLASSE_INPUT} pl-9`}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button type="submit" disabled={salvandoCliente} className={`${CLASSE_BOTAO_PRIMARIO} w-full`}>
                                {salvandoCliente ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                                {salvandoCliente ? "Cadastrando..." : "Cadastrar cliente"}
                            </button>
                        </form>

                        <form onSubmit={handleCriarPlano} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Novo pacote de tratamento</h2>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="plano-cliente">Cliente</label>
                                <select
                                    id="plano-cliente"
                                    value={formPlano.clienteId}
                                    onChange={(evento) =>
                                        setFormPlano((atual) => ({ ...atual, clienteId: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">Selecione o cliente</option>
                                    {clientes.map((cliente) => (
                                        <option key={cliente.id} value={cliente.id}>
                                            {cliente.nome} — {cliente.email}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className={CLASSE_LABEL} htmlFor="plano-servico">Serviço</label>
                                <select
                                    id="plano-servico"
                                    value={formPlano.servicoId}
                                    onChange={(evento) =>
                                        setFormPlano((atual) => ({ ...atual, servicoId: evento.target.value }))
                                    }
                                    className={CLASSE_INPUT}
                                >
                                    <option value="">Selecione o serviço</option>
                                    {servicos.map((servico) => (
                                        <option key={servico.id} value={servico.id}>
                                            {servico.nome} — {formatarMoeda(servico.valor)}
                                        </option>
                                    ))}
                                </select>
                                {servicos.length === 0 && (
                                    <p className="mt-1.5 text-xs text-amber-600">
                                        Cadastre um serviço antes de criar um pacote.
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="plano-sessoes">Total de sessões</label>
                                    <input
                                        id="plano-sessoes"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={formPlano.totalSessoes}
                                        onChange={(evento) =>
                                            setFormPlano((atual) => ({ ...atual, totalSessoes: evento.target.value }))
                                        }
                                        placeholder="10"
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="plano-valor">Valor total (R$)</label>
                                    <input
                                        id="plano-valor"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={formPlano.valorTotal}
                                        onChange={(evento) =>
                                            setFormPlano((atual) => ({ ...atual, valorTotal: evento.target.value }))
                                        }
                                        placeholder="0,00"
                                        className={CLASSE_INPUT}
                                    />
                                </div>
                            </div>

                            {valorSugeridoDoPlano !== null && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                                    <span>
                                        Sugestão: {formatarMoeda(valorSugeridoDoPlano)} ({formPlano.totalSessoes}x{" "}
                                        {formatarMoeda(servicoDoPlano?.valor)})
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormPlano((atual) => ({
                                                ...atual,
                                                valorTotal: valorSugeridoDoPlano.toFixed(2),
                                            }))
                                        }
                                        className="font-semibold underline-offset-2 hover:underline"
                                    >
                                        Usar valor
                                    </button>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={salvandoPlano || clientes.length === 0 || servicos.length === 0}
                                className={`${CLASSE_BOTAO_PRIMARIO} w-full`}
                            >
                                {salvandoPlano ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                                {salvandoPlano ? "Criando pacote..." : "Criar pacote"}
                            </button>
                        </form>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-2">
                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-slate-800">Clientes</h2>
                                <span className="text-xs text-slate-500">
                                    {clientesFiltrados.length} de {clientes.length}
                                </span>
                            </div>

                            <div className="relative mb-3">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={buscaClientes}
                                    onChange={(evento) => setBuscaClientes(evento.target.value)}
                                    placeholder="Buscar por nome, e-mail ou telefone"
                                    className={`${CLASSE_INPUT} pl-9`}
                                />
                            </div>

                            {carregando && clientes.length === 0 ? (
                                <Carregando texto="Carregando clientes..." />
                            ) : clientesFiltrados.length === 0 ? (
                                <EstadoVazio
                                    icone={Users}
                                    titulo={clientes.length === 0 ? "Nenhum cliente cadastrado" : "Nenhum resultado"}
                                    descricao={
                                        clientes.length === 0
                                            ? "Cadastre o primeiro cliente no formulário acima."
                                            : "Ajuste a busca para encontrar o cliente desejado."
                                    }
                                />
                            ) : (
                                <ul className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto pr-1">
                                    {clientesFiltrados.map((cliente) => {
                                        const selecionado = String(cliente.id) === String(clienteSelecionadoId);
                                        return (
                                            <li
                                                key={cliente.id}
                                                className={`flex items-center gap-3 rounded-xl px-2 py-3 transition ${
                                                    selecionado ? "bg-emerald-50" : "hover:bg-slate-50"
                                                }`}
                                            >
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                                                    {iniciais(cliente.nome)}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-slate-800">{cliente.nome}</p>
                                                    <p className="truncate text-xs text-slate-500">{cliente.email}</p>
                                                    <p className="truncate text-xs text-slate-400">
                                                        {cliente.telefone} · desde {formatarData(cliente.dataCadastro)}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => abrirPlanosDoCliente(cliente.id)}
                                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                                                >
                                                    Planos
                                                    <ChevronRight className="h-3.5 w-3.5" />
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <div className={CLASSE_CARTAO}>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-800">Planos do cliente</h2>
                                    <p className="text-xs text-slate-500">
                                        {clienteSelecionado ? clienteSelecionado.nome : "Selecione um cliente na lista ao lado"}
                                    </p>
                                </div>
                                {clienteSelecionado && (
                                    <span className="text-xs text-slate-500">{planosCliente.length} pacote(s)</span>
                                )}
                            </div>

                            {!clienteSelecionado ? (
                                <EstadoVazio
                                    icone={ClipboardList}
                                    titulo="Nenhum cliente selecionado"
                                    descricao="Clique em “Planos” para visualizar os pacotes de tratamento."
                                />
                            ) : planosCliente.length === 0 ? (
                                <EstadoVazio
                                    icone={Package}
                                    titulo="Nenhum plano cadastrado"
                                    descricao="Crie um pacote no formulário acima para este cliente."
                                />
                            ) : (
                                <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                                    {planosCliente.map((plano) => {
                                        const usadas = Number(plano.totalSessoes) - Number(plano.sessoesRestantes);
                                        const percentual =
                                            Number(plano.totalSessoes) > 0
                                                ? Math.min(100, Math.max(0, (usadas / Number(plano.totalSessoes)) * 100))
                                                : 0;
                                        const semSaldo = Number(plano.sessoesRestantes) <= 0;
                                        return (
                                            <li key={plano.id} className="rounded-xl border border-slate-200 p-4">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800">{plano.servicoNome}</p>
                                                        <p className="text-xs text-slate-500">
                                                            Início em {formatarData(plano.dataInicio)}
                                                        </p>
                                                    </div>
                                                    <Etiqueta tom={semSaldo ? "red" : "emerald"}>
                                                        {semSaldo ? "Sessões esgotadas" : `${plano.sessoesRestantes} restante(s)`}
                                                    </Etiqueta>
                                                </div>

                                                <div className="mt-3">
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className={`h-full rounded-full ${semSaldo ? "bg-red-400" : "bg-emerald-500"}`}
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
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {abaAtiva === "agenda" && (
                <section className="space-y-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">Agenda da clínica</h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Acompanhe os atendimentos, conclua sessões realizadas e cancele quando necessário.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setMostrarFormAgendamento((atual) => !atual)}
                            className={mostrarFormAgendamento ? CLASSE_BOTAO_SECUNDARIO : CLASSE_BOTAO_PRIMARIO}
                        >
                            {mostrarFormAgendamento ? <X className="h-4 w-4" /> : <CalendarPlus className="h-4 w-4" />}
                            {mostrarFormAgendamento ? "Fechar formulário" : "Novo agendamento"}
                        </button>
                    </div>

                    {mostrarFormAgendamento && (
                        <form onSubmit={handleCriarAgendamento} className={`${CLASSE_CARTAO} space-y-4`}>
                            <div className="flex items-center gap-2">
                                <CalendarPlus className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-800">Agendar atendimento</h2>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="agenda-cliente">Cliente</label>
                                    <select
                                        id="agenda-cliente"
                                        value={formAgendamento.clienteId}
                                        onChange={(evento) => selecionarClienteDaAgenda(evento.target.value)}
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
                                    <label className={CLASSE_LABEL} htmlFor="agenda-servico">Serviço</label>
                                    <select
                                        id="agenda-servico"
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
                                                {servico.nome} ({servico.duracaoMinutos} min)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="agenda-plano">Plano (opcional)</label>
                                    <select
                                        id="agenda-plano"
                                        value={formAgendamento.planoId}
                                        onChange={(evento) =>
                                            setFormAgendamento((atual) => ({ ...atual, planoId: evento.target.value }))
                                        }
                                        disabled={!formAgendamento.clienteId || planosDisponiveisParaAgenda.length === 0}
                                        className={CLASSE_INPUT}
                                    >
                                        <option value="">
                                            {!formAgendamento.clienteId
                                                ? "Selecione o cliente primeiro"
                                                : planosDisponiveisParaAgenda.length === 0
                                                  ? "Cliente sem sessões disponíveis"
                                                  : "Sem plano (atendimento avulso)"}
                                        </option>
                                        {planosDisponiveisParaAgenda.map((plano) => (
                                            <option key={plano.id} value={plano.id}>
                                                {plano.servicoNome} — {plano.sessoesRestantes} sessão(ões)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="agenda-data">Data e horário</label>
                                    <input
                                        id="agenda-data"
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

                            <p className="text-xs text-slate-500">
                                Ao concluir um atendimento vinculado a um plano, uma sessão é abatida automaticamente do
                                pacote.
                            </p>

                            <button type="submit" disabled={salvandoAgendamento} className={CLASSE_BOTAO_PRIMARIO}>
                                {salvandoAgendamento ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
                                {salvandoAgendamento ? "Agendando..." : "Confirmar agendamento"}
                            </button>
                        </form>
                    )}

                    <div className={CLASSE_CARTAO}>
                        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <h2 className="text-sm font-semibold text-slate-800">
                                {agendamentosFiltrados.length} agendamento(s)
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
                                    <span className="sm:hidden lg:inline">Atualizar</span>
                                </button>
                            </div>
                        </div>

                        {carregando && agendamentos.length === 0 ? (
                            <Carregando texto="Carregando agenda..." />
                        ) : agendamentosFiltrados.length === 0 ? (
                            <EstadoVazio
                                icone={CalendarDays}
                                titulo={
                                    agendamentos.length === 0
                                        ? "Nenhum agendamento cadastrado"
                                        : "Nenhum agendamento encontrado"
                                }
                                descricao={
                                    agendamentos.length === 0
                                        ? "Crie o primeiro agendamento usando o botão acima."
                                        : "Ajuste a busca ou o filtro de status."
                                }
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                            <th className="px-3 py-3 font-semibold">Cliente</th>
                                            <th className="px-3 py-3 font-semibold">Serviço</th>
                                            <th className="px-3 py-3 font-semibold">Data / hora</th>
                                            <th className="px-3 py-3 font-semibold">Plano</th>
                                            <th className="px-3 py-3 font-semibold">Status</th>
                                            <th className="px-3 py-3 text-right font-semibold">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {agendamentosFiltrados.map((agendamento) => {
                                            const estilo =
                                                ESTILO_STATUS_AGENDAMENTO[agendamento.status] ??
                                                ESTILO_STATUS_AGENDAMENTO.AGENDADO;
                                            const emAndamento = acaoEmAndamento.startsWith(`${agendamento.id}:`);
                                            return (
                                                <tr key={agendamento.id} className="transition hover:bg-slate-50/70">
                                                    <td className="px-3 py-3">
                                                        <p className="font-medium text-slate-800">{agendamento.clienteNome}</p>
                                                        <p className="text-xs text-slate-400">#{agendamento.clienteId}</p>
                                                    </td>
                                                    <td className="px-3 py-3 text-slate-600">{agendamento.servicoNome}</td>
                                                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                        {formatarDataHora(agendamento.dataHora)}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {agendamento.planoId ? (
                                                            <Etiqueta tom="sky">#{agendamento.planoId}</Etiqueta>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">Avulso</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <Etiqueta tom={estilo.tom}>{estilo.rotulo}</Etiqueta>
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                disabled={agendamento.status !== "AGENDADO" || emAndamento}
                                                                onClick={() => alterarStatusAgendamento(agendamento.id, "concluir")}
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                                                            >
                                                                {acaoEmAndamento === `${agendamento.id}:concluir` ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <CalendarCheck2 className="h-3.5 w-3.5" />
                                                                )}
                                                                Concluir
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={agendamento.status !== "AGENDADO" || emAndamento}
                                                                onClick={() => alterarStatusAgendamento(agendamento.id, "cancelar")}
                                                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent"
                                                            >
                                                                {acaoEmAndamento === `${agendamento.id}:cancelar` ? (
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

            {abaAtiva === "financeiro" && (
                <section className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Financeiro</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Acompanhe o resultado da clínica por período e registre as despesas pagas.
                        </p>
                    </div>

                    <form onSubmit={aplicarPeriodo} className={`${CLASSE_CARTAO} flex flex-col gap-3 lg:flex-row lg:items-end`}>
                        <div className="lg:w-48">
                            <label className={CLASSE_LABEL} htmlFor="periodo-inicio">Data inicial</label>
                            <input
                                id="periodo-inicio"
                                type="date"
                                value={periodo.inicio}
                                onChange={(evento) => setPeriodo((atual) => ({ ...atual, inicio: evento.target.value }))}
                                className={CLASSE_INPUT}
                            />
                        </div>
                        <div className="lg:w-48">
                            <label className={CLASSE_LABEL} htmlFor="periodo-fim">Data final</label>
                            <input
                                id="periodo-fim"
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
                        <button
                            type="button"
                            onClick={() => setPeriodo({ inicio: inicioDoMesAtual(), fim: fimDoMesAtual() })}
                            className={CLASSE_BOTAO_SECUNDARIO}
                        >
                            Mês atual
                        </button>
                    </form>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <CartaoResumo
                            titulo="Faturamento bruto"
                            valor={formatarMoeda(resumo.faturamentoBruto)}
                            detalhe={`${formatarData(periodo.inicio)} a ${formatarData(periodo.fim)}`}
                            icone={TrendingUp}
                            tom="emerald"
                        />
                        <CartaoResumo
                            titulo="Total de despesas"
                            valor={formatarMoeda(resumo.totalDespesas)}
                            detalhe="Despesas pagas no período"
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
                            titulo="Atendimentos realizados"
                            valor={resumo.totalAtendimentoRealizados}
                            detalhe={`${resumo.totalAgendamentosPendentes} agendamento(s) pendente(s)`}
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
                                <label className={CLASSE_LABEL} htmlFor="despesa-descricao">Descrição</label>
                                <input
                                    id="despesa-descricao"
                                    type="text"
                                    value={formDespesa.descricao}
                                    onChange={(evento) =>
                                        setFormDespesa((atual) => ({ ...atual, descricao: evento.target.value }))
                                    }
                                    placeholder="Ex.: Óleos essenciais"
                                    className={CLASSE_INPUT}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className={CLASSE_LABEL} htmlFor="despesa-valor">Valor (R$)</label>
                                    <input
                                        id="despesa-valor"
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
                                    <label className={CLASSE_LABEL} htmlFor="despesa-data">Pagamento</label>
                                    <input
                                        id="despesa-data"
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
                                <label className={CLASSE_LABEL} htmlFor="despesa-categoria">Categoria</label>
                                <select
                                    id="despesa-categoria"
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
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-slate-800">Despesas registradas</h2>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">
                                        Total:{" "}
                                        <strong className="text-slate-700">{formatarMoeda(totalDespesasListadas)}</strong>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={carregarDespesas}
                                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-emerald-600"
                                        aria-label="Atualizar despesas"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </button>
                                </div>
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
                                                    <td className="px-3 py-3 font-medium text-slate-800">{despesa.descricao}</td>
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
