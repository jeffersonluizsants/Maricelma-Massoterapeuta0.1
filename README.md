# Maricelma Ribeiro — Massoterapeuta

Sistema web completo para clínica de massoterapia, com três perfis de acesso.

**Identidade visual:** vinho #7D3A50, rosa empoeirado #D9A0B5 e neutros quentes.

## Documentação e documentos legais

Os documentos comerciais e jurídicos estão em [`docs/`](docs/README.md):

- [Termo de Uso](docs/TERMO-DE-USO.md)
- [Política de Privacidade](docs/POLITICA-DE-PRIVACIDADE.md)
- [Contrato de Licenciamento](docs/CONTRATO-DE-LICENCIAMENTO.md)
- [Proposta Comercial](docs/PROPOSTA-COMERCIAL.md)
- [Precificação e Custos](docs/PRECIFICACAO.md) *(interno)*

## Link de acesso

**https://maricelma-massoterapia.vercel.app**

### Credenciais de demonstração

| Perfil | E-mail | Senha | Painel |
|---|---|---|---|
| Administrador | `admin@maricelma.com` | `admin123` | `/admin` |
| Profissional | `profissional@maricelma.com` | `prof123` | `/profissional` |
| Cliente | `cliente@maricelma.com` | `cliente123` | `/cliente` |

## Arquitetura

```
Vercel (um projeto, um domínio)
├── /api/*  →  serviço "api"   Spring Boot 4 + Java 21 (container)
└── /*      →  serviço "web"   React 19 + Vite 8 (nginx)

PostgreSQL  →  Neon (Marketplace do Vercel)
```

- `vercel.json` — declara os dois serviços e o roteamento
- `backend/Dockerfile` — build Maven + JRE 21, porta via `$PORT`
- `frontend/Dockerfile` + `nginx.conf` — build Vite + fallback SPA
- `ApiPrefixFilter` — remove `/api` antes dos controllers
- `DataSeeder` — cria usuários e dados de demonstração na subida

## Funcionalidades

**Administrador**
- Gestão de serviços (cadastro e listagem)
- Clientes e planos de tratamento (pacotes de sessões)
- Agenda completa (concluir/cancelar)
- Financeiro por período (faturamento, despesas, lucro)

**Profissional**
- Visão do dia e próximos atendimentos
- Agenda com conclusão de sessões
- Bloqueios de horário
- Lançamento de despesas e dashboard financeiro

**Cliente**
- Agendamento de sessões (avulso ou com pacote)
- Meus agendamentos e cancelamento
- Saldo dos pacotes de tratamento

## Regras de negócio

- Cliente não pode ter dois atendimentos sobrepostos: o horário fica
  bloqueado até o término do serviço anterior (`início + duração`)
- Atendimentos fora do horário de funcionamento são recusados
  (seg–sex 08h–18h, sábado 08h–12h)
- Concluir atendimento vinculado a plano abate uma sessão do pacote
- RBAC: apenas admin cria/edita serviços, horários e acessa configurações

## Desenvolvimento local

```bash
# Backend (porta 8080)
cd backend && mvn spring-boot:run

# Frontend (porta 5173)
cd frontend && npm install && npm run dev
```

O banco local está configurado em `application.properties`.

## Variáveis de ambiente (produção)

Definidas em Project > Settings > Environment Variables:

| Variável | Descrição |
|---|---|
| `SPRING_DATASOURCE_URL` | JDBC do Neon |
| `SPRING_DATASOURCE_USERNAME` | usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | senha do banco |
| `API_SECURITY_TOKEN_SECRET` | segredo do JWT |
| `APP_API_PREFIX` | `/api` |
| `APP_SEED_ENABLED` | `true` (dados de demonstração) |

## Antes de publicar para clientes reais

1. Trocar as senhas de demonstração
2. Definir `APP_SEED_ENABLED=false`
3. Configurar SMTP real para recuperação de senha
4. Revisar o plano do Vercel (containers e funções cobram por uso)
