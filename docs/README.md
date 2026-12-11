# Documentação — Maricelma Ribeiro Massoterapeuta

Conjunto de documentos do projeto: apresentação, termos, privacidade, contrato e proposta comercial.

> ⚠️ **Aviso importante**
> Estes documentos são **modelos** elaborados a partir das características reais do sistema.
> Não substituem a revisão de um advogado. Antes de assinar, recomenda-se a leitura por um
> profissional jurídico, especialmente pelos pontos de LGPD (dados de saúde) e de
> propriedade intelectual.

## Índice

| Documento | Para quem | Quando usar |
|---|---|---|
| [Termo de Uso](TERMO-DE-USO.md) | Clientes, profissionais e administradores | Exibir/aceitar no cadastro |
| [Política de Privacidade](POLITICA-DE-PRIVACIDADE.md) | Titulares dos dados (LGPD) | Exibir no site e no cadastro |
| [Contrato de Licenciamento](CONTRATO-DE-LICENCIAMENTO.md) | Desenvolvedor ↔ clínica | Assinatura antes da entrega |
| [Proposta Comercial](PROPOSTA-COMERCIAL.md) | Cliente comprador | Negociação e fechamento |
| [Precificação e Custos](PRECIFICACAO.md) | Desenvolvedor | Definir preço e margem |

## Dados que precisam ser preenchidos

Os documentos usam marcadores entre colchetes. Substitua antes de assinar:

| Marcador | O que é |
|---|---|
| `[NOME COMPLETO DO DESENVOLVEDOR]` | Jefferson Luiz (confirmar nome completo) |
| `[CPF DO DESENVOLVEDOR]` | CPF |
| `[ENDEREÇO DO DESENVOLVEDOR]` | Endereço completo |
| `[NOME DA CONTRATANTE]` | Maricelma Ribeiro (confirmar nome completo) |
| `[CPF/CNPJ DA CONTRATANTE]` | Documento |
| `[ENDEREÇO DA CLÍNICA]` | Endereço do estabelecimento |
| `[E-MAIL DE CONTATO]` | E-mail oficial da clínica |
| `[TELEFONE/WHATSAPP]` | Contato comercial |
| `[DOMÍNIO]` | Ex.: maricelmaribeiro.com.br |
| `[DATA]` | Data de assinatura |

## Resumo do sistema documentado

- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4
- **Backend:** Java 21 + Spring Boot 4 + Spring Security (JWT)
- **Banco:** PostgreSQL (Neon)
- **Hospedagem:** Vercel (serviços em container)
- **Perfis:** Cliente, Profissional e Administrador
- **Módulos:** serviços, clientes, planos de tratamento, agenda, bloqueios, financeiro
