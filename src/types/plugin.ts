/**
 * Pulsecheck Plugin Interface
 * 
 * All data fetchers implement this interface for modular architecture.
 * Users can enable/disable plugins via config.
 */

export interface PluginStats {
    [key: string]: string | number | boolean | string[];
}

export interface Plugin {
    name: string;
    enabled: boolean;

    /**
     * Check if plugin has required credentials
     */
    isConfigured(): boolean;

    /**
     * Fetch data from the source
     */
    fetch(): Promise<PluginStats>;

    /**
     * Format stats for LLM prompt
     */
    formatForPrompt(stats: PluginStats): string;
}

export interface PluginConfig {
    supabase?: {
        url: string;
        serviceRoleKey: string;
    };
    googleAnalytics?: {
        propertyId: string;
        credentials?: string; // JSON string or path
    };
    vercel?: {
        token: string;
        projectId?: string;
    };
    stripe?: {
        secretKey: string;
    };
}
