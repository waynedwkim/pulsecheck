
import { createClient } from '@supabase/supabase-js';

export interface SupabaseStats {
    totalUsers: number;
    activeUsers30d: number;
    newUsers24h: number;
    paidWorkspaces: number;
}

export async function fetchSupabaseStats(url: string, key: string): Promise<SupabaseStats> {
    const supabase = createClient(url, key);

    // 1. Total Users
    const { count: totalUsers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

    // 2. New Users 24h
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    const { count: newUsers24h } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', oneDayAgo.toISOString());

    // 3. Paid Workspaces (excluding 'free' / 'hacker')
    const { count: paidWorkspaces } = await supabase
        .from('workspaces')
        .select('*', { count: 'exact', head: true })
        .neq('plan_tier', 'free')
        .neq('plan_tier', 'hacker');

    // 4. Active Users (30d) based on point_logs (Action-based activity)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const { data: logs } = await supabase
        .from('point_logs')
        .select('user_id')
        .gte('created_at', thirtyDaysAgo.toISOString());

    const activeUsers30d = logs ? new Set(logs.map(l => l.user_id)).size : 0;

    return {
        totalUsers: totalUsers || 0,
        activeUsers30d,
        newUsers24h: newUsers24h || 0,
        paidWorkspaces: paidWorkspaces || 0
    };
}
