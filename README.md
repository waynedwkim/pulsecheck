# 🩺 Pulsecheck

> **"Is my SaaS alive or dead?"** — Get a daily AI-powered health briefing.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Pulsecheck connects to your data sources (Supabase, GA4, Vercel, Stripe) and uses AI to tell you what's happening — in plain English.

## ⚡ Quick Start

```bash
git clone https://github.com/waynedwkim/pulsecheck.git
cd pulsecheck
npm install
cp .env.example .env  # Fill in your keys
npm start
```

## 🔌 Supported Integrations

| Integration | What it tracks | Required Env Var |
| --- | --- | --- |
| **Supabase** | Users, Activity | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| **Google Analytics** | Traffic, Sessions | `GA_PROPERTY_ID` + `service-account.json` |
| **Vercel** | Deployments, Errors | `VERCEL_TOKEN`, `VERCEL_PROJECT_ID` |
| **Stripe** | MRR, Subscribers, Churn | `STRIPE_SECRET_KEY` |
| **Paddle** | MRR, Subscribers, Revenue | `PADDLE_API_KEY` |
| **PostHog** | Events, Users, Funnels | `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID` |

> 💡 You only need to configure the integrations you use. Pulsecheck skips unconfigured ones.

## 📊 Example Output

```
🩺 Pulsecheck: Starting Health Check...
⏳ [Supabase] Fetching database stats...
✅ [Supabase] 15 active users
⏳ [Vercel] Fetching deployment status...
✅ [Vercel] Last deploy: READY
⏳ [Stripe] Fetching revenue metrics...
✅ [Stripe] MRR: $49.00

🧠 AI Analyst is thinking...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 📉 Daily Health Check
*   MRR is $49 with only 2 subscribers. You need 10x growth to be sustainable.
*   15 active users but 0 new signups today. Acquisition is stalled.
*   Deployment is healthy (READY). No build errors.
*   No payment failures this week. Revenue is stable but tiny.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 🤖 Automation (GitHub Actions)

Run Pulsecheck every morning automatically:

1. Push this repo to GitHub
2. Go to **Settings → Secrets → Actions**
3. Add your API keys as secrets
4. The included workflow runs daily at 9:00 AM UTC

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

# Revenue
STRIPE_SECRET_KEY=sk_live_xxx
```

## 🤝 Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Adding a new integration:**
1. Create `src/plugins/your-plugin.ts` implementing the `Plugin` interface
2. Import and call it in `src/index.ts`
3. Update README and `.env.example`

## 📄 License

MIT © 2026
