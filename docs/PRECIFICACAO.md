# Precificação e Custos do Projeto

Documento interno do desenvolvedor. Não entregar ao cliente.

---

## 1. Custos reais de manter o sistema no ar

| Item | Custo | Observação |
|---|---|---|
| Vercel Pro | US$ 20/mês (~R$ 110) | **Obrigatório**: o plano Hobby proíbe uso comercial (Termos de Serviço, seção 4) |
| Domínio `.com.br` | ~R$ 40/ano (~R$ 3,34/mês) | Registro.br |
| Neon PostgreSQL | R$ 0 | Faixa gratuita (0,5 GB) atende com folga uma clínica pequena |
| Google Fonts | R$ 0 | — |
| **Total** | **~R$ 113/mês** | ~R$ 1.356/ano |

Se o volume crescer (Neon pago): +US$ 19/mês (~R$ 105).

---

## 2. Custo do desenvolvimento

Estimativa de horas para construir o que existe hoje:

| Etapa | Horas |
|---|---|
| Modelagem, backend e segurança (JWT, RBAC) | 40 |
| Módulos: serviços, clientes, planos, agenda, financeiro | 50 |
| Frontend: 3 painéis + site público | 55 |
| Deploy, ajustes e testes | 15 |
| **Total** | **~160 h** |

Referência de mercado para freelancer pleno: **R$ 60–120/hora**.
Valor de mercado do projeto: **R$ 9.600 – R$ 19.200**.

---

## 3. Cenários de preço

| Cenário | Setup | Mensal | Receita 1º ano | Custo 1º ano | Margem 1º ano |
|---|---|---|---|---|---|
| **A — Recomendado** | R$ 800 | R$ 179 | R$ 2.948 | R$ 1.356 | **R$ 1.592** |
| **B** | R$ 800 | R$ 149 | R$ 2.588 | R$ 1.356 | **R$ 1.232** |
| **C** | R$ 800 | R$ 129 | R$ 2.348 | R$ 1.356 | **R$ 992** |
| **D — só o setup** | R$ 800 | R$ 0 | R$ 800 | R$ 1.356 | **-R$ 556** ❌ |
| **E — avulso** | R$ 2.500 | R$ 0 | R$ 2.500 | R$ 0 (cliente paga) | **R$ 2.500** |

### Leitura

- **Cenário D (R$ 800 e nada mais) dá prejuízo.** Em ~7 meses o desenvolvedor passa a
  pagar a hospedagem do próprio bolso.
- A partir de **R$ 149/mês** o projeto fica no positivo, com margem apertada.
- **R$ 179/mês** é o ponto de equilíbrio saudável: cobre infraestrutura, suporte e
  pequenos ajustes.
- O cenário **E** rende mais no curto prazo, mas transfere ao cliente a gestão de Vercel,
  Neon e domínio — o que costuma gerar suporte não remunerado.

---

## 4. Recomendação

**R$ 800 de implantação + R$ 179/mês.**

Justificativa:

1. O valor de R$ 800 é **acessível** para uma clínica pequena e fecha rápido.
2. A mensalidade **sustenta** o serviço e cria receita recorrente.
3. O cliente enxerga valor no suporte contínuo, não só no site entregue.
4. Preserva margem para crescer o escopo depois.

### Se o cliente resistir à mensalidade

Apresentar a Opção B (R$ 79/mês, ele paga a infra) ou a E (R$ 2.500 avulso).
Nunca aceitar R$ 800 sem nenhuma recorrência: é prejuízo certo.

---

## 5. O que está embutido na mensalidade (custo real de atendimento)

| Atividade | Horas/mês estimadas |
|---|---|
| Pequenos ajustes contratuais | 2 h |
| Suporte eventual | 1 h |
| Atualizações de segurança/dependências | 0,5 h |
| **Total** | **3,5 h** |

A R$ 179/mês, isso equivale a ~R$ 51/hora de trabalho — abaixo do mercado, mas aceitável
como receita recorrente previsível.

---

## 6. Riscos e cláusulas de proteção

| Risco | Proteção contratual |
|---|---|
| Cliente atrasa pagamento | Multa 2% + juros 1% a.m.; suspensão após 15 dias |
| Cliente quer parcelar no cartão | Encargos da InfinitePay repassados (cláusulas 5.5 a 5.8); líquido recebido não muda |
| Cliente pede funcionalidades sem parar | Escopo fechado + hora extra a R$ 150 |
| Cliente sai após a entrega | Sinal não reembolsável; mensalidade do mês devida |
| Consumo de nuvem explode | Repasse após aprovação prévia |
| Vercel bloqueia por uso comercial | Uso do plano Pro desde o início |
| Incidente com dados de saúde | Cláusula de operador LGPD + comunicação em 48h |

---

## 7. Evolução futura (upsell)

| Item | Faixa de preço |
|---|---|
| Domínio próprio + e-mail profissional | R$ 300 setup + custo anual |
| Página inicial com galeria e depoimentos | R$ 600 |
| Integração com WhatsApp (link e notificações) | R$ 400–900 |
| Emissão de recibo/nota | R$ 800+ |
| Relatórios gerenciais avançados | R$ 700 |
| Aplicativo PWA instalável | R$ 900 |
| Treinamento extra | R$ 150/sessão |

---

## 8. Checklist antes de cobrar

- [ ] Remover usuários e dados de demonstração (`APP_SEED_ENABLED=false`)
- [ ] Trocar o segredo JWT
- [ ] Desativar `expor-token-recuperacao`
- [ ] Configurar SMTP real
- [ ] Contratar Vercel Pro
- [ ] Registrar domínio no nome da clínica
- [ ] Definir quem paga a infraestrutura (cláusula 6 do contrato)
- [ ] Assinar contrato e termos
