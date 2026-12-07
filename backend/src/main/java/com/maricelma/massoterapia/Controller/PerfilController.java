package com.maricelma.massoterapia.Controller;

import com.maricelma.massoterapia.DTOs.DadosPerfilDTO;
import com.maricelma.massoterapia.Modelos.Usuario;
import com.maricelma.massoterapia.Repositorio.ClienteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/me")
public class PerfilController {

    private final ClienteRepository clienteRepository;

    public PerfilController(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @GetMapping
    public ResponseEntity<DadosPerfilDTO> perfil(@AuthenticationPrincipal Usuario usuario) {
        if (usuario == null) {
            return ResponseEntity.status(401).build();
        }

        Long clienteId = clienteRepository.findByEmail(usuario.getEmail())
                .map(cliente -> cliente.getId())
                .orElse(null);

        return ResponseEntity.ok(new DadosPerfilDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getRole(),
                clienteId
        ));
    }
}
