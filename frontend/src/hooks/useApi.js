import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { extrairMensagemErro } from "../utils/formatadores";

export function useNotificacao(tempo = 4500) {
    const [notificacao, setNotificacao] = useState(null);

    useEffect(() => {
        if (!notificacao) return undefined;
        const temporizador = setTimeout(() => setNotificacao(null), tempo);
        return () => clearTimeout(temporizador);
    }, [notificacao, tempo]);

    const avisarSucesso = useCallback((texto) => setNotificacao({ tipo: "sucesso", texto }), []);
    const avisarErro = useCallback((texto) => setNotificacao({ tipo: "erro", texto }), []);
    const limpar = useCallback(() => setNotificacao(null), []);

    return { notificacao, setNotificacao, avisarSucesso, avisarErro, limpar };
}

export function useRecurso(caminho, mensagemErro = "Não foi possível carregar os dados.") {
    const [dados, setDados] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const recarregar = useCallback(async () => {
        setCarregando(true);
        setErro("");
        try {
            const { data } = await api.get(caminho);
            setDados(Array.isArray(data) ? data : data ? [data] : []);
        } catch (excecao) {
            setErro(extrairMensagemErro(excecao, mensagemErro));
        } finally {
            setCarregando(false);
        }
    }, [caminho, mensagemErro]);

    useEffect(() => {
        async function carregar() {
            await recarregar();
        }
        carregar();
    }, [recarregar]);

    return { dados, setDados, carregando, erro, recarregar };
}
