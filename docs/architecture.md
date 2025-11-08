# 🧩 Documento de Arquitetura  
## Plataforma de Gestão para Grupos de Networking  

### 📘 Visão Geral

A **Plataforma de Gestão para Grupos de Networking** digitaliza e otimiza a gestão de grupos voltados à geração de negócios, substituindo planilhas e controles manuais por uma solução centralizada.  
**Arquitetura bifurcada**:  
- **Frontend**: Next.js 15, utilizando SSR/SSG, server actions, Zustand/Context, React Query e UI consistente com shadcn/ui.  
- **Backend**: Fastify, tipado por Zod, validando todas as entradas/saídas e exposto via API REST.  
- **Banco de Dados**: PostgreSQL, modelagem relacional por Drizzle ORM.  
- **Comunicação via HTTP**, fluxos autenticados usando JWT.

---

## 1. 🧩 Diagrama da Arquitetura

```mermaid
flowchart LR
  subgraph Frontend [Next.js 15 (App Router)]
    UI[UI Components]
    APIClient[React Query / Fetch Client]
    State[Zustand + Context]
  end

  subgraph Backend [Fastify API]
    Routes[Routes / Controllers]
    Services[Business Logic]
    ORM[Drizzle ORM]
    DB[(PostgreSQL)]
    Docs[Swagger / Scalar Docs]
  end

  UI --> APIClient
  APIClient -->|HTTP REST| Routes
  Routes --> Services
  Services --> ORM
  ORM --> DB
  Backend --"OpenAPI Docs"--> Docs
```

**Justificativas**
- Separar os serviços aumenta a escalabilidade e permite deploys independentes.  
- O uso de **Fastify** garante alta performance e facilidade de integração com Zod para validação.  
- O **Next.js 15 App Router** oferece SSR/SSG e server actions para otimizar performance no frontend.  
- Comunicação direta via HTTP simplifica desenvolvimento local.

---

## 2. 🗄️ Modelo de Dados (PostgreSQL + Drizzle ORM)

Padrões:
- Todas as entidades usam **UUID v7** como `id`
- Campos auditáveis: `created_at`, `updated_at`, `deleted_at`
- Schemas type-safe e migrações versionadas (`drizzle-kit`)

Principais Entidades  
- `intentions`: candidatos
- `invites`: tokens de cadastro resultantes de intenções aprovadas
- `users`: membros/usuários do sistema
- `referrals`, `thanks`, `meetings`, `meeting_attendance`, `payments`

---

![](<../.github/ERD schema.png>)

---

**Justificativa da Escolha: PostgreSQL**
- **Dados Relacionais**: O sistema possui relacionamentos complexos entre entidades (intentions → invites → members, referrals com histórico, etc.)
- **Integridade Referencial**: Constraints de foreign key garantem consistência dos dados
- **ACID Compliance**: Transações são críticas para operações como aprovação de intenções e criação de membros
- **Consultas Analíticas**: PostgreSQL oferece excelente suporte para queries complexas e agregações (KPIs do dashboard)
- **Maturidade e Confiabilidade**: Banco maduro e amplamente testado em produção
- **Compatibilidade com Drizzle ORM**: Framework TypeScript-first que oferece type-safety

---

## 3. ⚛️ Estrutura de Componentes (Frontend - Next.js 15)

```
web/
├── src/
│   ├── app/                    # App Router Next.js
│   │   ├── layout.tsx          # Layout raiz
│   │   ├── page.tsx            # Página inicial
│   │   ├── auth/
│   │   │   ├── sign-in/
│   │   │   └── sign-up/
│   │   ├── admin/
│   │   │   ├── intentions/
│   │   │   ├── members/
│   │   │   ├── referrals/
│   │   │   └── dashboard/
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── forms/              # Componentes de formulário
│   │   └── shared/             # Reutilizáveis (Card, Modal, etc.)
│   ├── lib/
│   │   ├── api.ts              # Cliente HTTP
│   │   └── utils.ts            # Funções auxiliares
│   ├── schemas/                # Schemas Zod
│   └── styles/                 # Tailwind
```
Decisões:
- **React Query** como camada de cache e fetch.
- **Zustand/Context** para sessão.
- **Testes**: Playwright (e2e), RTL (unitários).
- RBAC simplificado via roles.

---

## 4. 🔗 Definição da API (REST - Fastify + Zod)

### Padrão de Middleware e Plugins
- **CORS restrito ao FRONTEND_URL**.
- **JWT obrigatório** para acesso autenticado.
- **Rate limiting** aplicado (plugin custom).
- **Zod** controla todos os schemas de request/response.
- **Logger** sempre ligado em dev.

### Rotas Ativas

### 🔐 Auth
**POST /api/auth/sign-in**
**GET /api/auth/verify**
_Request:_
```json
{ "email": "user@mail.com", "password": "123456" }
```
_Response:_
```json
{ "token": "jwt-token" }
```

---

### 👥 Users
**GET /api/users** → Lista de usuários (Admin)  

_Response (list):_
```json
{ "users": [{ "id": "uuid", "name": "John Doe", "email": "user@mail.com", "role": "ADMIN" }] }
```

---

### 💬 Intentions
**POST /api/intentions** → Cria intenção pública  
**GET /api/intentions** → Lista intenções (Admin)  
**PATCH /api/intentions/:id/approve** → Aprova e gera convite
**PATCH /api/intentions/:id/reject** → Rejeita intenção
_Response (create):_
```json
{ "intentionId": "uuid" }
```

---

### ✉️ Invites
**GET /api/invites/:token** → Valida token de convite  
**POST /api/invites/accept** → Completa cadastro do membro  

---

### 🤝 Referrals
**POST /api/referrals** → Cria indicação  
**GET /api/referrals** → Lista indicações enviadas e recebidas  
**PATCH /api/referrals/:id/in-progress** → Atualiza status para “in-progress”  
**PATCH /api/referrals/:id/completed** → Atualiza status para “completed” 
**PATCH /api/referrals/:id/lost** → Atualiza status para “lost”

---

### 🙏 Thanks
**POST /api/thanks** → Cria agradecimento vinculado à indicação  

---

### 📅 Meetings
**POST /api/meetings** → Cria reunião (admin)  
**GET /api/meetings** → Lista reuniões  
**POST /api/meetings/:id/check-in** → Marca presença  

---

### 💰 Payments
**GET /api/payments** → Lista pagamentos do membro  
**POST /api/payments** → Cria cobrança  
**PATCH /api/payments/:id/pay** → Atualiza status para “paid”  

---

## ⚙️ Boas Práticas e Considerações

- **Validação**: Todas as rotas usam **Zod** para schemas de entrada e saída.  
- **Autenticação**: JWT simples; middleware de role-based access controla permissões.  
- **Testes**: Jest + Supertest no backend; Playwright + RTL no frontend.  
- **Migrações**: `drizzle-kit` gera e aplica migrações versionadas.  
- **Logs**: Fastify Logger habilitado em modo de desenvolvimento.  
- **Segurança**: Variáveis sensíveis via `.env` e CORS restrito.  

---

## 🧠 Conclusão

A arquitetura proposta prioriza **modularidade, escalabilidade e clareza**.  
Com uma separação limpa entre frontend e backend, modelagem relacional consistente e uso de ferramentas modernas (Next.js 15, Fastify, Drizzle, Zod), o sistema está preparado para evoluir gradualmente, adicionando funcionalidades como WebSockets, relatórios automáticos e autenticação mais robusta quando necessário.
