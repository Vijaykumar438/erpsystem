# Git Hooks

This directory contains git hooks to ensure code quality before commits and pushes.

## Hooks

### pre-commit
Runs before each commit:
- ESLint checks
- TypeScript type checking (fast, no build)

**To bypass:** `git commit --no-verify` (not recommended)

### pre-push
Runs before each push:
- Full Next.js build with type checking

**To bypass:** `git push --no-verify` (not recommended)

## Setup

After cloning the repository, run:

```bash
./scripts/setup-git-hooks.sh
```

Or manually copy the hooks:

```bash
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit
cp scripts/git-hooks/pre-push .git/hooks/pre-push
chmod +x .git/hooks/pre-commit .git/hooks/pre-push
```

## Why These Hooks?

These hooks prevent:
- ❌ Committing code with TypeScript errors
- ❌ Committing code with linting errors
- ❌ Pushing code that doesn't build
- ❌ Breaking CI/CD pipelines
- ❌ Wasting time on failed deployments

## Troubleshooting

If hooks are too slow, you can:
1. Run checks manually: `npm run lint && npm run type-check`
2. Bypass for urgent fixes: `git commit --no-verify` (fix later!)
3. Optimize the hooks to only check changed files (future improvement)

