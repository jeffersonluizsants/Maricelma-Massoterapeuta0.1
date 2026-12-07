package com.maricelma.massoterapia.Controller;

import com.maricelma.massoterapia.DTOs.*;
import com.maricelma.massoterapia.Modelos.Cliente;
import com.maricelma.massoterapia.Modelos.Usuario;
import com.maricelma.massoterapia.Repositorio.ClienteRepository;
import com.maricelma.massoterapia.Repositorio.UsuarioRepository;
import com.maricelma.massoterapia.Segurança.TokenService;
import com.maricelma.massoterapia.Serviço.AutenticacaoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/login")
public class AutenticacaoController {

    private final AuthenticationManager manager;
    private final TokenService tokenService;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final AutenticacaoService autenticacaoService;

    public AutenticacaoController(
            AuthenticationManager manager,
            TokenService tokenService,
            UsuarioRepository usuarioRepository,
            ClienteRepository clienteRepository,
            PasswordEncoder passwordEncoder,
            AutenticacaoService autenticacaoService
    ) {
        this.manager = manager;
        this.tokenService = tokenService;
        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.passwordEncoder = passwordEncoder;
        this.autenticacaoService = autenticacaoService;
    }

    @PostMapping
    public ResponseEntity<DadosTokenJWTDTO> efetuarLogin(@RequestBody @Valid DadosAutenticacaoDTO dados) {
        var authenticationToken = new UsernamePasswordAuthenticationToken(dados.email(), dados.senha());
        var authentication = manager.authenticate(authenticationToken);

        var usuario = (Usuario) authentication.getPrincipal();
        var tokenJWT = tokenService.gerarToken(usuario);

        return ResponseEntity.ok(new DadosTokenJWTDTO(tokenJWT, usuario));
    }

    @PostMapping("/cadastrar")
    @Transactional
    public ResponseEntity<Void> cadastrarUsuario(@RequestBody @Valid DadosCadastroDTO dados) {
        if (usuarioRepository.findByEmail(dados.email()) != null) {
            return ResponseEntity.badRequest().build();
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome());
        usuario.setEmail(dados.email());
        usuario.setSenha(passwordEncoder.encode(dados.senha()));
        usuario.setRole(Usuario.Role.CLIENTE);
        usuarioRepository.save(usuario);

        // Vincula automaticamente o usuário à ficha de cliente da clínica.
        if (!clienteRepository.existsByEmail(dados.email())) {
            Cliente cliente = new Cliente();
            cliente.setNome(dados.nome());
            cliente.setEmail(dados.email());
            cliente.setTelefone("(00) 00000-0000");
            clienteRepository.save(cliente);
        }

        return ResponseEntity.ok().build();
    }

    @PostMapping("/esqueci-senha")
    public ResponseEntity<DadosRecuperacaoSenhaDTO> solicitarRecuperacao(@RequestBody @Valid DadosEsqueciSenhaDTO dados) {
        String token = autenticacaoService.solicitarRecuperacaoSenha(dados.email());
        return ResponseEntity.ok(new DadosRecuperacaoSenhaDTO(
                "Se o e-mail estiver cadastrado, enviaremos as instruções de redefinição.",
                token
        ));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Void> redefinirSenha(@RequestBody @Valid DadosRedefinirSenhaDTO dados) {
        autenticacaoService.redefinirSenha(dados.token(), dados.novaSenha());
        return ResponseEntity.ok().build();
    }
}
