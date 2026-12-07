package com.maricelma.massoterapia.Repositorio;

import com.maricelma.massoterapia.Modelos.PlanoTratamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PlanoTratamentoRepository extends JpaRepository<PlanoTratamento, Long> {

    @Query("""
        SELECT p FROM PlanoTratamento p
        JOIN FETCH p.cliente
        JOIN FETCH p.servico
        WHERE p.cliente.id = :clienteId
        ORDER BY p.id
        """)
    List<PlanoTratamento> findByClienteId(@Param("clienteId") Long clienteId);
}
