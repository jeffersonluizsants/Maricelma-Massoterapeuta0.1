package com.maricelma.massoterapia.Segurança;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class CorsConfigurations {

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String origensPermitidas;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuracao = new CorsConfiguration();
        java.util.List<String> padroes = new java.util.ArrayList<>(
                List.of(origensPermitidas.split(",")).stream().map(String::trim).filter(s -> !s.isEmpty()).toList()
        );
        // Mesma origem (Vercel Services): o navegador envia o domínio público do site.
        padroes.add("https://*.vercel.app");
        configuracao.setAllowedOriginPatterns(padroes);
        configuracao.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuracao.setAllowedHeaders(List.of("*"));
        configuracao.setExposedHeaders(List.of("Authorization"));
        configuracao.setAllowCredentials(false);
        configuracao.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource fonte = new UrlBasedCorsConfigurationSource();
        fonte.registerCorsConfiguration("/**", configuracao);
        return fonte;
    }
}
