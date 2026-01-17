/**
 * Paddle Plugin for Pulsecheck
 * 
 * Fetches MRR, subscriber count, and transaction metrics from Paddle.
 * Requires: PADDLE_API_KEY environment variable
 * 
 * Paddle API Docs: https://developer.paddle.com/api-reference/overview
 */

import { Plugin, PluginStats } from '../types/plugin';

export interface PaddleStats extends PluginStats {
    mrr: number;
    activeSubscriptions: number;
    newSubscriptions7d: number;
    canceledSubscriptions7d: number;
    totalRevenue30d: number;
}

export class PaddlePlugin implements Plugin {
    name = 'Paddle';
    enabled = true;
    private apiKey: string;
    private baseUrl = 'https://api.paddle.com';

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    isConfigured(): boolean {
        return !!this.apiKey;
    }

    async fetch(): Promise<PaddleStats> {
        const headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        };

        // Get active subscriptions
        const subsRes = await fetch(
            `${this.baseUrl}/subscriptions?status=active`,
            { headers }
        );
        const subscriptions = await subsRes.json();
        const activeSubs = subscriptions.data || [];

        // Calculate MRR from active subscriptions
        let mrr = 0;
        for (const sub of activeSubs) {
            const recurringPrice = sub.recurring_transaction_details?.totals?.total;
            const interval = sub.billing_cycle?.interval;

            if (recurringPrice) {
                const amount = parseInt(recurringPrice) / 100; // Paddle uses cents
                if (interval === 'month') {
                    mrr += amount;
                } else if (interval === 'year') {
                    mrr += amount / 12;
                }
            }
        }

        // Get transactions for last 30 days
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const transactionsRes = await fetch(
            `${this.baseUrl}/transactions?created_at[gte]=${thirtyDaysAgo}`,
            { headers }
        );
        const transactions = await transactionsRes.json();

        let totalRevenue30d = 0;
        for (const tx of transactions.data || []) {
            if (tx.status === 'completed' && tx.details?.totals?.total) {
                totalRevenue30d += parseInt(tx.details.totals.total) / 100;
            }
        }

        // Get subscription events for last 7 days
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

        // New subscriptions
        const newSubsRes = await fetch(
            `${this.baseUrl}/subscriptions?status=active&created_at[gte]=${sevenDaysAgo}`,
            { headers }
        );
        const newSubs = await newSubsRes.json();

        // Canceled subscriptions
        const canceledRes = await fetch(
            `${this.baseUrl}/subscriptions?status=canceled&canceled_at[gte]=${sevenDaysAgo}`,
            { headers }
        );
        const canceledSubs = await canceledRes.json();

        return {
            mrr: Math.round(mrr * 100) / 100,
            activeSubscriptions: activeSubs.length,
            newSubscriptions7d: (newSubs.data || []).length,
            canceledSubscriptions7d: (canceledSubs.data || []).length,
            totalRevenue30d: Math.round(totalRevenue30d * 100) / 100
        };
    }

    formatForPrompt(stats: PaddleStats): string {
        return `
**Paddle Revenue:**
- MRR: $${stats.mrr}
- Active Subscriptions: ${stats.activeSubscriptions}
- New (7d): +${stats.newSubscriptions7d}
- Canceled (7d): -${stats.canceledSubscriptions7d}
- Revenue (30d): $${stats.totalRevenue30d}`;
    }
}
