# 🩺 Pulsecheck

<div align="center">

**Stop checking 5 dashboards. Get one AI summary.**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

*Pulsecheck connects to your data sources and uses AI to tell you what's happening — in plain English.*

</div>

---

## 🎬 Demo

```
$ npx pulsecheck

🩺 Pulsecheck: Starting Health Check...
⏳ [Supabase] Fetching database stats...
✅ [Supabase] 15 active users
⏳ [Stripe] Fetching revenue metrics...
✅ [Stripe] MRR: $49.00
⏳ [Vercel] Fetching deployment status...
✅ [Vercel] Last deploy: READY
⚠️ [GA4] Skipped (no credentials)

🧠 AI Analyst is thinking...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 📉 Daily Health Check
*  Growth is flat: 0 new users in 24h. Acquisition is stalled.
*  MRR is $49 with only 2 subscribers. You need 10x growth.
*  Deployment is healthy. No build errors detected.
*  Retention is excellent (93%), but the base is too small.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 💡 Why Pulsecheck?

| Problem | Solution |
| --- | --- |
| 😩 **Dashboard Fatigue** | One command, one summary |
| 📊 **Data Overload** | AI tells you what *matters* |
| 🔀 **Fragmented Tools** | 6 integrations in one place |
| 💸 **Expensive Monitoring** | Open source, BYOK (free) |

---

## ⚡ Quick Start

```bash
# Clone
git clone https://github.com/waynedwkim/pulsecheck.git
cd pulsecheck

# Install
npm install

# Configure
cp .env.example .env  # Add your API keys

# Run
npm start
```

---

## 🔌 Supported Integrations

| Integration | What it tracks | Required Env Var |
| --- | --- | --- |
| **Supabase** | Users, Activity | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| **Google Analytics** | Traffic, Sessions | `GA_PROPERTY_ID` + `service-account.json` |
| **Vercel** | Deployments, Errors | `VERCEL_TOKEN`, `VERCEL_PROJECT_ID` |
| **Stripe** | MRR, Subscribers, Churn | `STRIPE_SECRET_KEY` |
| **Paddle** | MRR, Subscribers, Revenue | `PADDLE_API_KEY` |
| **PostHog** | Events, Users, Funnels | `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID` |

> 💡 **Only configure what you use.** Pulsecheck gracefully skips unconfigured integrations.

---

## 🤖 Automation (GitHub Actions)

Run Pulsecheck every morning automatically:

1. Push this repo to GitHub
2. Go to **Settings → Secrets → Actions**
3. Add your API keys as secrets
4. The included workflow runs daily at 9:00 AM UTC

---

## 🛠 Configuration

Create a `.env` file:

```env
# AI (Required)
OPENAI_API_KEY=sk-...

# Database
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Analytics
GA_PROPERTY_ID=123456789

# Deployment
VERCEL_TOKEN=xxx
VERCEL_PROJECT_ID=prj_xxx

# Revenue (choose one)
STRIPE_SECRET_KEY=sk_live_xxx
PADDLE_API_KEY=pdl_xxx

# Product Analytics
POSTHOG_API_KEY=phc_xxx
POSTHOG_PROJECT_ID=12345
```

---

## 🤝 Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Adding a new integration:**
1. Create `src/plugins/your-plugin.ts` implementing the `Plugin` interface
2. Import and call it in `src/index.ts`
3. Update README and `.env.example`
4. Submit a PR!

---

## 📄 License

MIT © 2026 — Made with 🖤 for indie hackers who hate dashboards.
