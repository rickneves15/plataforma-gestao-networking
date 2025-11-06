# 🧩 Documento de Arquitetura  
## Plataforma de Gestão para Grupos de Networking  

### 📘 Visão Geral

A **Plataforma de Gestão para Grupos de Networking** tem como objetivo digitalizar e otimizar a gestão de grupos voltados à geração de negócios, substituindo planilhas e controles manuais por uma solução centralizada.  
O sistema será composto por dois serviços independentes — **Frontend (Next.js 15)** e **Backend (Fastify)** — comunicando-se via **API REST** sobre HTTP, com banco de dados **PostgreSQL** gerenciado pelo **Drizzle ORM**.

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
  end

  UI --> APIClient
  APIClient -->|HTTP REST| Routes
  Routes --> Services
  Services --> ORM
  ORM --> DB
```

**Justificativas**
- Separar os serviços aumenta a escalabilidade e permite deploys independentes.  
- O uso de **Fastify** garante alta performance e facilidade de integração com Zod para validação.  
- O **Next.js 15 App Router** oferece SSR/SSG e server actions para otimizar performance no frontend.  
- Comunicação direta via HTTP simplifica desenvolvimento local.

---

## 2. 🗄️ Modelo de Dados (PostgreSQL + Drizzle ORM)

**Padrões**
- Todos os `id` usam **UUID v7**.  
- Campos de auditoria: `created_at`, `updated_at`, `deleted_at`.  
- Uso de **drizzle-kit** para migrações e schemas TypeScript.  

### 🧱 Principais Entidades

#### 1. `intentions`
Formulário público de intenção de participação.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador da intenção |
| name | text | Nome completo |
| email | text | E-mail do candidato |
| phone | text | Telefone |
| message | text | Mensagem opcional |
| status | enum('pending','approved','rejected') | Situação atual |
| created_at | timestamp | Data de criação |

---

#### 2. `invites`
Gerados após aprovação de intenção.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador do convite |
| intention_id | uuid | FK → intentions.id |
| token | text | Token único de acesso |
| expires_at | timestamp | Expiração do convite |
| used | boolean | Indica se o token foi usado |

---

#### 3. `members`
Membros ativos da rede.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador do membro |
| name | text | Nome |
| email | text | E-mail |
| phone | text | Telefone |
| company | text | Empresa |
| role | text | Cargo |
| password_hash | text | Senha criptografada |
| type | enum('ADMIN','MEMBER') | Papel do membro |
| status | enum('active','inactive') | Status |
| created_at / updated_at | timestamp | Auditoria |

---

#### 4. `referrals`
Indicações de negócios entre membros.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador |
| from_member_id | uuid | FK → members.id |
| to_member_id | uuid | FK → members.id |
| description | text | Descrição da indicação |
| status | enum('new','in_progress','completed','lost') | Estado |
| created_at | timestamp | Data de criação |

---

#### 5. `thanks`
Registro de agradecimentos ("obrigados") vinculados a indicações finalizadas.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador |
| referral_id | uuid | FK → referrals.id |
| message | text | Mensagem de agradecimento |
| created_at | timestamp | Data |

---

#### 6. `meetings`
Controle de reuniões.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador |
| type | enum('group','one_on_one') | Tipo |
| date | date | Data da reunião |
| description | text | Descrição |

---

#### 7. `meeting_attendance`
Histórico de presença em reuniões.

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador |
| meeting_id | uuid | FK → meetings.id |
| member_id | uuid | FK → members.id |
| present | boolean | Presença registrada |

---

#### 8. `payments`
Controle financeiro (mensalidades).

| Campo | Tipo | Descrição |
|-------|------|------------|
| id | uuid | Identificador |
| member_id | uuid | FK → members.id |
| amount | numeric | Valor |
| due_date | date | Vencimento |
| status | enum('pending','paid','overdue') | Situação |
| paid_at | timestamp | Data de pagamento |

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
│   ├── hooks/
│   │   ├── use-auth.ts         # Hook de autenticação
│   │   └── use-toast.ts        # Notificações
│   ├── lib/
│   │   ├── api.ts              # Cliente HTTP
│   │   └── utils.ts            # Funções auxiliares
│   ├── schemas/                # Schemas Zod
│   └── styles/                 # Tailwind
```

**Principais Decisões**
- Uso de **React Query** para cache e revalidação de dados.  
- **Zustand** e **Context API** para gerenciamento de sessão e papel do usuário.  
- **Playwright** para testes e2e e **React Testing Library** para unitários.  
- **shadcn/ui** para consistência visual.  
- RBAC simples baseado em roles para controle de acesso nas rotas.

---

## 4. 🔗 Definição da API (REST - Fastify + Zod)

Todas as rotas retornam `application/json`.  
Autenticação via **JWT** (Bearer Token).  
Erros e respostas seguem padrão consistente.

---

### 🔐 Auth
**POST /api/auth/sign-in**  
_Request:_
```json
{ "email": "user@mail.com", "password": "123456" }
```
_Response:_
```json
{ "token": "jwt-token" }
```

---

### 👥 Members
**GET /api/members** → Lista de membros  
**POST /api/members** → Cria membro (Admin)  
**PATCH /api/members/:id/approve** → Aprova membro pendente  

_Response (list):_
```json
{ "success": true, "data": [{ "id": "uuid", "name": "John Doe" }] }
```

---

### 💬 Intentions
**POST /api/intentions** → Cria intenção pública  
**GET /api/intentions** → Lista intenções (Admin)  
**PATCH /api/intentions/:id/approve** → Aprova e gera convite  
_Response (create):_
```json
{ "id": "uuid" }
```

---

### ✉️ Invites
**GET /api/invites/:token** → Valida token de convite  
**POST /api/invites/accept** → Completa cadastro do membro  

---

### 🤝 Referrals
**POST /api/referrals** → Cria indicação  
**GET /api/referrals** → Lista indicações enviadas e recebidas  
**PATCH /api/referrals/:id/status** → Atualiza status da indicação  

---

### 🙏 Thanks
**POST /api/thanks** → Cria agradecimento vinculado à indicação  
**GET /api/thanks** → Lista “obrigados” por membro  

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

### 📊 Dashboard
**GET /api/dashboard**
_Response:_
```json
{
  "success": true,
  "data": {
    "active_members": 45,
    "monthly_referrals": 12,
    "monthly_thanks": 8
  }
}
```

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
