package com.maricelma.massoterapia.DTOs;

import com.maricelma.massoterapia.Modelos.Usuario;

public record DadosPerfilDTO(
        Long id,
        String nome,
        String email,
        Usuario.Role role,
        Long clienteId
) {
}
