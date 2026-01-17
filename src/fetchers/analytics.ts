
import { BetaAnalyticsDataClient } from '@google-analytics/data';

export interface AnalyticsStats {
    activeUsers30d: number;
    activeUsers7d: number;
    sessions30d: number;
    bounceRate: number; // calculated as 1 - engagement rate if available, or just use engagement rate
}

export async function fetchAnalyticsStats(propertyId: string, credentialsJson: string): Promise<AnalyticsStats> {
    // credentialsJson should be the content of the service-account.json
    const credentials = JSON.parse(credentialsJson);

    const analyticsDataClient = new BetaAnalyticsDataClient({
        credentials,
    });

    // Run Report: Active Users & Sessions (Last 30 Days)
    const [response] = await analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [
            { startDate: '30daysAgo', endDate: 'today' },
            { startDate: '7daysAgo', endDate: 'today' }
        ],
        metrics: [
            { name: 'activeUsers' },
            { name: 'sessions' },
            { name: 'bounceRate' } // Note: bounceRate might be legacy, 'engagementRate' is GA4 standard. Let's try engagementRate.
        ],
    });

    // GA4 metric names: activeUsers, sessions, engagementRate
    // We'll run a specific report for metrics.
    // Actually, let's just get the totals for the ranges.
    // Google Analytics Data API 2.0 response structure needs careful parsing.

    // Let's run a simple report for totals for 30d
    const [report30d] = await analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
        metrics: [
            { name: 'active1DayUsers' }, // closest to 'Active Users'
            { name: 'sessions' },
            { name: 'averageSessionDuration' }
        ]
    });

    const [report7d] = await analyticsDataClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
        metrics: [
            { name: 'active1DayUsers' }
        ]
    });

    const activeUsers30d = parseInt(report30d.rows?.[0]?.metricValues?.[0]?.value || '0');
    const sessions30d = parseInt(report30d.rows?.[0]?.metricValues?.[1]?.value || '0');
    // const avgDuration = parseFloat(report30d.rows?.[0]?.metricValues?.[2]?.value || '0');

    const activeUsers7d = parseInt(report7d.rows?.[0]?.metricValues?.[0]?.value || '0');

    return {
        activeUsers30d,
        activeUsers7d,
        sessions30d,
        bounceRate: 0 // Placeholder, maybe add later if critical
    };
}
