package com.maricelma.massoterapia.Segurança;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

@Configuration
@EnableWebSecurity
public class SecurityConfigurations {

    private final SecurityFilter securityFilter;

    private final org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource;

    /**
     * Em produção o Vercel roteia o mesmo domínio público para este container
     * SEM remover o prefixo do caminho (ex.: /api/login chega como /api/login).
     * Para não duplicar cada regra, o path é normalizado removendo o prefixo.
     */
    private final String prefixoApi;

    public SecurityConfigurations(
            SecurityFilter securityFilter,
            org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource,
            @Value("${app.api.prefix:/api}") String prefixoApi
    ) {
        this.securityFilter = securityFilter;
        this.corsConfigurationSource = corsConfigurationSource;
        this.prefixoApi = prefixoApi == null ? "" : prefixoApi.trim();
    }

    @Bean
    public SecurityFilterChain SecurityFilterChain(HttpSecurity http) throws Exception{
        return http
        .cors(cors -> cors.configurationSource(corsConfigurationSource))
        .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(req ->{
                    // Rotas públicas
                    req.requestMatchers(matchers(HttpMethod.POST, "/login")).permitAll();
                    req.requestMatchers(matchers(HttpMethod.POST, "/login/cadastrar")).permitAll();
                    req.requestMatchers(matchers(HttpMethod.POST, "/login/esqueci-senha")).permitAll();
                    req.requestMatchers(matchers(HttpMethod.POST, "/login/redefinir-senha")).permitAll();
                    req.requestMatchers(matchers(HttpMethod.GET, "/servicos")).permitAll();
                    req.requestMatchers(matchers(HttpMethod.GET, "/servicos/**")).permitAll();

                    // Área administrativa e financeira
                    req.requestMatchers(matchers("/financeiro/**")).hasAnyRole("ADMIN", "PROFISSIONAL");
                    req.requestMatchers(matchers("/bloqueios/**")).hasAnyRole("ADMIN", "PROFISSIONAL");
                    req.requestMatchers(matchers(HttpMethod.POST, "/servicos/**")).hasRole("ADMIN");
                    req.requestMatchers(matchers(HttpMethod.PUT, "/servicos/**")).hasRole("ADMIN");
                    req.requestMatchers(matchers(HttpMethod.DELETE, "/servicos/**")).hasRole("ADMIN");
                    req.requestMatchers(matchers(HttpMethod.POST, "/horarios/**")).hasRole("ADMIN");

                    req.anyRequest().authenticated();
                })
                .addFilterBefore(securityFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    /** Cria o matcher considerando o path com e sem o prefixo /api. */
    private org.springframework.security.web.util.matcher.RequestMatcher[] matchers(String... padroes) {
        java.util.List<org.springframework.security.web.util.matcher.RequestMatcher> lista = new java.util.ArrayList<>();
        for (String padrao : padroes) {
            lista.add(PathPatternRequestMatcher.withDefaults().matcher(padrao));
            if (!prefixoApi.isEmpty()) {
                lista.add(PathPatternRequestMatcher.withDefaults().matcher(prefixoApi + padrao));
            }
        }
        return lista.toArray(new org.springframework.security.web.util.matcher.RequestMatcher[0]);
    }

    private org.springframework.security.web.util.matcher.RequestMatcher[] matchers(HttpMethod metodo, String... padroes) {
        java.util.List<org.springframework.security.web.util.matcher.RequestMatcher> lista = new java.util.ArrayList<>();
        for (String padrao : padroes) {
            lista.add(PathPatternRequestMatcher.withDefaults().matcher(metodo, padrao));
            if (!prefixoApi.isEmpty()) {
                lista.add(PathPatternRequestMatcher.withDefaults().matcher(metodo, prefixoApi + padrao));
            }
        }
        return lista.toArray(new org.springframework.security.web.util.matcher.RequestMatcher[0]);
    }
    @Bean
    public AuthenticationManager authenticationManager (AuthenticationConfiguration configuration) throws Exception{
        return  configuration.getAuthenticationManager();
    }
    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }
}
