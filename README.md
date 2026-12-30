# Partituras API — Clean Architecture 100% (Robert C. Martin)

API REST em **TypeScript + NestJS + Drizzle ORM + PostgreSQL + Liquibase (YAML)** seguindo fielmente os **4 círculos concêntricos + Main Component** do livro *Clean Architecture* (Robert C. Martin).

> **Projeto irmão para comparação:** `package-by-feature-partituras` implementa exatamente a mesma API no formato mais pragmático (*Package by Feature* + Hexagonal/DDD leve).

---

## Pontos fortes desta abordagem ("100% de livro")

- **Isolamento máximo de framework e drivers:** os **3 círculos internos** (`entities/`, `use-cases/` e `interface-adapters/`) são **100% TypeScript puro** — não importam NestJS, Swagger, `class-validator`, Drizzle nem `pg`.
- **Regra da Dependência estrita:** toda seta aponta exclusivamente para dentro (`main → frameworks-and-drivers → interface-adapters → use-cases → entities`), verificada automaticamente em [src/architecture.spec.ts](src/architecture.spec.ts).
- **1 Interactor por caso de uso (SRP puro):** cada ação (`CriarPartituraInteractor`, `ExcluirCompositorInteractor`, `CalcularTotalMinutosPartituraInteractor`…) é pequena, focada e tem seu próprio `InputBoundary`.
- **Múltiplas entradas e saídas sem tocar no núcleo:** como os casos de uso falam com `OutputBoundary` (Presenters) e o `AdapterController` não conhece HTTP, plugar uma CLI, worker de fila, gRPC ou trocar NestJS por Fastify exige mexer apenas em `frameworks-and-drivers/` e `main/`.

## Trade-offs e custos reais

- **Boilerplate alto em CRUDs simples:** exige mais arquivos e mapeamentos (`Request DTO → AdapterController → InputBoundary → Interactor → OutputBoundary → Presenter → ViewModel`).
- **Composition Root verboso:** sem `@Injectable()` nos Interactors, o [src/main/app.module.ts](src/main/app.module.ts) concentra toda a cola (`useFactory`) — 364 linhas apenas para 3 tabelas.
- **Arquivos espalhados por camada:** alterar uma única feature (ex.: adicionar um campo em `Partitura`) toca arquivos distribuídos em 5 pastas diferentes.
- **Quando vale a pena:** sistemas grandes, críticos e de vida longa (anos), com regras complexas e múltiplas interfaces de entrega; para a maioria das APIs menores/CRUDs, o formato de `package-by-feature-partituras` costuma ter melhor custo-benefício.

---

## Os 4 Círculos + Main Component

```text
src/
├── entities/                 # Círculo 1 — Enterprise Business Rules (100% TS puro, zero imports externos)
├── use-cases/                # Círculo 2 — Application Business Rules (Interactors, Input/Output Boundaries, Gateways — 100% TS puro)
├── interface-adapters/       # Círculo 3 — Presenters, ViewModels e Adapter Controllers (100% TS puro, zero NestJS)
├── frameworks-and-drivers/   # Círculo 4 — NestJS HTTP, Swagger, class-validator, Drizzle ORM e pg.Pool
├── main/                     # Main Component (Cap. 26) — Composition Root que liga tudo via useFactory
└── architecture.spec.ts      # Teste automatizado que garante a Regra da Dependência em todo `npm test`
```

### Regra da Dependência (verificada via AST TypeScript em `src/architecture.spec.ts`)

Qualquer círculo externo pode depender de **qualquer círculo mais interno** (não apenas do vizinho imediato — por exemplo, `frameworks-and-drivers/database/` implementa interfaces de `use-cases/gateways/` e reconstitui `entities/` diretamente), mas **nunca** o contrário:

```text
main (Composition Root)
  └──▶ frameworks-and-drivers (web / database)
         ├──▶ interface-adapters (controllers / presenters)
         ├──▶ use-cases (interactors / boundaries / gateways)
         └──▶ entities (regras de negócio puras)
```

- **Círculo 1 (`entities/`):** entidades ricas com invariantes protegidas (`Compositor`, `Partitura`, `SessaoEstudo`, `Dificuldade`), erros de domínio e paginação. Zero dependências externas.
- **Círculo 2 (`use-cases/`):** 20 Interactors individuais, cada um implementando seu **Input Boundary**, acessando dados via **Gateway Interfaces** e entregando resultados via **Output Boundary**. Zero NestJS ou Drizzle.
- **Círculo 3 (`interface-adapters/`):** **Presenters** (implementam `OutputBoundary` e montam `ViewModel`) e **Adapter Controllers** puros (sem decorators HTTP). Zero NestJS ou Drizzle.
- **Círculo 4 (`frameworks-and-drivers/`):** detalhes substituíveis — controladores NestJS/HTTP + DTOs de validação/Swagger (`web/`) e gateways Drizzle/Postgres (`database/`), isolados entre si.
- **Main Component (`main/`):** único lugar que conhece todas as camadas para instanciar os Interactors e injetar os adapters via `useFactory`.

> **Decisão de implementação sobre `OutputBoundary` / `Presenter`:** em vez de injetar um `Presenter` com estado no construtor de um Interactor singleton (o que causaria *race condition* entre requisições HTTP simultâneas em Node.js/NestJS), o `AdapterController` instancia o `Presenter` por requisição e o passa via `execute(input, outputBoundary)`, preservando a mesma inversão de dependência com segurança de concorrência.

---

## Como rodar (Docker + Liquibase YAML)

O schema é 100% gerenciado por **Liquibase em YAML** (`db/changelog/`), usando tags agnósticas de banco (`createTable`, `addForeignKeyConstraint`, `createIndex`).

```bash
# 1. Subir o PostgreSQL
npm run db:up

# 2. Aplicar os changesets do Liquibase
npm run db:migrate

# 3. Rodar a API em modo dev (Swagger em http://localhost:3000/docs)
npm run start:dev
```

## Testes e build

```bash
npm run typecheck
npm test
npm run build
```
