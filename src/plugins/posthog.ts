/**
 * PostHog Plugin for Pulsecheck
 * 
 * Fetches product analytics: events, active users, and key metrics.
 * Requires: POSTHOG_API_KEY and POSTHOG_PROJECT_ID environment variables
 * 
 * PostHog API Docs: https://posthog.com/docs/api
 */

import { Plugin, PluginStats } from '../types/plugin';

export interface PostHogStats extends PluginStats {
    totalEvents7d: number;
    uniqueUsers7d: number;
    topEvents: string[];
    insightsCount: number;
}

export class PostHogPlugin implements Plugin {
    name = 'PostHog';
    enabled = true;
    private apiKey: string;
    private projectId: string;
    private host: string;

    constructor(apiKey: string, projectId: string, host: string = 'https://app.posthog.com') {
        this.apiKey = apiKey;
        this.projectId = projectId;
        this.host = host;
    }

    isConfigured(): boolean {
        return !!this.apiKey && !!this.projectId;
    }

    async fetch(): Promise<PostHogStats> {
        const headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
        };

        // Get events from last 7 days
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

        // Query insights API for event trends
        const trendsQuery = {
            insight: 'TRENDS',
            events: [{ id: '$pageview', name: '$pageview', type: 'events' }],
            date_from: '-7d',
            date_to: 'now'
        };

        let totalEvents7d = 0;
        let uniqueUsers7d = 0;

        try {
            // Use insights API for aggregated data
            const insightsRes = await fetch(
                `${this.host}/api/projects/${this.projectId}/insights/trend`,
                {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(trendsQuery)
                }
            );
            const insights = await insightsRes.json();

            if (insights.result?.[0]?.aggregated_value) {
                totalEvents7d = insights.result[0].aggregated_value;
            }
        } catch (e) {
            // Fallback: just get insights count
        }

        // Get unique persons count
        try {
            const personsRes = await fetch(
                `${this.host}/api/projects/${this.projectId}/persons/?created_after=${sevenDaysAgo}`,
                { headers }
            );
            const persons = await personsRes.json();
            uniqueUsers7d = persons.count || persons.results?.length || 0;
        } catch (e) {
            // Fallback
        }

        // Get saved insights count
        let insightsCount = 0;
        try {
            const savedInsightsRes = await fetch(
                `${this.host}/api/projects/${this.projectId}/insights/`,
                { headers }
            );
            const savedInsights = await savedInsightsRes.json();
            insightsCount = savedInsights.count || savedInsights.results?.length || 0;
        } catch (e) {
            // Fallback
        }

        // Get top event names
        const topEvents: string[] = [];
        try {
            const eventsRes = await fetch(
                `${this.host}/api/projects/${this.projectId}/event_definitions/`,
                { headers }
            );
            const eventDefs = await eventsRes.json();
            const events = eventDefs.results || [];
            topEvents.push(...events.slice(0, 5).map((e: any) => e.name));
        } catch (e) {
            // Fallback
        }

        return {
            totalEvents7d,
            uniqueUsers7d,
            topEvents,
            insightsCount
        };
    }

    formatForPrompt(stats: PostHogStats): string {
        return `
**PostHog Product Analytics:**
- Total Events (7d): ${stats.totalEvents7d}
- Unique Users (7d): ${stats.uniqueUsers7d}
- Top Events: ${stats.topEvents.length > 0 ? stats.topEvents.join(', ') : 'N/A'}
- Saved Insights: ${stats.insightsCount}`;
    }
}
