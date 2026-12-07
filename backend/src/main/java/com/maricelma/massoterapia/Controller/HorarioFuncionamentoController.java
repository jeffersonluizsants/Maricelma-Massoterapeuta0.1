package com.maricelma.massoterapia.Controller;

import com.maricelma.massoterapia.DTOs.DadosHorarioFuncionamentoDTO;
import com.maricelma.massoterapia.Serviço.HorarioFuncionamentoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/horarios")
public class HorarioFuncionamentoController {

    private final HorarioFuncionamentoService horarioFuncionamentoService;

    public HorarioFuncionamentoController(HorarioFuncionamentoService horarioFuncionamentoService) {
        this.horarioFuncionamentoService = horarioFuncionamentoService;
    }

    @GetMapping
    public ResponseEntity<List<DadosHorarioFuncionamentoDTO>> listar() {
        return ResponseEntity.ok(horarioFuncionamentoService.listar());
    }

    @PostMapping
    public ResponseEntity<DadosHorarioFuncionamentoDTO> salvarOuAtualizar(
            @RequestBody @Valid DadosHorarioFuncionamentoDTO dados
    ) {
        return ResponseEntity.ok(horarioFuncionamentoService.salvarOuAtualizar(dados));
    }
}
