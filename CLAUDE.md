# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React + Vite application with Anthropic SDK integration. The project uses Vite as the build tool and development server, providing fast HMR (Hot Module Replacement) and optimized production builds.

## Common Commands

- **`npm run dev`** — Start the development server (runs on http://localhost:5173/)
- **`npm run build`** — Build for production (output to `dist/`)
- **`npm run preview`** — Preview the production build locally
- **`npm run lint`** — Run ESLint on all JavaScript/JSX files

## Architecture

### Tech Stack
- **React 18.3.1** — UI library with React DOM
- **Vite 5.4.1** — Build tool and dev server with HMR
- **@anthropic-ai/sdk** — Anthropic API client for Claude integration
- **ESLint** — Code quality and style enforcement with React-specific rules

### Project Structure
```
src/
├── main.jsx          — Entry point, renders React app to #root
├── App.jsx           — Root component
├── App.css           — Component styles
├── index.css         — Global styles
└── assets/           — Static assets (images, etc.)

index.html           — HTML template; contains #root div for React mount
vite.config.js       — Vite configuration
.env.local           — Environment variables (API keys, etc.)
```

## Key Implementation Details

### Environment Variables
The app uses `.env.local` for environment configuration:
- `VITE_ANTHROPIC_API_KEY` — Anthropic API key for Claude API calls
- Environment variables must be prefixed with `VITE_` to be exposed to the client
- Access in code via `import.meta.env.VITE_ANTHROPIC_API_KEY`
- `.env.local` is in `.gitignore` to prevent committing secrets

### React Patterns
- Components use functional components with hooks (e.g., `useState`)
- React 18 with StrictMode enabled in development for highlighting potential bugs
- ESLint rules enforce React best practices including hooks rules

### Development Workflow
1. Run `npm run dev` to start the development server
2. Edit files in `src/` — Vite's HMR automatically reloads the browser
3. Use `npm run lint` to check for style/quality issues before committing
4. Build with `npm run build` when ready for production

## Anthropic SDK Integration

The project has `@anthropic-ai/sdk` installed for Claude API integration. To use it:

```javascript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
});

// Make API calls
const message = await client.messages.create({
  model: "claude-3-5-sonnet-20241022",
  max_tokens: 1024,
  messages: [{ role: "user", content: "..." }],
});
```

## Build Output

Production builds are output to the `dist/` directory. Vite optimizes JavaScript, CSS, and assets for performance. The build process includes tree-shaking and minification.
