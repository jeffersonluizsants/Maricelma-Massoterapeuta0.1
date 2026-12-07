# =============================================================================
# Configuração do deploy na Vercel (Services)
# =============================================================================
# Estrutura:
#   - web  -> frontend React (container nginx)
#   - api  -> Spring Boot  (container JRE 21)
#   - /api -> roteado para o serviço "api" pelo vercel.json
#
# O banco é o Neon (PostgreSQL) do Marketplace.
# As variáveis abaixo são as que o backend espera em produção.
# Defina no painel: Project > Settings > Environment Variables
# =============================================================================

# --- Banco de dados (Neon) -----------------------------------------------
# A integração Neon injeta DATABASE_URL / PG* automaticamente.
# O Spring precisa do formato JDBC. Copie a connection string do Neon
# (Dashboard > Connect) e ajuste:
#
#   postgresql://user:senha@host/db?sslmode=require
#   vira
#   jdbc:postgresql://user:senha@host/db?sslmode=require
#
SPRING_DATASOURCE_URL=jdbc:postgresql://USUARIO:SENHA@HOST/BANCO?sslmode=require
SPRING_DATASOURCE_USERNAME=USUARIO
SPRING_DATASOURCE_PASSWORD=SENHA

# --- Segurança ------------------------------------------------------------
# Gere uma chave longa e aleatória. Ex.:
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
API_SECURITY_TOKEN_SECRET=TROQUE-POR-UMA-CHAVE-ALEATORIA-LONGA

# --- Aplicação ------------------------------------------------------------
APP_API_PREFIX=/api
APP_SEED_ENABLED=true
APP_CORS_ALLOWED_ORIGINS=https://SEU-PROJETO.vercel.app
SPRING_JPA_HIBERNATE_DDL_AUTO=update
