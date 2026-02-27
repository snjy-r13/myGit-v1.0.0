# myGit — Work Context

## Current Phase
Phase 1-4: Project scaffolding, design system, OAuth, and app shell complete.

## What's Been Built
- Electron + React + Vite project structure
- All config files (tsconfig, vite, tailwind, postcss, env)
- Electron main process with frameless window
- Preload bridge exposing all IPC APIs
- OAuth server on localhost:7823 (no domain needed)
- Token store using Electron.safeStorage
- Git service wrapping simple-git (all operations + branch management)
- 4 IPC handler modules (auth, git, storage, system)
- Full neubrutalism CSS design system (light + dark mode)
- 9 UI component primitives (NeuButton, NeuCard, NeuInput, NeuBadge, NeuModal, NeuTabs, NeuToast, NeuSwitch, NeuSkeleton)
- 4 Zustand stores (auth, ui, repo, notification)
- Octokit API client with all common helpers
- Supabase client with profile/settings/error-log helpers
- Custom frameless Titlebar with window controls
- Full Sidebar with 11 nav items, user profile, dark/light toggle, quick clone
- 7 pages: Login, Home, RepoList, RepoDetail, Notifications, Explore, Settings
- Lazy-loaded React Router with auth guard
- Keyboard shortcuts (Ctrl+K, Ctrl+,, Ctrl+R)
- Global toast notification system

## Next Steps
- Install npm dependencies
- Test dev server launch
- Iterate on remaining tab content (Issues detail, PR detail, Actions, etc.)
