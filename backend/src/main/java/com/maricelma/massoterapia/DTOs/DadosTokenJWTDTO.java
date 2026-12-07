package com.maricelma.massoterapia.DTOs;

import com.maricelma.massoterapia.Modelos.Usuario;

public record DadosTokenJWTDTO(String token, String nome, Usuario.Role role) {
    public DadosTokenJWTDTO(String token, Usuario usuario) {
        this(token, usuario.getNome(), usuario.getRole());
    }
}
