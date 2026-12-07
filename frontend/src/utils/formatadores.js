const formatoMoeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

export function formatarMoeda(valor) {
    const numero = Number(valor);
    return formatoMoeda.format(Number.isFinite(numero) ? numero : 0);
}

export function formatarDataHora(valor) {
    if (!valor) return "—";
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return "—";
    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatarData(valor) {
    if (!valor) return "—";
    const partes = String(valor).slice(0, 10).split("-");
    if (partes.length !== 3) return "—";
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function formatarHora(valor) {
    if (!valor) return "—";
    return String(valor).slice(0, 5);
}

export function formatarDiaSemana(dia) {
    const rotulos = {
        MONDAY: "Segunda-feira",
        TUESDAY: "Terça-feira",
        WEDNESDAY: "Quarta-feira",
        THURSDAY: "Quinta-feira",
        FRIDAY: "Sexta-feira",
        SATURDAY: "Sábado",
        SUNDAY: "Domingo",
    };
    return rotulos[dia] ?? dia;
}

export const DIAS_SEMANA = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
];

export function dataParaInput(data) {
    const valor = data instanceof Date ? data : new Date();
    const pad = (numero) => String(numero).padStart(2, "0");
    return `${valor.getFullYear()}-${pad(valor.getMonth() + 1)}-${pad(valor.getDate())}`;
}

export function hojeParaInput() {
    return dataParaInput(new Date());
}

export function agoraParaInput() {
    const agora = new Date();
    const pad = (numero) => String(numero).padStart(2, "0");
    return `${dataParaInput(agora)}T${pad(agora.getHours())}:${pad(agora.getMinutes())}`;
}

export function inicioDoMesAtual() {
    const agora = new Date();
    const pad = (numero) => String(numero).padStart(2, "0");
    return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-01`;
}

export function fimDoMesAtual() {
    const agora = new Date();
    const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0);
    return dataParaInput(ultimoDia);
}

export function paraNumero(valor) {
    const numero = Number(String(valor ?? "").replace(",", "."));
    return Number.isFinite(numero) ? numero : 0;
}

export function iniciais(nome) {
    if (!nome) return "MA";
    return nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((parte) => parte.charAt(0).toUpperCase())
        .join("");
}

export function extrairMensagemErro(erro, padrao) {
    const dados = erro?.response?.data;

    if (Array.isArray(dados)) {
        const mensagens = dados.map((item) => item?.mensagem).filter(Boolean);
        if (mensagens.length > 0) return mensagens.join(" ");
    }

    if (dados && typeof dados === "object" && typeof dados.mensagem === "string") {
        return dados.mensagem;
    }

    if (typeof dados === "string" && dados.trim()) return dados;

    if (erro?.response?.status === 403) {
        return "Você não tem permissão para executar esta ação.";
    }

    if (erro?.code === "ERR_NETWORK") {
        return "Não foi possível conectar à API. Verifique se o servidor está rodando.";
    }

    return padrao;
}

export const ESTILO_STATUS_AGENDAMENTO = {
    AGENDADO: { rotulo: "Agendado", tom: "amber" },
    REALIZADO: { rotulo: "Realizado", tom: "emerald" },
    CANCELADO: { rotulo: "Cancelado", tom: "red" },
};

export const ROTULO_CATEGORIA_DESPESA = {
    INSUMOS: "Insumos",
    FIXA: "Despesa fixa",
    MARKETING: "Marketing",
    MANUTENCAO: "Manutenção",
    OUTROS: "Outros",
};

export const CATEGORIAS_DESPESA = ["INSUMOS", "FIXA", "MARKETING", "MANUTENCAO", "OUTROS"];
