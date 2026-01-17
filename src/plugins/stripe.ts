/**
 * Stripe Plugin for Pulsecheck
 * 
 * Fetches MRR, subscriber count, and churn metrics.
 * Requires: STRIPE_SECRET_KEY environment variable
 */

import { Plugin, PluginStats } from '../types/plugin';

export interface StripeStats extends PluginStats {
    mrr: number;
    activeSubscribers: number;
    newSubscribers7d: number;
    churnedSubscribers7d: number;
    failedPayments7d: number;
}

export class StripePlugin implements Plugin {
    name = 'Stripe';
    enabled = true;
    private secretKey: string;

    constructor(secretKey: string) {
        this.secretKey = secretKey;
    }

    isConfigured(): boolean {
        return !!this.secretKey && this.secretKey.startsWith('sk_');
    }

    async fetch(): Promise<StripeStats> {
        const headers = {
            'Authorization': `Bearer ${this.secretKey}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        };

        // Get active subscriptions
        const subsRes = await fetch(
            'https://api.stripe.com/v1/subscriptions?status=active&limit=100',
            { headers }
        );
        const subscriptions = await subsRes.json();

        // Calculate MRR from active subscriptions
        let mrr = 0;
        const activeSubs = subscriptions.data || [];
        for (const sub of activeSubs) {
            const item = sub.items?.data?.[0];
            if (item?.price?.unit_amount && item?.price?.recurring?.interval === 'month') {
                mrr += item.price.unit_amount / 100; // Convert cents to dollars
            } else if (item?.price?.unit_amount && item?.price?.recurring?.interval === 'year') {
                mrr += (item.price.unit_amount / 100) / 12; // Annualized to monthly
            }
        }

        // Get recent events for new/churned subscribers
        const oneWeekAgo = Math.floor((Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000);

        const eventsRes = await fetch(
            `https://api.stripe.com/v1/events?created[gte]=${oneWeekAgo}&limit=100`,
            { headers }
        );
        const events = await eventsRes.json();

        let newSubscribers7d = 0;
        let churnedSubscribers7d = 0;
        let failedPayments7d = 0;

        for (const event of events.data || []) {
            if (event.type === 'customer.subscription.created') newSubscribers7d++;
            if (event.type === 'customer.subscription.deleted') churnedSubscribers7d++;
            if (event.type === 'invoice.payment_failed') failedPayments7d++;
        }

        return {
            mrr: Math.round(mrr * 100) / 100,
            activeSubscribers: activeSubs.length,
            newSubscribers7d,
            churnedSubscribers7d,
            failedPayments7d
        };
    }

    formatForPrompt(stats: StripeStats): string {
        return `
**Stripe Revenue:**
- MRR: $${stats.mrr}
- Active Subscribers: ${stats.activeSubscribers}
- New (7d): +${stats.newSubscribers7d}
- Churned (7d): -${stats.churnedSubscribers7d}
- Failed Payments (7d): ${stats.failedPayments7d}`;
    }
}
