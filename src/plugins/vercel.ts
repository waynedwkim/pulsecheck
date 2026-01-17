/**
 * Vercel Plugin for Pulsecheck
 * 
 * Fetches deployment status, build errors, and runtime logs.
 * Requires: VERCEL_TOKEN environment variable
 */

import { Plugin, PluginStats } from '../types/plugin';

export interface VercelStats extends PluginStats {
    lastDeploymentStatus: string;
    lastDeploymentTime: string;
    recentErrors: number;
    projectName: string;
}

export class VercelPlugin implements Plugin {
    name = 'Vercel';
    enabled = true;
    private token: string;
    private projectId?: string;

    constructor(token: string, projectId?: string) {
        this.token = token;
        this.projectId = projectId;
    }

    isConfigured(): boolean {
        return !!this.token;
    }

    async fetch(): Promise<VercelStats> {
        const headers = {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };

        // Get recent deployments
        const deploymentsRes = await fetch(
            `https://api.vercel.com/v6/deployments${this.projectId ? `?projectId=${this.projectId}` : ''}`,
            { headers }
        );
        const deployments = await deploymentsRes.json();

        const latest = deployments.deployments?.[0];

        // Count errors (failed deployments in last 7 days)
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const recentDeployments = deployments.deployments?.filter(
            (d: any) => d.created > oneWeekAgo
        ) || [];
        const recentErrors = recentDeployments.filter(
            (d: any) => d.state === 'ERROR' || d.state === 'CANCELED'
        ).length;

        return {
            lastDeploymentStatus: latest?.state || 'UNKNOWN',
            lastDeploymentTime: latest?.created
                ? new Date(latest.created).toLocaleString()
                : 'Never',
            recentErrors,
            projectName: latest?.name || this.projectId || 'Unknown'
        };
    }

    formatForPrompt(stats: VercelStats): string {
        return `
**Vercel Deployment:**
- Project: ${stats.projectName}
- Last Deploy: ${stats.lastDeploymentStatus} at ${stats.lastDeploymentTime}
- Errors (7d): ${stats.recentErrors}`;
    }
}
