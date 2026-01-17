# 🩺 Pulsecheck

> **"Is my SaaS alive or dead?"** — Get a daily briefing without logging into 5 dashboards.

Pulsecheck is an AI-powered CLI tool that fetches your metrics from Supabase, Google Analytics, and more, then uses an LLM to tell you what's actually going on — in plain English.

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/pulsecheck.git
cd pulsecheck

# Install
npm install

# Configure (copy and fill in your keys)
cp .env.example .env

# Run
npm start
```

## ⚙️ Configuration

Create a `.env` file with the following:

```env
# Required
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Google Analytics (Optional)
GA_PROPERTY_ID=123456789
# Place service-account.json in root for GA4 access
```

## 🤖 Automation (GitHub Actions)

This repo includes a workflow (`.github/workflows/daily-check.yml`) that runs Pulsecheck every day at 9:00 AM UTC.

**Setup:**
1. Go to your GitHub repo → Settings → Secrets and Variables → Actions
2. Add these secrets:
   - `OPENAI_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GA_PROPERTY_ID` (optional)

The workflow will log the output. To receive Slack/Email notifications, integrate a webhook in the workflow file.

## 📊 What It Does

1. **Fetches Data**: Connects to your Supabase DB and Google Analytics.
2. **AI Analysis**: Sends the raw numbers to `gpt-5-nano` to get a brutally honest summary.
3. **Reports**: Outputs a markdown "Daily Health Check" to stdout.

**Example Output:**
```
📉 Daily Health Check
* Growth is stagnant with 0 new users in the last 24 hours.
* Your user engagement is concerning; 5400 visits but only 15 users taking actions.
* With only 1 paid workspace, monetization is crawling. Fix your pricing page.
```

## License

MIT
