# E-social-Domains (World Identity Platform)

This project provides a modular architecture for managing domains, separated into four distinct layers for redundancy, scalability, and real-world compliance.

## 📁 Architecture Overview

| Layer | Responsibility | Technology |
| :--- | :--- | :--- |
| **Registry** | Domain Database | PostgreSQL |
| **Registrar** | Business Logic | Node.js (Express) |
| **DNS** | External Record Sync | Cloudflare API / PowerDNS |
| **Dashboard** | User Interface | React (Vite) |

## 🚀 Getting Started

### 1. Registry (Database)
- Located in `backend-registrar/schema.sql`.
- Run the SQL script in your PostgreSQL instance to create the necessary tables.

### 2. Registrar (Backend)
- Located in `backend-registrar/`.
- Configure your `.env` file based on `.env.example`.
- Run `npm install` and then `node index.js`.

### 3. Dashboard (Frontend)
- Located in `lite-marketplace/frontend-v2/`.
- Connects to the Registrar API via `axios`.
- Run `npm run dev` to start the development server.

## 🛠️ Key Features
- **Redundancy**: Architecture supports multiple DNS providers.
- **Audit Logging**: Every DNS change is tracked in the Registry.
- **Real-world Sync**: Integration with Cloudflare for live domain management.
- **Free Domains**: Supports registration of permanent free domains.


## 🤝 Community, Sponsors & Domain Partners

E-social-Domains welcomes contributors and organizations interested in domain infrastructure, DNS operations, registrar integrations, registry policy, abuse prevention, and documentation.

- **Contribute:** Submit a merge request with a focused change, tests, and documentation.
- **Bug reports and feature requests:** Use [GitLab Issues](https://gitlab.com/maskedes233/E-social-Domains/-/issues).
- **Maintainers:** Candidates should build a track record through reviewed contributions before requesting maintainer access.
- **Sponsors:** Infrastructure credits, DNS/registry expertise, security reviews, development funding, and operational partnerships are welcome.
- **Domain/registry partnerships:** Open an issue titled `Domain or registry partnership proposal` and include the proposed TLD/zone, responsibilities, compliance model, and support offered.

Project communication currently uses GitLab issues and merge requests. Suggested role-based email aliases include `domains@`, `partners@`, `sponsors@`, `contributors@`, `maintainers@`, and `security@`. These are **routing suggestions, not confirmed active mailboxes**; configure and test them with your email provider before publishing them as contact addresses.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SPONSORS.md](SPONSORS.md), [MAINTAINERS.md](MAINTAINERS.md), and [SECURITY.md](SECURITY.md).


## 📄 License

This project is licensed under the **Apache License 2.0**. You may use,
modify, and redistribute the project under its terms. The license also
includes an express patent grant and conditions for redistribution.

See [LICENSE](LICENSE) for the complete terms.

SPDX-License-Identifier: Apache-2.0
