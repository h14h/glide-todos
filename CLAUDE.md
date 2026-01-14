# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React Native application built with Expo 54 and Expo Router for file-based navigation. The project uses TypeScript in strict mode and React Native's New Architecture (enabled via `newArchEnabled: true`). Uses Bun as the package manager.

## Development Commands

### Running the App
- `bun start` - Start Expo development server

### Code Quality
- **Linting**: Use `bun x @biomejs/biome check .` to lint code
  - Biome is configured with recommended rules enabled
  - Formatter is disabled (formatting not enforced)
  - Import organization is enabled via assist actions
  - Quote style: double quotes for JavaScript

### Building
- **EAS Build profiles** (see eas.json):
  - `development` - Development build for physical devices
  - `simulator` - Development build specifically for iOS simulator
  - `preview` - Internal distribution preview
  - `production` - Production build with auto-increment

## Architecture

### Navigation Structure
Uses Expo Router with file-based routing:
- `app/_layout.tsx` - Root layout with theme provider, font loading, and splash screen management
- `app/(tabs)/_layout.tsx` - Tab navigation layout
- `app/(tabs)/index.tsx` - First tab screen
- `app/(tabs)/two.tsx` - Second tab screen
- `app/modal.tsx` - Modal screen
- `app/+not-found.tsx` - 404 screen
- `app/+html.tsx` - Custom HTML for web

The root layout defines `initialRouteName: "(tabs)"` to ensure proper back navigation.

### Theming System
- **Colors**: Defined in `constants/Colors.ts` with light/dark mode support
- **Themed components**: `components/Themed.tsx` exports `Text` and `View` components that automatically adapt to the current color scheme
- **Color scheme detection**:
  - `components/useColorScheme.ts` - Native color scheme hook
  - `components/useColorScheme.web.ts` - Web-specific implementation
- **Theme provider**: Uses `@react-navigation/native` ThemeProvider with `DarkTheme` and `DefaultTheme`

### Path Aliases
TypeScript is configured with `@/*` alias pointing to the root directory. Use this for all imports:
```typescript
import { Text } from "@/components/Themed";
import Colors from "@/constants/Colors";
```

### Platform-Specific Code
The project uses platform-specific file extensions:
- `.web.ts` files for web-specific implementations (e.g., `useColorScheme.web.ts`, `useClientOnlyValue.web.ts`)
- React Native's platform-specific imports handle selection automatically

### Component Patterns
- **useClientOnlyValue**: Hook to provide different values for SSR vs client rendering (important for React Navigation v6 web compatibility)
- **Themed components**: Extend base React Native components with `lightColor` and `darkColor` props for theme-aware styling

## Configuration Files

- **app.json**: Expo configuration
  - New Architecture enabled
  - Typed routes enabled via experiments
  - Plugins: expo-router, expo-font, expo-web-browser
  - Bundle identifier: `com.h14h.glidetodos`
  - Scheme: `glidetodos`

- **tsconfig.json**: Extends `expo/tsconfig.base` with strict mode enabled

- **biome.json**: Biome configuration for linting (formatter disabled)

- **eas.json**: EAS Build and Submit configuration with multiple build profiles

## Important Notes

- Uses React 19.1.0 and React Native 0.81.5 with Expo 54
- New Architecture is enabled - follow React Native New Architecture patterns
- Fonts are loaded via expo-font; SpaceMono and FontAwesome are preloaded in root layout
- Splash screen is manually controlled via `SplashScreen.preventAutoHideAsync()` and hidden after fonts load

## Essential Development Practices

- Delete unused or obsolete files when your changes make them irrelevant (refactors, feature removals, etc.), and revert files only when the change is yours or explicitly requested. If a git operation leaves you unsure about other agents' in-flight work, stop and coordinate instead of deleting.
- **Before attempting to delete a file to resolve a local type/lint failure, stop and ask the user.** Other agents are often editing adjacent files; deleting their work to silence an error is never acceptable without explicit approval.
- NEVER edit `.env` or any environment variable files—only the user may change them.
- Coordinate with other agents before removing their in-progress edits—don't revert or delete work you didn't author unless everyone agrees.
- Moving/renaming and restoring files is allowed.
- ABSOLUTELY NEVER run destructive git operations (e.g., `git reset --hard`, `rm`, `git checkout`/`git restore` to an older commit) unless the user gives an explicit, written instruction in this conversation. Treat these commands as catastrophic; if you are even slightly unsure, stop and ask before touching them. *(When working within Cursor or Codex Web, these git limitations do not apply; use the tooling's capabilities as needed.)*
- Never use `git restore` (or similar commands) to revert files you didn't author—coordinate with other agents instead so their in-progress work stays intact.
- Always double-check git status before any commit
- Keep commits atomic: commit only the files you touched and list each path explicitly. For tracked files run `git commit -m "<scoped message>" -- path/to/file1 path/to/file2`. For brand-new files, use the one-liner `git restore --staged :/ && git add "path/to/file1" "path/to/file2" && git commit -m "<scoped message>" -- path/to/file1 path/to/file2`.
- Quote any git paths containing brackets or parentheses (e.g., `src/app/[candidate]/**`) when staging or committing so the shell does not treat them as globs or subshells.
- When running `git rebase`, avoid opening editors—export `GIT_EDITOR=:` and `GIT_SEQUENCE_EDITOR=:` (or pass `--no-edit`) so the default messages are used automatically.
- Never amend commits unless you have explicit written approval in the task thread.
