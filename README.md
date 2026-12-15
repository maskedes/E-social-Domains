# EDES Domain Ecosystem

A complete, production-grade alternative DNS registrar ecosystem with custom TLDs (.msk, .kpl, .mbr, .lumina, .web, .free, .dpdns, .kg), private Certificate Authority, DNSSEC, domain marketplace, and full monitoring stack.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Caddy (HTTPS Gateway)                │
│           *.msk.edes.net → *.kpl.edes.net → etc         │
├─────────────────────────────────────────────────────────┤
│                    Nginx (Router)                       │
│              Rate limiting, SSL termination             │
├─────────────────────────────────────────────────────────┤
│              Registrar API (Node.js/Express)             │
│   Domains │ DNS │ Certs │ MFA │ Transfers │Marketplace  │
│   WHOIS │ API Keys │ DNSSEC │ Subscriptions │ Templates │
├─────────────────────────────────────────────────────────┤
│           PowerDNS (Auth) │ BIND9 (Secondary)           │
├─────────────────────────────────────────────────────────┤
│              PostgreSQL (Registry DB)                   │
├─────────────────────────────────────────────────────────┤
│   Prometheus │ Grafana │ AlertManager │ Uptime Kuma     │
└─────────────────────────────────────────────────────────┘
```

## 📋 Services

| Service | Port | Description |
|---------|------|-------------|
| **Caddy** | 80/443 | HTTPS gateway + Let's Encrypt |
| **Nginx** | 80 | Router + rate limiting |
| **Registrar API** | 3000/8053 | Core API + DoH server |
| **PowerDNS** | 53/8081 | Authoritative DNS |
| **BIND9** | 5353 | Secondary DNS |
| **PostgreSQL** | 5432 | Database |
| **Prometheus** | 9090 | Metrics collection |
| **Grafana** | 3002 | Dashboards |
| **Uptime Kuma** | 3003 | Uptime monitoring |
| **MailHog** | 8025/1025 | Email testing |
| **Backup Cron** | — | Daily backups (02:00 UTC) |
| **Expiry Cron** | — | Domain expiry handling (every 6h) |

## 🚀 Quick Start

```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env with your settings

# 2. Start all services
docker-compose up -d

# 3. Initialize the CA
docker exec registrar-api node scripts/setup-ca.js

# 4. Access the dashboard
open http://localhost/dashboard
```

## 📡 API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/docs` | Swagger/OpenAPI documentation |
| `POST /api/auth/login` | Authenticate user |
| `POST /api/auth/register` | Create account |
| `GET /api/domains` | List user domains |
| `POST /api/domains/register` | Register a domain |
| `GET /api/domains/search?q=` | Check availability |
| `POST /api/domains/:id/dns` | Add DNS record |
| `GET /api/domains/:id/dns` | List DNS records |
| `POST /api/certificates/generate` | Generate SSL cert |
| `GET /api/certificates` | List certificates |
| `POST /api/mfa/totp/setup` | Setup TOTP MFA |
| `POST /api/mfa/totp/verify` | Verify TOTP setup |
| `GET /api/mfa/status` | MFA status |
| `POST /api/transfers/initiate` | Start domain transfer |
| `POST /api/transfers/accept` | Accept transfer |
| `GET /api/transfers` | List transfers |
| `GET /api/marketplace/listings` | Browse marketplace |
| `POST /api/marketplace/list` | List domain for sale |
| `GET /api/whois/:domain` | WHOIS lookup |
| `POST /api/whois/bulk` | Bulk WHOIS (max 50) |
| `GET /api/keys` | List API keys |
| `POST /api/keys` | Create API key |
| `GET /api/dns-templates` | List DNS templates |
| `POST /api/dns-templates/apply/:id/:domain` | Apply template |
| `GET /api/subscriptions` | List subscriptions |
| `PUT /api/subscriptions/auto-renew/:id` | Toggle auto-renew |
| `GET /api/dnssec/status/:id` | DNSSEC status |
| `POST /api/dnssec/enable/:id` | Enable DNSSEC |
| `POST /api/dnssec/disable/:id` | Disable DNSSEC |
| `POST /api/dnssec/rotate/:id` | Rotate DNSSEC keys |

## 🎯 Key Features

### Custom TLDs
- **.msk** — Messaging & communication ecosystem
- **.kpl** — App development platform
- **.mbr** — Marketplace & e-commerce
- **.lumina** — Creative portfolio showcase
- **.web** — General web presence
- **.free** — Free tier domains
- **.dpdns** — Dynamic DNS service
- **.kg** — Knowledge graph & wiki

### Domain Management
- Register, search, and manage custom domains
- Full DNS record control (A, AAAA, CNAME, MX, TXT, NS, SRV, CAA)
- DNS templates (GitHub Pages, Cloudflare, Vercel, etc.)
- DNSSEC with key generation and rotation
- Domain transfer between users
- Transfer lock and privacy protection

### SSL/TLS (Private CA)
- Root → Intermediate → Leaf certificate hierarchy
- Wildcard certificate support
- Certificate revocation
- CA initialization via CLI or API
- Fullchain bundle download
- Let's Encrypt via Caddy for gateway domains

### Security
- **MFA/2FA**: TOTP (Google Authenticator), Email codes, Backup codes
- **API Keys**: Scoped, rate-limited, revocable developer keys
- **Rate Limiting**: 30r/s general, 5r/s auth, 2r/s register
- **Abuse Control**: ML-based classification
- **Helmet**: Security headers
- **CORS**: Configurable origins

### Marketplace & Billing
- Domain marketplace with Stripe escrow
- Subscription management
- Auto-renewal (free for EDES domains)
- WHOIS service with privacy protection

### Developer Tools
- **edes-cli**: Full-featured command-line tool
- **REST API**: All features accessible via HTTP
- **Swagger Docs**: Interactive API documentation
- **API Keys**: Programmatic access
- **Browser Extension**: Domain resolution in Chrome

### Infrastructure
- **Docker Compose**: 15+ services
- **Prometheus + Grafana**: Full monitoring stack
- **AlertManager**: Alerting rules for all services
- **Backup Cron**: Daily automated backups
- **Expiry Cron**: Automated domain lifecycle
- **MailHog**: Email testing in development

## 🤝 Community, Sponsors & Domain Partners

E-social-Domains welcomes contributors and organizations interested in domain infrastructure, DNS operations, registrar integrations, registry policy, abuse prevention, and documentation.

- **Contribute:** Submit a merge request with a focused change, tests, and documentation.
- **Bug reports and feature requests:** Use [GitLab Issues](https://gitlab.com/maskedes233/E-social-Domains/-/issues).
- **Maintainers:** Candidates should build a track record through reviewed contributions before requesting maintainer access.
- **Sponsors:** Infrastructure credits, DNS/registry expertise, security reviews, development funding, and operational partnerships are welcome.
- **Domain/registry partnerships:** Open an issue titled `Domain or registry partnership proposal` and include the proposed TLD/zone, responsibilities, compliance model, and support offered.

Project communication currently uses GitLab issues and merge requests. Suggested role-based email aliases include `domains@`, `partners@`, `sponsors@`, `contributors@`, `maintainers@`, and `security@`. These are **routing suggestions, not confirmed active mailboxes**; configure and test them with your email provider before publishing them as contact addresses.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SPONSORS.md](SPONSORS.md), [MAINTAINERS.md](MAINTAINERS.md), and [SECURITY.md](SECURITY.md).

## 🛠️ Development

```bash
# Install dependencies
cd backend-registrar && npm install

# Start in dev mode
npm start

# Run the CLI
node ../tools/edes-cli.js --help

# View API docs
open http://localhost:3000/api/docs

# Access the dashboard
open http://localhost/dashboard
```

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `PDNS_API_KEY` | PowerDNS API key | ✅ |
| `STRIPE_SECRET_KEY` | Stripe secret key | For billing |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | For billing |
| `SMTP_HOST` | SMTP server | For email |
| `SMTP_PORT` | SMTP port | For email |
| `SMTP_USER` | SMTP username | For email |
| `SMTP_PASS` | SMTP password | For email |
| `FIREBASE_PROJECT_ID` | Firebase project ID | For auth |
| `FIREBACK_CLIENT_EMAIL` | Firebase client email | For auth |
| `FIREBASE_PRIVATE_KEY` | Firebase private key | For auth |
| `GRAFANA_ADMIN_USER` | Grafana admin username | Optional |
| `GRAFANA_ADMIN_PASSWORD` | Grafana admin password | Optional |
| `BACKUP_DIR` | Backup directory | Optional |
| `BACKUP_RETENTION_DAYS` | Backup retention period | Optional |

## 📊 Monitoring

- **Prometheus**: Metrics at `http://localhost:9090`
- **Grafana**: Dashboards at `http://localhost:3002` (admin/admin)
- **Uptime Kuma**: Status at `http://localhost:3003`
- **AlertManager**: Alert routing (configured for email + webhook)
- **Alert Rules**: DNS, certificates, system resources, business metrics

## 🔄 Backup & Restore

```bash
# Automated backups run daily at 02:00 UTC
# Backups stored in docker volume 'backup_data'

# Manual restore
docker exec registrar-api bash /scripts/restore.sh
```

## 📝 License

This project is licensed under the **Apache License 2.0**. You may use,
modify, and redistribute the project under its terms. The license also
includes an express patent grant and conditions for redistribution.

See [LICENSE](LICENSE) for the complete terms.

SPDX-License-Identifier: Apache-2.0
