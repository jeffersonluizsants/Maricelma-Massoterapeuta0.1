package com.maricelma.massoterapia.Segurança;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;

/**
 * Em produção o Vercel roteia o domínio público para este container mantendo o
 * prefixo do caminho (ex.: /api/login). Este filtro remove o prefixo, para que
 * os controllers continuem respondendo em /login.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ApiPrefixFilter extends OncePerRequestFilter {

    private final String prefixo;

    public ApiPrefixFilter(@Value("${app.api.prefix:/api}") String prefixo) {
        this.prefixo = prefixo == null ? "" : prefixo.trim();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (prefixo.isEmpty()) {
            return true;
        }
        String caminho = request.getRequestURI();
        return !(caminho.equals(prefixo) || caminho.startsWith(prefixo + "/"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        chain.doFilter(new PrefixoRemovidoRequest(request, prefixo), response);
    }

    private static final class PrefixoRemovidoRequest extends HttpServletRequestWrapper {

        private final String novoCaminho;

        PrefixoRemovidoRequest(HttpServletRequest request, String prefixo) {
            super(request);
            String caminho = request.getRequestURI().substring(prefixo.length());
            this.novoCaminho = caminho.isEmpty() ? "/" : caminho;
        }

        @Override
        public String getRequestURI() {
            return novoCaminho;
        }

        @Override
        public StringBuffer getRequestURL() {
            StringBuffer url = new StringBuffer();
            String esquema = getScheme();
            int porta = getServerPort();
            boolean portaPadrao = ("http".equals(esquema) && porta == 80) || ("https".equals(esquema) && porta == 443);
            url.append(esquema).append("://").append(getServerName());
            if (!portaPadrao) {
                url.append(':').append(porta);
            }
            url.append(novoCaminho);
            return url;
        }

        @Override
        public String getServletPath() {
            return novoCaminho;
        }

        @Override
        public String getPathInfo() {
            return null;
        }

        @Override
        public Object getAttribute(String nome) {
            if ("org.springframework.web.servlet.HandlerMapping.pathWithinHandlerMapping".equals(nome)
                    || "org.springframework.web.servlet.HandlerMapping.bestMatchingPattern".equals(nome)
                    || "org.springframework.web.servlet.HandlerMapping.lookupPath".equals(nome)) {
                return novoCaminho;
            }
            return super.getAttribute(nome);
        }

        @Override
        public Enumeration<String> getAttributeNames() {
            return Collections.enumeration(Collections.list(super.getAttributeNames()));
        }
    }
}
