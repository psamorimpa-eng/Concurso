# Aprova Plano

Plataforma de estudos para concursos públicos: organize matérias, metas, revisões, simulados, questões, desempenho e rotina de estudos em um só lugar — com um tutor de IA (**Aprova IA**) e trilhas gamificadas de aprendizagem.

> Construída para **custo zero**: nenhum serviço usado exige cartão de crédito, assinatura obrigatória ou cobrança automática. Todo o billing e a IA rodam em modo simulado/mock até que você decida (e configure) integrar um provedor real.

---

## Sumário

1. [Stack tecnológica](#stack-tecnológica)
2. [Estrutura de pastas](#estrutura-de-pastas)
3. [Como rodar localmente](#como-rodar-localmente)
4. [Variáveis de ambiente](#variáveis-de-ambiente)
5. [Banco de dados](#banco-de-dados)
6. [Testes](#testes)
7. [Deploy gratuito](#deploy-gratuito)
8. [PWA](#pwa)
9. [Credenciais de demonstração](#credenciais-de-demonstração)
10. [Decisões técnicas](#decisões-técnicas)
11. [Checklist — o que foi concluído](#checklist--o-que-foi-concluído)
12. [Checklist — o que falta / limitações conhecidas](#checklist--o-que-falta--limitações-conhecidas)
13. [Segurança — atenção antes de produção](#segurança--atenção-antes-de-produção)
14. [Melhorias futuras](#melhorias-futuras)
15. [Estratégia inicial de aquisição de usuários](#estratégia-inicial-de-aquisição-de-usuários)
16. [Estratégia de monetização](#estratégia-de-monetização)

---

## Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 (App Router) + React 18 + TypeScript estrito |
| Estilo | Tailwind CSS + componentes próprios (`src/components/ui`) |
| Banco de dados | PostgreSQL (Neon, Supabase ou qualquer Postgres) |
| ORM | Prisma |
| Autenticação | Auth.js (NextAuth v4) — Credentials + bcrypt |
| Validação | Zod (client e server) |
| Testes | Vitest (unitários + integração) |
| PWA | manifest.json + Service Worker próprio (sem dependências) |
| IA | Camada abstrata de provedores, com um `MockAIProvider` sem custo |
| Billing | Camada abstrata de provedores, com um `SimulatedBillingProvider` sem custo |
| Deploy sugerido | Vercel (free tier) |

Nenhuma dependência exige licença paga. Veja `package.json` para a lista completa.

## Estrutura de pastas

```
prisma/
  schema.prisma        # modelo de dados completo (todos os módulos)
  seed.ts               # dados de demonstração + contas fictícias
src/
  app/
    (marketing)/         # landing, planos, institucionais, blog, ferramentas SEO
    (auth)/               # login, registro
    app/                  # área autenticada (todos os módulos do aluno/professor)
    admin/                # painel administrativo
    api/                  # route handlers (NextAuth, exportações)
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/
    ui/                   # botão, card, input, dialog, toast, ícones... reutilizáveis
    layout/                # header, footer, sidebars, breadcrumbs
    feature/                # componentes específicos de funcionalidades
    providers/               # tema, sessão
  lib/
    domain/                # ALGORITMOS PUROS testados (repetição espaçada, ciclo,
                            # gamificação, simulador de posição, dashboard)
    auth.ts, prisma.ts, session.ts, rate-limit.ts, plan-limits.ts, nav-config.ts
  server/
    services/               # regras de negócio (uma pasta por módulo)
      ai/                    # arquitetura da Aprova IA (interface, provider, prompts,
                              # safety, usage)
      billing/                # arquitetura de billing (interface, provider simulado)
  schemas/                  # validação Zod compartilhada entre client e server
tests/
  unit/                     # testes dos algoritmos de domínio (sem banco)
  integration/               # testes que usam o Prisma Client real (precisam de DB)
```

A lógica de negócio fica em `src/server/services` (separada da interface), a
validação em `src/schemas`, e os cálculos críticos em `src/lib/domain` — puros,
sem I/O, 100% cobertos por testes.

## Como rodar localmente

**Pré-requisitos:** Node.js 18.18+ e um banco PostgreSQL (local ou gratuito na nuvem).

```bash
# 1. Instale as dependências
npm install

# 2. Copie o arquivo de ambiente e preencha DATABASE_URL e NEXTAUTH_SECRET
cp .env.example .env

# 3. Gere o cliente Prisma e sincronize o schema com o banco
npm run db:push

# 4. Popule o banco com dados de demonstração (opcional, mas recomendado)
npm run db:seed

# 5. Rode o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000`. Use uma das [contas de demonstração](#credenciais-de-demonstração) para entrar, ou crie uma conta nova em `/registro`.

### Banco de dados local sem custo

Se não quiser depender de um serviço na nuvem para desenvolver, instale o PostgreSQL localmente (`brew install postgresql`, `apt install postgresql`, ou via Docker: `docker run --name aprova-plano-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16`) e aponte `DATABASE_URL` para ele.

## Variáveis de ambiente

Veja `.env.example` para a lista completa e comentada. As obrigatórias para rodar localmente são:

- `DATABASE_URL` — string de conexão PostgreSQL
- `NEXTAUTH_SECRET` — gere com `openssl rand -base64 32`
- `NEXTAUTH_URL` — `http://localhost:3000` em desenvolvimento
- `NEXT_PUBLIC_APP_URL` — usada em metadados, sitemap e SEO

Todas as demais (billing, e-mail transacional, analytics, storage) são opcionais e têm comportamento seguro (desativado/simulado) quando não configuradas.

## Banco de dados

O schema completo está em `prisma/schema.prisma`, cobrindo todos os módulos do
prompt: concursos, plano de estudos/ciclo, sessões, revisões, questões,
simulados, flashcards, edital verticalizado, comunidade, conteúdo público,
billing, administração/auditoria, e os módulos de **Aprova IA** e
**gamificação/nivelamento**.

```bash
npm run db:push          # sincroniza o schema com o banco (bom para desenvolvimento)
npm run db:migrate       # cria uma migration versionada (recomendado antes de produção)
npm run db:migrate:deploy # aplica migrations em produção
npm run db:seed          # popula dados de demonstração (idempotente — pode rodar de novo)
npm run db:studio        # abre o Prisma Studio para inspecionar os dados
```

### Backups e retenção (documentado, ver Política de Privacidade em `/privacidade`)

Em produção, ative backups automáticos no seu provedor de Postgres (Neon e
Supabase oferecem backups diários no free tier com retenção curta, e backups
point-in-time nos planos pagos). Dados de contas excluídas são removidos em
até 30 dias, conforme a política de retenção descrita na página de privacidade.

## Testes

```bash
npm run test          # roda todos os testes uma vez
npm run test:watch    # modo watch
```

- **Testes unitários** (`tests/unit`): cobrem os algoritmos críticos e não
  dependem de banco de dados — repetição espaçada (24h/7d/30d) e SM-2 de
  flashcards, distribuição do ciclo de estudos e replanejamento por atraso,
  agregações do dashboard, simulador de posição/nota de corte, e o núcleo da
  gamificação (XP, sequência diária, teste adaptativo).
- **Testes de integração** (`tests/integration`): usam o Prisma Client real
  contra o banco configurado em `DATABASE_URL` — limites diários da Aprova IA
  por plano, isolamento de dados entre usuários, e progressão de trilha/XP.
  Criam e removem seus próprios dados a cada execução.

45 testes no total, todos passando.

## Deploy gratuito

### 1. Banco de dados (Neon ou Supabase)

Crie um projeto gratuito em [neon.tech](https://neon.tech) ou
[supabase.com](https://supabase.com) e copie a connection string para
`DATABASE_URL` (inclua `?sslmode=require`).

### 2. Aplicação (Vercel)

1. Suba o repositório para o GitHub.
2. Importe o projeto em [vercel.com](https://vercel.com) (free tier).
3. Configure as variáveis de ambiente do `.env.example` no painel da Vercel
   (no mínimo `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` e
   `NEXT_PUBLIC_APP_URL` apontando para o domínio de produção).
4. Rode as migrations contra o banco de produção antes do primeiro deploy:
   `npx prisma migrate deploy` (ou `db push` para o primeiro setup).
5. Rode o seed uma única vez se quiser dados de demonstração em produção:
   `npm run db:seed` (com `DATABASE_URL` apontando para produção).

Alternativas gratuitas à Vercel: Cloudflare Pages ou Netlify (ambas suportam
Next.js App Router; ajustes de runtime podem ser necessários).

## PWA

A aplicação é instalável (Adicionar à tela inicial) em Android, iPhone e
desktop: `public/manifest.json` define ícones, cores e atalhos; `public/sw.js`
implementa cache do app shell com estratégia network-first para navegação e
cache-first para estáticos, com fallback para `/offline` quando não há
conexão. Nenhuma biblioteca externa é usada — o Service Worker é registrado
por `src/components/pwa-register.tsx`.

## Credenciais de demonstração

Após rodar `npm run db:seed`, use qualquer uma destas contas (senha igual para todas: **`Demo@1234`**):

| E-mail | Papel | Plano |
|---|---|---|
| `admin@demo.aprovaplano.com.br` | Administrador | Premium |
| `aluno@demo.aprovaplano.com.br` | Aluno | Grátis |
| `aluno.premium@demo.aprovaplano.com.br` | Aluno | Premium |
| `professor@demo.aprovaplano.com.br` | Professor | Professor |

Os dados de demonstração incluem concurso, matérias, edital verticalizado,
plano de estudos com ciclo, sessões de estudo, revisões (pendente/atrasada/
concluída), questões com erros (caderno de erros), flashcards, um simulado
finalizado, XP/sequência de gamificação, prova anterior, nota de corte, uma
conversa de exemplo com a Aprova IA e uma turma com aluno matriculado.

## Decisões técnicas

- **Separação em camadas**: `schemas` (validação) → `server/services`
  (regras de negócio) → `app/**/actions.ts` (Server Actions, autenticação e
  chamada dos services) → componentes de UI. Os componentes nunca acessam o
  Prisma diretamente.
- **Algoritmos de domínio isolados** em `src/lib/domain`, sem nenhuma
  dependência de banco ou rede — o que permite testá-los de forma rápida e
  determinística, e reutilizá-los tanto no servidor quanto no cliente (ex: a
  calculadora de horas em `/ferramentas/calculadora-de-horas` roda o mesmo
  algoritmo de distribuição de ciclo usado no `/app/plano`).
- **Server Actions em vez de uma API REST separada**: reduz boilerplate,
  mantém tipagem end-to-end e simplifica validação (mesmo schema Zod usado no
  client para feedback imediato e no server como guarda de segurança).
- **Camadas abstratas para IA e billing**: a aplicação nunca depende
  diretamente de um provedor específico. Trocar o provedor de IA ou ativar
  cobrança real é uma mudança isolada em `src/server/services/ai` ou
  `src/server/services/billing`, sem tocar no restante do código.
- **IA em modo mock por padrão**: `MockAIProvider` gera respostas
  determinísticas e coerentes (não é lorem ipsum) para permitir testar todo o
  fluxo — chat, geração de questões, geração de imagens (SVG) — sem custo e
  sem chave de API.

## Checklist — o que foi concluído

**Estrutura e qualidade**
- [x] Next.js 14 App Router + TypeScript estrito + Tailwind, estrutura completa de pastas
- [x] Banco de dados modelado (Prisma) cobrindo todos os módulos do prompt
- [x] README detalhado, `.env.example`, scripts de migração e seed
- [x] Dados de demonstração e 4 contas fictícias
- [x] 45 testes automatizados (unitários + integração), todos passando
- [x] Lint, formatação e build de produção validados (`npm run build` sem erros)
- [x] PWA (manifest, service worker, offline parcial, instalável)
- [x] SEO técnico (metadados dinâmicos, sitemap.xml, robots.txt, Open Graph, Schema.org, breadcrumbs, FAQPage)

**Módulos principais**
- [x] Cadastro do concurso (órgão, cargo, banca, data, edital, matérias, peso, prioridade)
- [x] Plano de estudo (disponibilidade semanal, ciclo, metas, replanejamento automático por atraso)
- [x] Sessões de estudo (cronômetro e pomodoro funcionais no navegador)
- [x] Revisões (24h/7d/30d ou intervalo próprio, fila, notificações in-app, histórico)
- [x] Questões (cadastro manual, importação CSV, filtros, caderno de erros, favoritos, comentários)
- [x] Simulados (tempo, nº de questões, resultado, ranking privado, evolução por matéria)
- [x] Flashcards (criação manual, SM-2, categorias, importação CSV)
- [x] Dashboard (horas líquidas, questões, acertos, metas, atrasos, consistência)
- [x] Edital verticalizado (itens, status, percentual, prioridade, observações)
- [x] Comunidade opcional (grupos, desafios simples, sem exposição obrigatória)
- [x] Conteúdo público (central de guias com 3 artigos publicados)
- [x] Páginas institucionais: privacidade, termos, cookies, contato, ajuda, planos
- [x] Painel administrativo completo (usuários, conteúdo, banners, cupons, textos, avisos, logs)
- [x] Turmas para o plano Professor (criar turma, matricular aluno, relatório básico)

**Aprova IA**
- [x] Arquitetura de provedores (interface + `MockAIProvider`, pronta para plugar um provedor real)
- [x] Chat com modos (explicação, professor, correção, resumo, planejador, simulado oral...)
- [x] Geração de questões inéditas e imagens educativas (SVG), sempre identificadas como IA
- [x] Transformar resposta em flashcard, agendar revisão, adicionar ao caderno de erros
- [x] Histórico de conversas (renomear, arquivar, favoritar, excluir), memória controlada pelo usuário
- [x] Avaliação de respostas, denúncia de conteúdo, moderação básica
- [x] Limites diários por plano, funcionamento degradado gracioso quando desativada
- [x] Painel administrativo da IA (ativar/desativar, limites, prompts internos versionados, denúncias, métricas)

**Gamificação e nivelamento**
- [x] Onboarding de primeiro acesso com múltiplas opções de início
- [x] Teste de nivelamento adaptativo (dificuldade ajustada por acerto/erro, gerado via Aprova IA)
- [x] Trilhas de aprendizagem geradas automaticamente a partir do nivelamento
- [x] XP, nível, sequência diária com recuperação, conquistas
- [x] Desafios entre usuários (opcionais, com opção de anonimato) e ranking privado
- [x] Comparação por percentil entre usuários que consentiram explicitamente
- [x] Provas anteriores, notas de corte e simulador de posição (com cenários e distância da corte)
- [x] Modo reta final (prioridade por matéria, checklist do dia da prova, controle de ansiedade)
- [x] Avisos obrigatórios de que nivelamento/comparações/simulações são estimativas

**Segurança e privacidade**
- [x] Senhas com hash bcrypt, proteção de rotas por middleware, RBAC (aluno/professor/admin)
- [x] Validação client + server (Zod) em todos os formulários
- [x] Rate limiting em login, registro e contato
- [x] Prisma (queries parametrizadas) evita SQL injection; React escapa saída por padrão; nenhum HTML de usuário é renderizado sem sanitização
- [x] Logs de auditoria para ações administrativas
- [x] Exclusão de conta (com confirmação de senha) e exportação de dados (LGPD)
- [x] Consentimento de cookies, dados de estudo privados por padrão

## Checklist — o que falta / limitações conhecidas

Sendo transparente sobre o que foi simplificado para caber no escopo desta entrega:

- **Provedores reais de IA e pagamento não implementados** — a arquitetura está pronta (interfaces + pontos de extensão documentados), mas só o modo simulado/mock existe hoje. Ativar Stripe/Mercado Pago/Asaas ou um provedor de IA externo exige implementar as classes correspondentes em `src/server/services/billing/providers` e `src/server/services/ai/providers`.
- **Upload de arquivos para a Aprova IA** — o botão existe na interface, mas está desabilitado ("em breve"), como o próprio prompt permite ("permitir futuramente"). Requer um provedor de storage configurado.
- **Desafios entre usuários usam resultado autodeclarado** — em vez de um "duelo" em tempo real, o participante resolve as questões por fora (ex: em um simulado) e registra o resultado. Uma versão em tempo real reaproveitaria o motor de simulados.
- **Análise de provas anteriores é básica** — o cadastro existe (`ProvaAnterior`, `QuestaoProva`), mas a interface para classificar questões por assunto/incidência e comparar provas entre anos/bancas não foi construída — apenas o cadastro da prova em si.
- **Ligas semanais, missões e critérios de progressão configuráveis** não foram implementados — apenas conquistas simples. O modelo de dados (`Trilha`, `EtapaTrilha`) suporta extensão futura.
- **Analytics** usa apenas eventos internos (`EventoAnalytics` no schema, ainda não instrumentado em todas as páginas) — nenhuma integração com Umami/Plausible/PostHog foi configurada (ver `.env.example` para os campos já preparados).
- **E-mail transacional** (recuperação de senha, notificação por e-mail) não foi implementado — variável `RESEND_API_KEY` já preparada no `.env.example`.
- **Internacionalização**: todos os textos estão em português do Brasil; a estrutura (strings centralizadas por componente) facilita adicionar i18n depois, mas nenhum framework de i18n foi configurado.
- **Vulnerabilidades de dependências**: `npm audit` reporta avisos em `next`, `postcss` e `eslint-config-next`/`glob` corrigíveis apenas com upgrade de major version (Next.js 16). Antes de produção, avalie esse upgrade — ele não foi feito aqui para não introduzir mudanças de breaking change não testadas nesta entrega.

## Segurança — atenção antes de produção

1. **Gere um `NEXTAUTH_SECRET` novo e forte** (não reutilize o de desenvolvimento).
2. **Avalie o upgrade do Next.js** para a versão mais recente antes do lançamento (ver checklist acima).
3. **Rate limiting é em memória** — funciona para uma única instância. Em deploy com múltiplas instâncias/regiões, substitua por um armazenamento compartilhado (ex: Upstash Redis, também com free tier).
4. **Revise os termos proibidos e prompts internos da IA** (`/admin/ia`) antes de abrir para o público.
5. **Configure backups** no seu provedor de Postgres.

## Melhorias futuras

- Provedor de IA externo real (ex: Claude via Anthropic API) por trás da mesma interface `AIProvider`
- Integração de pagamento real (Stripe/Mercado Pago/Asaas) por trás da mesma interface `BillingProvider`
- Upload de materiais próprios (PDF/apostilas) com análise pela Aprova IA mediante consentimento
- Simulados e desafios em tempo real entre múltiplos usuários
- App mobile nativo (ou wrapper) reaproveitando a mesma API de Server Actions
- Ligas semanais, missões diárias e critérios de progressão configuráveis pelo admin
- Painel de analytics completo com funil de conversão e retenção/churn
- Notificações push via Web Push API (a infraestrutura de Service Worker já está pronta para isso)

## Estratégia inicial de aquisição de usuários

1. **SEO de cauda longa**: as páginas de ferramentas (`/ferramentas/*`) e a
   central de conteúdo (`/conteudo`) foram desenhadas para capturar buscas
   como "como montar ciclo de estudos" ou "calculadora de horas de estudo" —
   termos de alta intenção e baixa concorrência no nicho de concursos.
2. **Ferramentas gratuitas sem cadastro** (calculadora de horas) como isca:
   geram valor imediato e convertem para cadastro através de CTAs contextuais.
3. **Comunidades existentes**: grupos de Telegram/WhatsApp/Facebook de
   concurseiros costumam ser o canal mais barato de aquisição nesse nicho —
   compartilhar guias gratuitos (não o produto) nesses grupos gera tráfego
   orgânico.
4. **Programa de indicação** (estrutura de dados já prevista no billing):
   recompensar quem convida amigos com dias de Premium.
5. **Parcerias com professores/influenciadores de concursos** para o plano
   Professor — eles trazem os próprios alunos para a plataforma.

## Estratégia de monetização

1. **Freemium com limite claro**: o plano Grátis é permanentemente utilizável
   (1 concurso, cronômetro, metas, dashboard básico), mas simulados, revisões
   avançadas, flashcards e relatórios ficam no Premium — a fricção aparece
   exatamente quando o usuário já está engajado.
2. **Limites de uso da IA por plano** como segunda alavanca de conversão:
   usuários que gostam da Aprova IA esbarram no limite diário e têm um motivo
   concreto para upgrade.
3. **Plano Professor B2B2C**: cobra do professor, que traz múltiplos alunos —
   ticket médio maior e menor custo de aquisição por usuário final.
4. **Cupons e sazonalidade**: a estrutura de `Cupom` já permite campanhas
   (ex: desconto na abertura de inscrições de concursos grandes).
5. **Publicidade interna e afiliados** (estrutura de `Banner`/`Anuncio`
   pronta): cursinhos, livrarias jurídicas e apostilas são anunciantes
   naturais para o público de concurseiros, sem canibalizar a experiência do
   plano pago (anúncios podem ser desativados para assinantes).
6. **Venda de relatórios** para o plano Professor (relatórios de turma) como
   upsell adicional dentro do B2B2C.

---

_Este projeto foi gerado de acordo com o prompt mestre da plataforma "Aprova
Plano", incluindo os módulos de Aprova IA e de aprendizagem gamificada com
nivelamento adaptativo._
