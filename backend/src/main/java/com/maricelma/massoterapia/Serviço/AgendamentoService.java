package com.maricelma.massoterapia.Serviço;

import com.maricelma.massoterapia.DTOs.DadosAgendamentosDTO;
import com.maricelma.massoterapia.DTOs.DadosDetalhamentoAgendamentoDTO;
import com.maricelma.massoterapia.DTOs.DadosHorarioOcupadoDTO;
import com.maricelma.massoterapia.Modelos.Agendamento;
import com.maricelma.massoterapia.Modelos.PlanoTratamento;
import com.maricelma.massoterapia.Repositorio.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;
    private final PlanoTratamentoRepository planoTratamentoRepository;
    private final HorarioFuncionamentoService horarioFuncionamentoService;
    private final BloqueioAgendaService bloqueioAgendaService;

    private static final java.time.format.DateTimeFormatter FORMATO_HORARIO =
            java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy 'às' HH:mm");
    private static final java.time.format.DateTimeFormatter FORMATO_HORA =
            java.time.format.DateTimeFormatter.ofPattern("HH:mm");

    public AgendamentoService(AgendamentoRepository agendamentoRepository, ClienteRepository clienteRepository, ServicoRepository servicoRepository, PlanoTratamentoRepository planoTratamentoRepository, HorarioFuncionamentoService horarioFuncionamentoService, BloqueioAgendaService bloqueioAgendaService) {
        this.agendamentoRepository = agendamentoRepository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
        this.planoTratamentoRepository = planoTratamentoRepository;
        this.horarioFuncionamentoService = horarioFuncionamentoService;
        this.bloqueioAgendaService = bloqueioAgendaService;
    }

    @Transactional
    public DadosDetalhamentoAgendamentoDTO agendar(DadosAgendamentosDTO dados){
        var clientes = clienteRepository.findById(dados.clienteId())
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado"));

        var servico = servicoRepository.findById(dados.servicoId())
                .orElseThrow(() -> new IllegalArgumentException("Serviço não encontrado"));

        LocalDateTime inicio = dados.dataHora();
        LocalDateTime fim = inicio.plusMinutes(servico.getDuracaoMinutos());

        // O cliente não pode ter atendimentos sobrepostos: o período fica ocupado
        // até o término do serviço anterior (data/hora + duração).
        var conflitosDoCliente = agendamentoRepository.findConflitosDoCliente(clientes.getId(), inicio, fim);
        if (!conflitosDoCliente.isEmpty()) {
            var conflito = conflitosDoCliente.get(0);
            LocalDateTime inicioConflito = conflito.getDataHora();
            LocalDateTime fimConflito = inicioConflito.plusMinutes(conflito.getServico().getDuracaoMinutos());
            throw new IllegalStateException(
                    "Você já possui o atendimento \"" + conflito.getServico().getNome() + "\" marcado para "
                            + inicioConflito.format(FORMATO_HORARIO) + ", com término previsto às "
                            + fimConflito.format(FORMATO_HORA) + ". Escolha um horário a partir das "
                            + fimConflito.format(FORMATO_HORA) + "."
            );
        }

        // Também impede duas pessoas no mesmo serviço/horário.
        var conflitos = agendamentoRepository.findConflitosDeHorario(servico.getId(), inicio, fim);
        if (!conflitos.isEmpty()){
            throw new IllegalStateException("Já existe um agendamento para este serviço no mesmo horário.");
        }
        PlanoTratamento planoTratamento = null;
        if (dados.planoId() != null){
            planoTratamento = planoTratamentoRepository.findById(dados.planoId())
                    .orElseThrow(() -> new IllegalArgumentException("Plano não encontrado"));
            if (planoTratamento.getSessoesRestantes() <= 0){
                throw new IllegalStateException("O plano selecionado não possui mais sessões disponíveis.");
            }
        }

        boolean dentroDoHoraio = horarioFuncionamentoService.isHorarioValido(
        inicio.getDayOfWeek(),
                inicio.toLocalTime(),
                fim.toLocalTime()
        );
        if (!dentroDoHoraio){
            throw new IllegalStateException("O agendamento está fora do horario de funcionamento!");
        }
        boolean block = bloqueioAgendaService.isHorarioBloqueado(inicio,fim);
        if (block){
            throw new IllegalStateException("Este horário está bloqueado na agenda do profissional.");
        }

        var agendamento = new Agendamento();
        agendamento.setCliente(clientes);
        agendamento.setServico(servico);
        agendamento.setPlano(planoTratamento);
        agendamento.setDataHora(dados.dataHora());
        agendamento.setStatus(Agendamento.StatusAgendamento.AGENDADO);

        agendamentoRepository.save(agendamento);
        return new DadosDetalhamentoAgendamentoDTO(agendamento);
    }

    @Transactional
    public DadosDetalhamentoAgendamentoDTO concluirAtendimento(Long id){
        var agendamento = agendamentoRepository.buscarComRelacionamentos(id)
                .orElseThrow(() -> new IllegalArgumentException("Agendamento não encontrado"));
        if (agendamento.getStatus() != Agendamento.StatusAgendamento.AGENDADO){
            throw new IllegalStateException("Apenas agendamentos no status AGENDADO podem ser concluídos. ");
        }
        if (agendamento.getPlano() != null){
            PlanoTratamento plano = agendamento.getPlano();
            plano.abaterSessao();
            planoTratamentoRepository.save(plano);
        }
        agendamento.setStatus(Agendamento.StatusAgendamento.REALIZADO);
        agendamentoRepository.save(agendamento);

        return new DadosDetalhamentoAgendamentoDTO(agendamento);
    }
    @Transactional
    public DadosDetalhamentoAgendamentoDTO cancelarAgendamento(Long id){
        var agendamento = agendamentoRepository.buscarComRelacionamentos(id)
                .orElseThrow(() -> new IllegalArgumentException("Agendamento não encontrado"));

        agendamento.setStatus(Agendamento.StatusAgendamento.CANCELADO);
        agendamentoRepository.save(agendamento);

        return new DadosDetalhamentoAgendamentoDTO(agendamento);
    }
    @Transactional(readOnly = true)
    public List<DadosDetalhamentoAgendamentoDTO> listar(){
        return agendamentoRepository.listarComRelacionamentos()
                .stream()
                .map(DadosDetalhamentoAgendamentoDTO::new)
                .toList();
    }

    /**
     * Horários já ocupados do cliente no dia, considerando a duração de cada
     * serviço. Usado pela interface para evitar agendamentos sobrepostos.
     */
    @Transactional(readOnly = true)
    public List<DadosHorarioOcupadoDTO> listarHorariosOcupados(Long clienteId, LocalDate dia) {
        return agendamentoRepository.findAtivosDoClienteNoDia(clienteId, dia)
                .stream()
                .map(agendamento -> new DadosHorarioOcupadoDTO(
                        agendamento.getId(),
                        agendamento.getServico().getNome(),
                        agendamento.getDataHora(),
                        agendamento.getDataHora().plusMinutes(agendamento.getServico().getDuracaoMinutos())
                ))
                .toList();
    }
}
