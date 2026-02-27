# myGit

**GitHub, unchained.** A high-performance, neubrutalist desktop client for GitHub, designed for developers who value speed, privacy, and bold aesthetics.

Developed by **SNJY**.

![Octocat Logo](./src/renderer/assets/octocat.png)

## Features

- **Neubrutalist UI**: A raw, high-contrast interface built with hard borders, bold shadows, and vibrant accents.
- **Local-First Safety**: Your OAuth tokens are stored encrypted in your OS keychain. We process data locally and never share your secrets.
- **Efficient Repo Management**:
    - High-visibility branch management (supports up to 100 branches per repo).
    - Quick Clone: Stamp repository URLs directly into your local machine with one click.
    - Smart Deletion: Safeguard your workflow with neubrutalist confirmation modals and ghost-prevention logic.
- **Global Internet Monitoring**: Real-time connectivity awareness with automated warning systems.
- **Legal Transparency**: Built-in Privacy Policy and Terms & Conditions to ensure full compliance and user trust.

## Tech Stack

- **Core**: Electron, React, TypeScript
- **Styling**: Tailwind CSS (Neubrutalist Design System)
- **Icons**: Lucide React
- **API**: Octokit (@octokit/rest)
- **State**: Zustand

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build the application
npm run build
```

---

*Built with passion by SNJY.*
