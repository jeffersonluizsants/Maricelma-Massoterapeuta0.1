package com.maricelma.massoterapia.Controller;

import com.maricelma.massoterapia.DTOs.DadosCriarBloqueioDTO;
import com.maricelma.massoterapia.DTOs.DadosDetalhamentoBloqueioDTO;
import com.maricelma.massoterapia.Serviço.BloqueioAgendaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/bloqueios")
public class BloqueioAgendaController {

    private final BloqueioAgendaService bloqueioAgendaService;

    public BloqueioAgendaController(BloqueioAgendaService bloqueioAgendaService) {
        this.bloqueioAgendaService = bloqueioAgendaService;
    }

    @GetMapping
    public ResponseEntity<List<DadosDetalhamentoBloqueioDTO>> listar() {
        return ResponseEntity.ok(bloqueioAgendaService.listar());
    }

    @PostMapping
    public ResponseEntity<DadosDetalhamentoBloqueioDTO> criar(@RequestBody @Valid DadosCriarBloqueioDTO dados) {
        var dto = bloqueioAgendaService.criarBloqueio(dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        bloqueioAgendaService.removerBloqueio(id);
        return ResponseEntity.noContent().build();
    }
}
