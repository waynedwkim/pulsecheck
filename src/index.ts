#!/usr/bin/env node
import dotenv from 'dotenv';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';
import { fetchSupabaseStats } from './fetchers/supabase';
import { fetchAnalyticsStats } from './fetchers/analytics';
import { Analyst } from './core/analyst';

// Try to load from fsm's .env.local for convenience
const fsmEnvPath = path.resolve(process.cwd(), '../fsm/.env.local');
dotenv.config({ path: fsmEnvPath });
dotenv.config();

async function main() {
    console.log(chalk.blue('🔎 AI Analyst: Starting Morning Briefing...'));

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const gaPropertyId = '377441616'; // user's property ID
    const openaiKey = process.env.OPENAI_API_KEY;

    const serviceAccountPath = path.resolve(process.cwd(), 'service-account.json');
    let googleCreds = null;
    if (fs.existsSync(serviceAccountPath)) {
        googleCreds = fs.readFileSync(serviceAccountPath, 'utf-8');
    }

    // MOCK DATA FALLBACK
    const mockDbStats = { totalUsers: 1542, activeUsers30d: 320, newUsers24h: 12, paidWorkspaces: 5 };
    const mockGaStats = { activeUsers30d: 5400, activeUsers7d: 1200, sessions30d: 8500, bounceRate: 45 };

    if (!supabaseUrl || !supabaseKey) {
        console.log(chalk.yellow('⚠️ Missing Supabase Keys. Switched to MOCK DATA mode for demo.'));
    }

    try {
        let dbStats = mockDbStats; // default to mock
        let gaStats = mockGaStats; // default to mock

        // 1. Fetch Supabase (Real)
        if (supabaseUrl && supabaseKey) {
            console.log(chalk.yellow('⏳ Fetching Database Stats...'));
            try {
                dbStats = await fetchSupabaseStats(supabaseUrl, supabaseKey);
                console.log(chalk.green(`✅ DB Stats: ${dbStats.activeUsers30d} Active Users (30d)`));
            } catch (e) {
                console.error(chalk.red('❌ DB Fetch Error, using mock:'), e);
            }
        }

        // 2. Fetch GA4 (Real)
        if (googleCreds) {
            console.log(chalk.yellow('⏳ Fetching Analytics Data...'));
            try {
                gaStats = await fetchAnalyticsStats(gaPropertyId, googleCreds);
                console.log(chalk.green(`✅ GA Stats: ${gaStats.activeUsers30d} Visitors (30d)`));
            } catch (e) {
                console.error(chalk.red('❌ GA Fetch Error, using mock:'), e);
            }
        } else {
            console.log(chalk.gray('⚠️ Skipping GA4 (No service-account.json found). Using Mock GA data.'));
        }

        // 3. Analyze (Real AI vs Mock Response)
        if (openaiKey) {
            console.log(chalk.magenta('🧠 AI Analyst is thinking...'));
            const analyst = new Analyst(openaiKey);
            const report = await analyst.generateReport(dbStats, gaStats);

            console.log('\n' + chalk.white.bold('--------------------------------------------------'));
            console.log(report);
            console.log(chalk.white.bold('--------------------------------------------------'));
        } else {
            console.log(chalk.yellow('\n⚠️ No OpenAI Key provided. Showing MOCK AI Response.'));
            console.log(chalk.gray('--- Mock AI Response (Demo) ---'));
            console.log(chalk.white(`📉 Daily Health Check
* Traffic is healthy (${gaStats.activeUsers30d} visitors) but conversion is low.
* You have ${dbStats.totalUsers} total users but only ${dbStats.activeUsers30d} are active. Retention is bleeding.
* 5 Paid workspaces is low for this traffic volume. Something is broken in the pricing funnel.`));
        }

    } catch (error) {
        console.error(chalk.red('🔥 Critical Error:'), error);
    }
}

main();
