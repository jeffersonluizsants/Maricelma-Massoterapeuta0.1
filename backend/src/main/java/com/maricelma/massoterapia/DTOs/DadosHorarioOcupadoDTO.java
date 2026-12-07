package com.maricelma.massoterapia.DTOs;

import java.time.LocalDateTime;

public record DadosHorarioOcupadoDTO(
        Long agendamentoId,
        String servicoNome,
        LocalDateTime inicio,
        LocalDateTime fim
) {
}
