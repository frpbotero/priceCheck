# 🛒 PriceCheck — Inteligência e Monitoramento de Preços da Cesta Básica

O **PriceCheck** é uma plataforma completa projetada para monitorar, analisar e otimizar os preços da cesta básica nas principais redes de supermercados de Manaus/AM. A solução combina uma aplicação mobile-first para o consumidor final com um pipeline automatizado de inteligência de dados que coleta e processa informações públicas diretamente do portal **Busca Preço da SEFAZ-AM**.

---

## 🏗️ Arquitetura da Solução

O projeto é estruturado em um monorepo que orquestra três serviços principais de forma isolada e conteinerizada:

```mermaid
graph TD
    %% Componentes
    Front["Frontend (React + Vite)"]
    Back["Backend API (NestJS)"]
    Supa["Supabase Cloud (Auth & DB)"]
    Monitor["Price Monitor (Python / FastAPI)"]
    LocalDB[("PostgreSQL Local")]
    SEFAZ["Portal SEFAZ-AM (Busca Preço)"]

    %% Relações
    Front -->|Rest API / JWT| Back
    Front -->|Autenticação| Supa
    Back -->|Supabase JS Client| Supa
    Monitor -->|Ingestão de Preços| LocalDB
    Monitor -.->|Busca Preços (Scraping/API)| SEFAZ

    %% Estilos
    style Front fill:#23272f,stroke:#14b8a6,stroke-width:2px,color:#fff
    style Back fill:#23272f,stroke:#e0234e,stroke-width:2px,color:#fff
    style Supa fill:#1c1c1c,stroke:#3ecf8e,stroke-width:2px,color:#fff
    style Monitor fill:#23272f,stroke:#306998,stroke-width:2px,color:#fff
    style LocalDB fill:#1c1c1c,stroke:#336791,stroke-width:2px,color:#fff
    style SEFAZ fill:#1c1c1c,stroke:#f59e0b,stroke-width:2px,color:#fff
```

1. **`frontend`**: Single Page Application (SPA) responsiva e *mobile-first* construída com **React + TypeScript + Vite + Tailwind CSS**. Utiliza o SDK do **Supabase** para fluxos de autenticação direta no lado do cliente.
2. **`backend`**: API Gateway e regras de negócio estruturadas em **NestJS (TypeScript)**. Gerencia a persistência no **Supabase Cloud (Postgres)**, gerencia listas de compras de usuários, mapeia lojas físicas e faz auditoria de economia.
3. **`price-monitor`**: Microserviço em **Python 3.12 (FastAPI + SQLAlchemy + PostgreSQL + APScheduler)** rodando sob os princípios de *Clean Architecture*. Responsável pela extração diária, normalização com lógica difusa (*fuzzy matching*) e armazenamento histórico dos preços dos produtos da cesta básica.

---

## 🚀 Funcionalidades Atuais

### 📱 Frontend (SPA Mobile-First)
*   **Autenticação Segura**: Registro, login e logout com integração direta ao Supabase Auth.
*   **Catálogo de Produtos**: Visualização e busca rápida de produtos de cesta básica.
*   **Leitor de Código de Barras**: Integração simulada de scanner para identificação instantânea de produtos.
*   **Listas de Compras Inteligentes**: Criação de listas personalizadas com substituição sugerida de itens para maximizar a economia.

### 🔌 Backend (API NestJS)
*   **Segurança integrada**: Validação de JWT Supabase via guards customizados.
*   **Gestão de Listas de Compras**: Endpoints para CRUD completo de listas, itens, trocas de itens (*swap*) e cálculo automático de economia histórica e mensal.
*   **Mapeamento de Lojas**: Exposição geográfica e dados estruturados de filiais e redes parceiras.
*   **Conformidade com LGPD**: Endpoint dedicado de deleção definitiva de conta (`DELETE /account`).

### 🐍 Monitor de Preços (Python Microservice)
*   **Agendamento Diário**: Um executor APScheduler configurado para rodar todas as noites às **02:00 AM** (`0 2 * * *`).
*   **Engine de Normalização de Redes**: Mapeamento inteligente de nomes brutos de estabelecimentos da SEFAZ para as 8 redes canônicas de Manaus (**DB, Nova Era, Atacadão, Baratão da Carne, Vitória, Veneza, Rodrigues, Carrefour**), usando algoritmos de distância Levenshtein (`rapidfuzz`).
*   **Histórico Append-Only**: Garantia arquitetural de que o histórico de preços nunca é sobrescrito ou apagado (imutabilidade temporal).
*   **Observabilidade nativa**: Exposição de status em `/health` e telemetria de coleta via `/metrics` (Prometheus).

---

## 🛠️ Como Executar a Stack Completa

### Pré-requisitos
*   **Docker** e **Docker Compose** instalados.
*   Instância/projeto configurado no **Supabase Cloud**.

### Configuração de Ambiente
1.  Na **raiz do projeto**, crie o arquivo `.env`:
    ```bash
    cp .env.example .env
    ```
    Preencha com a URL do seu Supabase (`VITE_SUPABASE_URL`) e a Anon Key (`VITE_SUPABASE_ANON_KEY`).

2.  No diretório **`backend`**, crie seu `.env`:
    ```bash
    cp backend/.env.example backend/.env
    ```
    Preencha com as chaves privadas do Supabase (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_JWT_SECRET`).

3.  No diretório **`price-monitor`**, crie seu `.env`:
    ```bash
    cp price-monitor/.env.example price-monitor/.env
    ```
    Preencha a variável `API_KEY` para autenticação entre serviços.

### Inicialização
Execute o comando abaixo na raiz para construir e inicializar todos os containers (React, NestJS, FastAPI e PostgreSQL local):

```bash
docker compose up --build
```

Acesse os serviços locais nos seguintes endereços:
*   **Frontend**: `http://localhost:3000`
*   **Backend API**: `http://localhost:3001`
*   **Price Monitor API**: `http://localhost:8000`

---

## 🔮 Próximos Passos & Pipeline de Dados

Os próximos passos focam na maturidade do pipeline de dados, unificação de persistência e viabilização de inteligência artificial sobre os dados históricos.

```mermaid
flowchart LR
    SEFAZ[Portal SEFAZ-AM] -->|1. Crawler / Scraping| PM[Price Monitor]
    PM -->|2. Pipeline de Tratamento| Normalization{Limpeza & Normalização}
    Normalization -->|Outliers / Unidades / Redes| Ingestion[Estruturação Padrão]
    Ingestion -->|3. Ingestão Centralizada| SupaDB[(Supabase PostgreSQL)]
    SupaDB -->|4. Dataset Histórico| ML[Modelos de IA / ML]
    
    subgraph Modelos ML
        ML --> Pred[Predição de Valor]
        ML --> Trend[Análise de Tendência]
        ML --> Rec[Recomendação Personalizada]
    end
```

### 1. Integração Centralizada com o Supabase Database
*   **Objetivo**: Migrar e sincronizar os dados do banco de dados relacional local do `price-monitor` diretamente para o **Supabase PostgreSQL**.
*   **Ação**: Unificar o schema do catálogo de produtos e de histórico de preços em tabelas globais no Supabase. Isso permitirá que o backend NestJS acesse os dados consolidados e em tempo real sem a necessidade de APIs intermediárias complexas ou sincronizações offline por lote.

### 2. Implementação do Crawler Automatizado (SEFAZ-AM)
*   **Objetivo**: Concluir a implementação da classe `BuscaPrecoClient` no Python Monitor.
*   **Ação**: Implementar o scraping do portal Busca Preço (`https://buscapreco.sefaz.am.gov.br`) mapeado no Discovery Técnico:
    *   Fazer requisições `POST` stateless diretas no endpoint de paginação `/item/grupo/page/{PAGE_NUMBER}`.
    *   Adotar a estratégia **Stop-on-Empty** para otimizar requisições e evitar sobrecarga de consultas.
    *   Rotacionar `User-Agents` e implementar *throttling* (atraso de 1s a 1.5s por requisição) para respeitar os limites de tráfego do portal.

### 3. Pipeline de Tratamento e Ingestão de Dados Organizados
Após a extração bruta do HTML do portal da SEFAZ, os dados passarão por uma esteira rigorosa de transformação (*ETL*) antes de serem persistidos no Supabase:
*   **Filtro de Ruído & Unidades**: Filtragem para associar corretamente os produtos às suas apresentações (ex: descartar ofertas de 1kg ao analisar um produto cadastrado como 5kg).
*   **Tratamento de Outliers**: Algoritmos estatísticos para detectar e descartar preços aberrantes lançados incorretamente no portal fiscal.
*   **Normalização Fina**: Padronização dos endereços e nomes de estabelecimentos associando filiais específicas a coordenadas geográficas e redes canônicas.

### 4. Padrão de Ingestão para Treinamento de Modelos de IA
Os dados serão estruturados e versionados seguindo um layout tabular padronizado, otimizado para o consumo direto de bibliotecas de Machine Learning (como Scikit-Learn, XGBoost ou PyTorch) para alimentar três frentes preditivas:

#### A. Predição de Valor (Price Forecasting)
*   **Finalidade**: Antecipar o preço futuro de produtos específicos da cesta básica.
*   **Modelagem**: Regressão baseada em séries temporais (considerando sazonalidade de safras, dia da semana, variações inflacionárias e histórico recente de preços de cada rede).

#### B. Análise de Tendência (Trend & Shift Detection)
*   **Finalidade**: Identificar qual direção o mercado está seguindo.
*   **Modelagem**: Detecção de desvios e tendências de alta ou baixa de preços por categoria de alimentos, ajudando a apontar quais redes de supermercado reagem primeiro às variações de custo e quais categorias estão sofrendo maior pressão inflacionária.

#### C. Sistema de Recomendação (Smart Shopping List)
*   **Finalidade**: Sugerir produtos alternativos ou otimização de rotas de compra para os usuários.
*   **Modelagem**: Filtro colaborativo e algoritmos de otimização combinatória para propor a substituição de marcas de alimentos por similares mais baratas ou recomendar a divisão ideal da lista de compras entre diferentes supermercados para garantir a maior economia global possível.
