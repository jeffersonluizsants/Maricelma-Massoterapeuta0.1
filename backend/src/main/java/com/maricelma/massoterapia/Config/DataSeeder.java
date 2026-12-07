package com.maricelma.massoterapia.Config;

import com.maricelma.massoterapia.Modelos.Agendamento;
import com.maricelma.massoterapia.Modelos.Cliente;
import com.maricelma.massoterapia.Modelos.Despesas;
import com.maricelma.massoterapia.Modelos.PlanoTratamento;
import com.maricelma.massoterapia.Modelos.Servico;
import com.maricelma.massoterapia.Modelos.Usuario;
import com.maricelma.massoterapia.Repositorio.AgendamentoRepository;
import com.maricelma.massoterapia.Repositorio.ClienteRepository;
import com.maricelma.massoterapia.Repositorio.DespesasRepository;
import com.maricelma.massoterapia.Repositorio.PlanoTratamentoRepository;
import com.maricelma.massoterapia.Repositorio.ServicoRepository;
import com.maricelma.massoterapia.Repositorio.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Popula o banco com usuários e dados de demonstração.
 * Executa apenas quando app.seed.enabled=true (útil em ambiente de avaliação).
 * Nunca sobrescreve registros existentes.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;
    private final PlanoTratamentoRepository planoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final DespesasRepository despesasRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:false}")
    private boolean seedHabilitado;

    public DataSeeder(
            UsuarioRepository usuarioRepository,
            ClienteRepository clienteRepository,
            ServicoRepository servicoRepository,
            PlanoTratamentoRepository planoRepository,
            AgendamentoRepository agendamentoRepository,
            DespesasRepository despesasRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
        this.planoRepository = planoRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.despesasRepository = despesasRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seedHabilitado) {
            return;
        }

        criarUsuario("Maricelma Admin", "admin@maricelma.com", "admin123", Usuario.Role.ADMIN);
        criarUsuario("Profissional Teste", "profissional@maricelma.com", "prof123", Usuario.Role.PROFISSIONAL);
        criarUsuario("Cliente Teste", "cliente@maricelma.com", "cliente123", Usuario.Role.CLIENTE);

        Cliente ana = criarCliente("Ana Souza Lima", "(11) 98888-7777", "ana.souza@email.com");
        Cliente carlos = criarCliente("Carlos Pereira", "(11) 97777-1234", "carlos.pereira@email.com");
        Cliente juliana = criarCliente("Juliana Martins", "(11) 96666-5555", "juliana.martins@email.com");
        Cliente clienteTeste = criarCliente("Cliente Teste", "(11) 95555-4444", "cliente@maricelma.com");

        List<Servico> servicos = servicoRepository.findAll();
        if (servicos.isEmpty()) {
            log.warn("Nenhum serviço encontrado; seed de planos e agendamentos ignorado.");
            return;
        }

        Servico relaxante = servicoRepository.findAll().get(0);

        criarPlano(clienteTeste, relaxante, 8, new BigDecimal("640.00"));
        criarPlano(ana, relaxante, 10, new BigDecimal("800.00"));

        LocalDate hoje = LocalDate.now();
        criarAgendamento(ana, relaxante, hoje.plusDays(2).atTime(9, 0), Agendamento.StatusAgendamento.AGENDADO);
        criarAgendamento(juliana, relaxante, hoje.plusDays(3).atTime(11, 0), Agendamento.StatusAgendamento.AGENDADO);
        criarAgendamento(carlos, relaxante, hoje.plusDays(4).atTime(14, 0), Agendamento.StatusAgendamento.AGENDADO);
        criarAgendamento(clienteTeste, relaxante, hoje.plusDays(5).atTime(10, 0), Agendamento.StatusAgendamento.AGENDADO);

        criarDespesa("Óleos essenciais e insumos", new BigDecimal("340.50"), hoje.withDayOfMonth(2), Despesas.CategoriaDespesa.INSUMOS);
        criarDespesa("Aluguel da sala", new BigDecimal("1800.00"), hoje.withDayOfMonth(5), Despesas.CategoriaDespesa.FIXA);
        criarDespesa("Anúncios no Instagram", new BigDecimal("250.00"), hoje.withDayOfMonth(8), Despesas.CategoriaDespesa.MARKETING);
        criarDespesa("Manutenção da maca", new BigDecimal("180.00"), hoje.withDayOfMonth(10), Despesas.CategoriaDespesa.MANUTENCAO);

        log.info("Dados de demonstração verificados/criados com sucesso.");
    }

    private void criarUsuario(String nome, String email, String senha, Usuario.Role role) {
        if (usuarioRepository.findByEmail(email) != null) {
            return;
        }
        Usuario usuario = new Usuario();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(senha));
        usuario.setRole(role);
        usuarioRepository.save(usuario);
    }

    private Cliente criarCliente(String nome, String telefone, String email) {
        return clienteRepository.findByEmail(email).orElseGet(() -> {
            Cliente cliente = new Cliente();
            cliente.setNome(nome);
            cliente.setTelefone(telefone);
            cliente.setEmail(email);
            return clienteRepository.save(cliente);
        });
    }

    private void criarPlano(Cliente cliente, Servico servico, int sessoes, BigDecimal valor) {
        boolean existe = planoRepository.findByClienteId(cliente.getId()).stream()
                .anyMatch(plano -> plano.getServico().getId().equals(servico.getId()));
        if (existe) {
            return;
        }
        PlanoTratamento plano = new PlanoTratamento();
        plano.setCliente(cliente);
        plano.setServico(servico);
        plano.setTotalSessoes(sessoes);
        plano.setSessoesRestantes(sessoes);
        plano.setValorTotal(valor);
        planoRepository.save(plano);
    }

    private void criarAgendamento(Cliente cliente, Servico servico, LocalDateTime dataHora, Agendamento.StatusAgendamento status) {
        boolean existe = agendamentoRepository.findAll().stream()
                .anyMatch(agendamento -> agendamento.getCliente().getId().equals(cliente.getId())
                        && agendamento.getDataHora().equals(dataHora));
        if (existe) {
            return;
        }
        Agendamento agendamento = new Agendamento();
        agendamento.setCliente(cliente);
        agendamento.setServico(servico);
        agendamento.setDataHora(dataHora);
        agendamento.setStatus(status);
        agendamentoRepository.save(agendamento);
    }

    private void criarDespesa(String descricao, BigDecimal valor, LocalDate data, Despesas.CategoriaDespesa categoria) {
        boolean existe = despesasRepository.findAll().stream()
                .anyMatch(despesa -> despesa.getDescricao().equalsIgnoreCase(descricao));
        if (existe) {
            return;
        }
        Despesas despesa = new Despesas();
        despesa.setDescricao(descricao);
        despesa.setValor(valor);
        despesa.setDataPagamento(data);
        despesa.setCategoria(categoria);
        despesasRepository.save(despesa);
    }
}
