# Contributing to Pulsecheck

Thank you for your interest in contributing! 🎉

## How to Contribute

### Adding a New Plugin

1. Create a new file in `src/plugins/your-plugin.ts`
2. Implement the `Plugin` interface from `src/types/plugin.ts`
3. Import and integrate in `src/index.ts`
4. Update `README.md` and `.env.example`
5. Submit a PR!

### Plugin Template

```typescript
import { Plugin, PluginStats } from '../types/plugin';

export interface YourPluginStats extends PluginStats {
    // your metrics here
}

export class YourPlugin implements Plugin {
    name = 'YourPlugin';
    enabled = true;
    
    constructor(apiKey: string) {
        // setup
    }

    isConfigured(): boolean {
        return !!this.apiKey;
    }

    async fetch(): Promise<YourPluginStats> {
        // fetch data from API
    }

    formatForPrompt(stats: YourPluginStats): string {
        // format for AI prompt
    }
}
```

## Development Setup

```bash
git clone https://github.com/waynedwkim/pulsecheck.git
cd pulsecheck
npm install
cp .env.example .env
# Fill in your API keys
npm run dev
```

## Submitting Changes

1. Fork the repo
2. Create a branch (`git checkout -b feat/my-feature`)
3. Commit your changes (`git commit -m 'feat: add new plugin'`)
4. Push (`git push origin feat/my-feature`)
5. Open a Pull Request

## Code Style

- Use TypeScript
- Follow existing patterns
- Keep plugins modular and independent

## Questions?

Open an issue or reach out on Twitter!
