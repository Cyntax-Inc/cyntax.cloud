
# Cyntax Cloud

[![Build & Push](https://github.com/Cyntax-Inc/cyntax.cloud/actions/workflows/prod.yml/badge.svg?branch=main)](https://github.com/Cyntax-Inc/cyntax.cloud/actions/workflows/prod.yml)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

The official website and client portal for **Cyntax Inc.**

Cyntax Cloud provides a centralized platform for client
support, communication, billing and account management.

**[cyntax.cloud](https://cyntax.cloud)**

## Features

- Client dashboard
- Support ticket management
- Client and support team conversations
- Ticket status and priority tracking
- Billing and payment management
- Account management
- Responsive desktop and mobile interface

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| TypeScript | Application development |
| Firebase | Authentication and data storage |
| Stripe | Payment processing |
| Postmark | Transactional email |
| Cloudflare | Network security and Turnstile |
| Docker | Containerized deployment |
| GitHub Actions | CI/CD |

## Getting Started

### Requirements

- Node.js 22
- npm
- Git
- Authorized project configuration

### Installation

```bash
git clone https://github.com/Cyntax-Inc/cyntax.cloud.git
cd cyntax.cloud
npm ci
```

Create a `.env.local` file using configuration supplied
by the project maintainer.

```bash
npm run dev
```

Open http://localhost:3000.

## Development

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | Code linting |
| `npm run test:unit` | Unit tests |

## Deployment

Cyntax Cloud uses Docker and GitHub Actions for
containerized builds and deployment.

Changes are promoted through the following branches:

- `test` — Development validation
- `qa` — Quality assurance
- `main` — Production

Public application configuration is supplied at build time.
Sensitive credentials are supplied at runtime.

## Security

Security and client privacy are core considerations
throughout development and deployment.

- Cloudflare TLS and Turnstile protection
- Non-root container execution
- Reproducible dependency installation
- Restricted CI/CD permissions
- Runtime-only server credentials

Never commit credentials, private keys, service account
files or sensitive environment configuration.

Report security concerns privately to the Cyntax team
rather than through public repository issues.

## About Cyntax Inc.

Cyntax Inc. provides software development, infrastructure
and technology services.

Visit [cyntax.cloud](https://cyntax.cloud) to learn more.

---

© Cyntax Inc. All rights reserved.
