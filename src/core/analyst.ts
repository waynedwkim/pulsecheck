
import OpenAI from 'openai';
import { SupabaseStats } from '../fetchers/supabase';
import { AnalyticsStats } from '../fetchers/analytics';

export class Analyst {
    private openai: OpenAI;

    constructor(apiKey: string) {
        this.openai = new OpenAI({ apiKey });
    }

    /**
     * Generate report from structured stats (legacy)
     */
    async generateReport(supabase: SupabaseStats, ga: AnalyticsStats): Promise<string> {
        const dataStr = `
- Total Users: ${supabase.totalUsers}
- New Users (24h): ${supabase.newUsers24h}
- Paid Workspaces: ${supabase.paidWorkspaces}
- Active Users (30d - DB): ${supabase.activeUsers30d}
- Active Users (30d - GA4): ${ga.activeUsers30d}
- Sessions (30d): ${ga.sessions30d}`;

        return this.generateReportFromRaw(dataStr);
    }

    /**
     * Generate report from raw prompt data (new plugin system)
     */
    async generateReportFromRaw(dataStr: string): Promise<string> {
        const prompt = `
You are a Brutally Honest SaaS Health Analyst.
Analyze these metrics and give a "Daily Health Check" briefing.

${dataStr}

**Rules:**
1. Maximum 4 bullet points. Be concise.
2. If numbers are bad, say it plainly. No sugarcoating.
3. Compare metrics to find gaps (e.g., high traffic but low signups = conversion problem).
4. If deployment failed or payments are failing, ALERT immediately.
5. Tone: Professional but urgent, like a worried co-founder.

**Format:**
# 📉 Daily Health Check
*   [Insight 1]
*   [Insight 2]
*   [Insight 3]
*   [Insight 4 - if needed]
`;

        const response = await this.openai.chat.completions.create({
            model: 'gpt-5-nano',
            messages: [
                { role: 'system', content: 'You are a helpful analyst.' },
                { role: 'user', content: prompt }
            ],
        });

        return response.choices[0].message?.content || 'Error generating report.';
    }
}
