#!/bin/bash
#
# Setup script to install git hooks for pre-commit and pre-push checks
# Run this script after cloning the repository

echo "🔧 Setting up git hooks..."

# Copy hooks to .git/hooks
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit
cp scripts/git-hooks/pre-push .git/hooks/pre-push

# Make them executable
chmod +x .git/hooks/pre-commit
chmod +x .git/hooks/pre-push

echo "✅ Git hooks installed successfully!"
echo ""
echo "Hooks installed:"
echo "  - pre-commit: Runs linting and type checking before commit"
echo "  - pre-push: Runs full build check before push"
echo ""
echo "To bypass hooks (not recommended):"
echo "  git commit --no-verify"
echo "  git push --no-verify"

