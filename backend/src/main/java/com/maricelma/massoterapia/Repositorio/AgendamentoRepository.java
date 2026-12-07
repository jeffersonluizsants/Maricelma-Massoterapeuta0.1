package com.maricelma.massoterapia.Repositorio;

import com.maricelma.massoterapia.Modelos.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    /**
     * Carrega os agendamentos com cliente e serviço já inicializados,
     * evitando LazyInitializationException fora da sessão.
     */
    @Query("""
        SELECT a FROM Agendamento a
        JOIN FETCH a.cliente
        JOIN FETCH a.servico
        ORDER BY a.dataHora
        """)
    List<Agendamento> listarComRelacionamentos();

    /**
     * Carrega um agendamento com cliente e serviço inicializados.
     */
    @Query("""
        SELECT a FROM Agendamento a
        JOIN FETCH a.cliente
        JOIN FETCH a.servico
        WHERE a.id = :id
        """)
    java.util.Optional<Agendamento> buscarComRelacionamentos(@Param("id") Long id);

    @Query(value = """
        SELECT a.* FROM agendamento a
        JOIN servicos s ON s.id = a.servico_id
        WHERE s.id = :servicoId
        AND a.status = 'AGENDADO'
        AND :inicio < a.data_hora + (s.duracao_minutos * INTERVAL '1' MINUTE)
        AND :fim > a.data_hora
        """, nativeQuery = true)
    List<Agendamento> findConflitosDeHorario(
            @Param("servicoId") Long servicoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    /**
     * Retorna os atendimentos ativos do cliente no dia informado, já com o
     * horário de término calculado (início + duração do serviço).
     */
    @Query(value = """
        SELECT a.* FROM agendamento a
        JOIN servicos s ON s.id = a.servico_id
        WHERE a.cliente_id = :clienteId
        AND a.status = 'AGENDADO'
        AND CAST(a.data_hora AS date) = :dia
        ORDER BY a.data_hora
        """, nativeQuery = true)
    List<Agendamento> findAtivosDoClienteNoDia(
            @Param("clienteId") Long clienteId,
            @Param("dia") LocalDate dia
    );

    @Query(value = """
        SELECT a.* FROM agendamento a
        JOIN servicos s ON s.id = a.servico_id
        WHERE a.cliente_id = :clienteId
        AND a.status = 'AGENDADO'
        AND :inicio < a.data_hora + (s.duracao_minutos * INTERVAL '1' MINUTE)
        AND :fim > a.data_hora
        """, nativeQuery = true)
    List<Agendamento> findConflitosDoCliente(
            @Param("clienteId") Long clienteId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );

    @Query("""
            SELECT COALESCE(SUM(a.servico.valor), 0)
            FROM Agendamento a 
            WHERE a.status = 'REALIZADO'
            AND CAST(a.dataHora AS date) BETWEEN :inicio AND :fim
            """)
    BigDecimal somarFaturamentoPorPeriodo(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    @Query("""
            SELECT COUNT(a)
            FROM Agendamento a
            WHERE a.status = :status
            AND CAST(a.dataHora AS date) BETWEEN :inicio AND :fim
            """)
    Integer contarPorStatusEPeriodo(@Param("status") Agendamento.StatusAgendamento status, @Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);
}