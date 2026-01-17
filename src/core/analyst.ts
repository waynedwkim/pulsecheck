
import OpenAI from 'openai';
import { SupabaseStats } from '../fetchers/supabase';
import { AnalyticsStats } from '../fetchers/analytics';

export class Analyst {
    private openai: OpenAI;

    constructor(apiKey: string) {
        this.openai = new OpenAI({ apiKey });
    }

    async generateReport(supabase: SupabaseStats, ga: AnalyticsStats): Promise<string> {
        const prompt = `
You are a Brutal but Insightful Data Analyst for a SaaS founder.
Analyze the following daily metrics and provide a "Morning Briefing".

**Data:**
- Total Users: ${supabase.totalUsers}
- New Users (24h): ${supabase.newUsers24h}
- Paid Workspaces: ${supabase.paidWorkspaces}
- Active Users (30d - Actions): ${supabase.activeUsers30d}
- Active Users (GA4 30d - Visits): ${ga.activeUsers30d}
- Sessions (30d): ${ga.sessions30d}
- Bounce Rate: ${ga.bounceRate}%

**Instructions:**
1. **Be Concise:** Maximum 3 bullet points. No fluffy intros.
2. **Be Insightful:** Compare "Active Actions" (Supabase) vs "Active Visits" (GA4). If Visits > Actions, complain that users are "Just looking" (Conversion problem).
3. **Be Brutal:** If growth is 0, say it. Don't sugarcoat.
4. **Tone:** Professional but slightly cynical/urgent. Like a co-founder who is worried.

**Format:**
# 📉 Daily Health Check
*   [Insight 1]
*   [Insight 2]
*   [Insight 3]
`;




        const response = await this.openai.chat.completions.create({
            model: 'gpt-5-nano', // Validated: OpenAI's efficient reasoning model
            messages: [{ role: 'system', content: 'You are a helpful analyst.' }, { role: 'user', content: prompt }],
            // Note: gpt-5-nano only supports temperature=1 (default), so we omit it
        });

        return response.choices[0].message?.content || 'Error generating report.';
    }
}
