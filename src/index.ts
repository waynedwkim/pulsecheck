#!/usr/bin/env node
import dotenv from 'dotenv';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';
import { fetchSupabaseStats, SupabaseStats } from './fetchers/supabase';
import { fetchAnalyticsStats, AnalyticsStats } from './fetchers/analytics';
import { VercelPlugin, VercelStats } from './plugins/vercel';
import { StripePlugin, StripeStats } from './plugins/stripe';
import { PaddlePlugin, PaddleStats } from './plugins/paddle';
import { PostHogPlugin, PostHogStats } from './plugins/posthog';
import { Analyst } from './core/analyst';

// Load environment variables
const fsmEnvPath = path.resolve(process.cwd(), '../fsm/.env.local');
dotenv.config({ path: fsmEnvPath });
dotenv.config();

interface AllStats {
    supabase?: SupabaseStats;
    analytics?: AnalyticsStats;
    vercel?: VercelStats;
    stripe?: StripeStats;
}

async function main() {
    console.log(chalk.blue('🩺 Pulsecheck: Starting Health Check...'));

    // Environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const gaPropertyId = process.env.GA_PROPERTY_ID || '377441616';
    const openaiKey = process.env.OPENAI_API_KEY;
    const vercelToken = process.env.VERCEL_TOKEN;
    const vercelProjectId = process.env.VERCEL_PROJECT_ID;
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const paddleKey = process.env.PADDLE_API_KEY;
    const posthogKey = process.env.POSTHOG_API_KEY;
    const posthogProjectId = process.env.POSTHOG_PROJECT_ID;

    const serviceAccountPath = path.resolve(process.cwd(), 'service-account.json');
    let googleCreds = fs.existsSync(serviceAccountPath)
        ? fs.readFileSync(serviceAccountPath, 'utf-8')
        : null;

    const stats: AllStats = {};
    let promptData = '';

    // ============ PLUGIN: Supabase ============
    if (supabaseUrl && supabaseKey) {
        console.log(chalk.yellow('⏳ [Supabase] Fetching database stats...'));
        try {
            stats.supabase = await fetchSupabaseStats(supabaseUrl, supabaseKey);
            console.log(chalk.green(`✅ [Supabase] ${stats.supabase.activeUsers30d} active users`));
            promptData += `
**Database (Supabase):**
- Total Users: ${stats.supabase.totalUsers}
- Active Users (30d): ${stats.supabase.activeUsers30d}
- New Users (24h): ${stats.supabase.newUsers24h}
- Paid Workspaces: ${stats.supabase.paidWorkspaces}`;
        } catch (e: any) {
            console.log(chalk.red(`❌ [Supabase] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [Supabase] Skipped (no credentials)'));
    }

    // ============ PLUGIN: Google Analytics ============
    if (googleCreds) {
        console.log(chalk.yellow('⏳ [GA4] Fetching analytics...'));
        try {
            stats.analytics = await fetchAnalyticsStats(gaPropertyId, googleCreds);
            console.log(chalk.green(`✅ [GA4] ${stats.analytics.activeUsers30d} visitors`));
            promptData += `
**Analytics (GA4):**
- Active Users (30d): ${stats.analytics.activeUsers30d}
- Active Users (7d): ${stats.analytics.activeUsers7d}
- Sessions (30d): ${stats.analytics.sessions30d}`;
        } catch (e: any) {
            console.log(chalk.red(`❌ [GA4] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [GA4] Skipped (no service-account.json)'));
    }

    // ============ PLUGIN: Vercel ============
    if (vercelToken) {
        console.log(chalk.yellow('⏳ [Vercel] Fetching deployment status...'));
        try {
            const vercel = new VercelPlugin(vercelToken, vercelProjectId);
            stats.vercel = await vercel.fetch();
            console.log(chalk.green(`✅ [Vercel] Last deploy: ${stats.vercel.lastDeploymentStatus}`));
            promptData += vercel.formatForPrompt(stats.vercel);
        } catch (e: any) {
            console.log(chalk.red(`❌ [Vercel] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [Vercel] Skipped (no VERCEL_TOKEN)'));
    }

    // ============ PLUGIN: Stripe ============
    if (stripeKey) {
        console.log(chalk.yellow('⏳ [Stripe] Fetching revenue metrics...'));
        try {
            const stripe = new StripePlugin(stripeKey);
            stats.stripe = await stripe.fetch();
            console.log(chalk.green(`✅ [Stripe] MRR: $${stats.stripe.mrr}`));
            promptData += stripe.formatForPrompt(stats.stripe);
        } catch (e: any) {
            console.log(chalk.red(`❌ [Stripe] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [Stripe] Skipped (no STRIPE_SECRET_KEY)'));
    }

    // ============ PLUGIN: Paddle ============
    if (paddleKey) {
        console.log(chalk.yellow('⏳ [Paddle] Fetching revenue metrics...'));
        try {
            const paddle = new PaddlePlugin(paddleKey);
            const paddleStats = await paddle.fetch();
            console.log(chalk.green(`✅ [Paddle] MRR: $${paddleStats.mrr}`));
            promptData += paddle.formatForPrompt(paddleStats);
        } catch (e: any) {
            console.log(chalk.red(`❌ [Paddle] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [Paddle] Skipped (no PADDLE_API_KEY)'));
    }

    // ============ PLUGIN: PostHog ============
    if (posthogKey && posthogProjectId) {
        console.log(chalk.yellow('⏳ [PostHog] Fetching product analytics...'));
        try {
            const posthog = new PostHogPlugin(posthogKey, posthogProjectId);
            const posthogStats = await posthog.fetch();
            console.log(chalk.green(`✅ [PostHog] ${posthogStats.uniqueUsers7d} unique users (7d)`));
            promptData += posthog.formatForPrompt(posthogStats);
        } catch (e: any) {
            console.log(chalk.red(`❌ [PostHog] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.gray('⚠️ [PostHog] Skipped (no POSTHOG_API_KEY or POSTHOG_PROJECT_ID)'));
    }

    // ============ AI ANALYSIS ============
    if (!promptData) {
        console.log(chalk.red('\n❌ No data collected. Please configure at least one integration.'));
        console.log(chalk.gray('See README.md for setup instructions.'));
        return;
    }

    if (openaiKey) {
        console.log(chalk.magenta('\n🧠 AI Analyst is thinking...'));
        try {
            const analyst = new Analyst(openaiKey);
            const report = await analyst.generateReportFromRaw(promptData);

            console.log('\n' + chalk.white.bold('━'.repeat(50)));
            console.log(report);
            console.log(chalk.white.bold('━'.repeat(50)));
        } catch (e: any) {
            console.log(chalk.red(`❌ [AI] Error: ${e.message}`));
        }
    } else {
        console.log(chalk.yellow('\n⚠️ No OPENAI_API_KEY. Showing raw data:'));
        console.log(promptData);
    }
}

main();
