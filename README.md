<div align="center">

TradPro · Dextrading

A modern multi-chain workspace for DEX intelligence, wallet discovery, token research, and data-driven trading workflows.



Repository · Preview · Report an Issue

</div>

[!IMPORTANT]TradPro is under active development. Features, routes, integrations, data contracts, and UI behavior may change without notice. The current repository contains a substantial product foundation, but it should not yet be treated as production-ready financial software.

[!CAUTION]This project is provided for research and development purposes. It is not financial advice. Do not connect wallets containing meaningful funds or execute real trades until the relevant integrations have been reviewed, tested, and independently audited.

Table of Contents

Overview

Product Direction

Current Codebase Foundations

Technology Stack

Architecture

Project Structure

Getting Started

Environment Configuration

Available Scripts

Docker

Roadmap

Contributing

Security

Deployment

License

Overview

TradPro—presented in the application as Dextrading—is an evolving crypto analytics frontend focused on helping users explore decentralized markets through wallet activity, token data, visual analytics, and multi-chain research tools.

The codebase is designed as a modular Next.js application with dedicated feature areas for wallets, tokens, swaps, dashboards, notifications, tables, charts, authentication, and reusable UI primitives. It also includes several Web3 providers and wallet libraries, making it a strong foundation for a richer trading-intelligence product.

Core goals

Turn fragmented on-chain data into understandable trading insights.

Help users discover tokens, wallets, and market activity more efficiently.

Provide reusable dashboards and visualizations for research workflows.

Support multiple blockchain ecosystems from one consistent interface.

Keep product features modular so the platform can evolve rapidly.

Product Direction

The long-term direction of TradPro includes:

Smart-wallet discovery — identify and study high-performing or notable wallets.

Wallet monitoring — follow selected addresses and surface relevant activity.

Token intelligence — inspect token pages, market signals, security context, and related metrics.

Multi-chain research — build a consistent experience across networks such as Solana, Ethereum, Base, Arbitrum, Optimism, TON, and Tron.

Trading visualizations — use interactive charts and data tables to make market information easier to analyze.

Swap and wallet workflows — connect supported wallets and prepare safe, transparent transaction experiences.

Watchlists and notifications — let users organize assets and receive meaningful updates.

Strategy research — explore ideas around smart-money tracking and trader behavior without presenting automated results as guaranteed outcomes.

Some of these areas already have folders, components, state stores, or dependencies in the repository; others remain incomplete or are being redesigned.

Current Codebase Foundations

The repository currently includes foundations for:

Next.js App Router pages and dynamic token routes.

Feature modules for wallet connection, followed wallets, token views, swap experiences, dashboards, news, notifications, tables, headers, and footers.

Reusable interface components such as accordions, autocomplete, breadcrumbs, loading states, paywalls, tabs, time-frame controls, and network selectors.

Centralized state for the active header, global UI state, loading, users, token chains, and watchlists.

HTTP service modules and authentication-related services.

Data visualization through Chart.js, Recharts, D3, TradingView widgets, and lightweight chart tooling.

Form handling and validation with React Hook Form and Zod.

Server-state management with TanStack Query.

Web3 support across Solana and EVM-compatible ecosystems.

SEO generation through next-sitemap.

Containerized local or production builds with Docker and Docker Compose.

Technology Stack

Area

Technologies

Framework

Next.js 14, React 18, TypeScript

Styling

Tailwind CSS, Sass, MUI, Emotion, Radix UI

State

Zustand, TanStack Query

Forms

React Hook Form, Zod

Networking

Axios, service-layer modules

Charts

Chart.js, Recharts, D3, TradingView widgets, lightweight charts

Animation

Framer Motion

Authentication

NextAuth and custom auth services

Solana

@solana/web3.js, wallet adapters, SPL Token

EVM/Web3

ethers, viem, wagmi, Web3Modal, WalletConnect

Persistence

LocalForage and browser storage utilities

Analytics & SEO

Microsoft Clarity, Next metadata, next-sitemap

Delivery

Docker, Docker Compose, Vercel-compatible build

Architecture

flowchart LR
    U[User] --> A[Next.js App Router]
    A --> L[Layouts and Shared UI]
    A --> F[Feature Modules]
    F --> Q[TanStack Query]
    F --> Z[Zustand Stores]
    F --> W[Wallet and Web3 Providers]
    Q --> S[HTTP Service Layer]
    S --> X[External APIs / Backend Services]
    W --> B[Blockchain Networks]
    F --> C[Charts and Data Tables]

The project separates route composition, reusable presentation components, domain features, shared state, providers, services, and utility functions. This structure is intended to keep blockchain-specific integrations isolated from the user-interface layer wherever possible.

Project Structure

TradPro/
├── app/                  # App Router pages, layouts, metadata, errors, token routes
├── components/
│   ├── common/           # Shared UI primitives and utility components
│   ├── features/         # Wallet, token, swap, dashboard, news, and other domains
│   └── layout/           # Header, footer, loading, sections, network selection
├── config/               # Application and integration configuration
├── hooks/                # Reusable React hooks
├── lib/                  # Shared libraries and provider helpers
├── providers/            # App-level context and Web3 providers
├── public/               # Static assets
├── services/             # HTTP and authentication services
├── store/                # Zustand stores by domain
├── types/                # Shared TypeScript types
├── utils/                # Formatting and general utility functions
├── Dockerfile
├── docker-compose.yml
├── next-sitemap.config.js
├── tailwind.config.ts
└── package.json

Getting Started

Prerequisites

Node.js 18 or newer

npm 9 or newer

Git

Docker Desktop, only when using the container workflow

Installation

git clone https://github.com/Aihan-2005/TradPro.git
cd TradPro
npm install

Run the development server

npm run dev

Open http://localhost:3000 in your browser.

Create a production build

npm run build
npm run start

Environment Configuration

The repository does not currently include a complete public .env.example. Create .env.local manually before connecting API, analytics, authentication, or wallet services:

# Public application URL used by metadata and canonical links
NEXT_PUBLIC_BASE_URL_SEVEN=http://localhost:3000

# Add backend URLs, analytics IDs, authentication secrets,
# RPC endpoints, and wallet-provider keys required by your branch.
# Never commit real secret values.

Because integrations are still evolving, inspect config/, services/, and provider files for the variables required by the branch you are running.

Available Scripts

Command

Description

npm run dev

Start the local Next.js development server

npm run build

Create an optimized production build

npm run start

Start the production server

npm run analyze

Build with bundle analysis enabled

npm run lint

Run the configured Next.js lint command

npm run clean

Remove the local .next build directory on Windows

npm run postbuild

Generate sitemap assets with next-sitemap

Docker

Docker Compose

docker compose up --build

Docker only

docker build -t tradpro .
docker run --rm -p 3000:3000 --env-file .env.local tradpro

The exact environment requirements depend on which external services are enabled.

Roadmap

Product

Establish modular feature, service, provider, and state layers.

Add foundations for token pages, followed wallets, swap UI, and wallet connection.

Add multiple charting and Web3 integration libraries.

Stabilize the home and dashboard experiences.

Finalize token detail data contracts and loading/error states.

Complete wallet tracking and notification workflows.

Harden watchlists and user persistence.

Complete swap quoting, transaction review, and failure recovery.

Add clear network capability indicators.

Improve accessibility, responsive behavior, and keyboard navigation.

Engineering

Publish a verified .env.example.

Add unit and integration tests for critical modules.

Add end-to-end tests for authentication, wallet connection, and token flows.

Introduce stricter CI checks for linting, type safety, and builds.

Document API contracts and error formats.

Add dependency and secret-scanning workflows.

Complete performance and bundle-size budgets.

Perform an independent security review before real-fund usage.

Contributing

Contributions are welcome while the project is evolving.

Fork the repository.

Create a focused branch:

git checkout -b feat/short-description

Install dependencies and run the project locally.

Keep changes scoped and document behavior changes.

Run the available checks before committing:

npm run lint
npm run build

Commit using a clear message:

git commit -m "feat: add wallet activity filter"

Push the branch and open a pull request.

Please avoid mixing large refactors with unrelated product changes in the same pull request.

Security

Never commit private keys, seed phrases, access tokens, RPC secrets, or production credentials.

Treat all wallet addresses and transaction payloads as untrusted input.

Validate network, token, amount, slippage, and destination data before any transaction request.

Do not rely on frontend checks as the only security boundary.

Review third-party wallet and analytics dependencies before production use.

Report sensitive issues privately rather than opening a public issue with exploit details.

Deployment

A public preview is linked at:

https://trad-pro.vercel.app

For a Vercel deployment, configure all required environment variables in the project settings before building. For self-hosted deployment, use the production scripts or Docker workflow and place the application behind HTTPS.

License

No open-source license has been published in the repository at this time. Until a license is added, the source code remains under the copyright holder's default rights and should not be redistributed or reused beyond what applicable law permits.

<div align="center">

Built and maintained by Aihan-2005.

Research carefully. Verify everything. Never risk funds you cannot afford to lose.

</div>
