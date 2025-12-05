# Code Removal Prevention Guide

## Problem

Code is being automatically removed when committing, especially after the commit completes. This happens because:

1. **Husky pre-commit hook** runs `lint-staged` before every commit
2. **lint-staged** automatically runs:
   - `prettier --write` (formats code)
   - `eslint --fix` (auto-fixes ESLint issues)

The `eslint --fix` command can **remove code** that it thinks is problematic:
- Unused imports
- Unused variables
- Code violating strict rules like `@typescript-eslint/no-unnecessary-condition`
- Unused function parameters

## Why This Happens

Your ESLint configuration has very strict rules that can cause automatic code removal:
- `@typescript-eslint/no-unnecessary-condition: error` - removes code it thinks is unnecessary
- `@typescript-eslint/no-unused-vars` - removes unused variables/imports
- `@typescript-eslint/no-floating-promises: error` - can cause issues with async code

## Solutions

### Solution 1: Review Changes Before Committing (Recommended)

**Always check what lint-staged changed before committing:**

```bash
# Stage your changes
git add .

# Run lint-staged manually to see what it changes
npx lint-staged

# Review the changes
git diff

# If you see code being removed that you need, restore it:
git restore <file>

# Then commit
git commit -m "your message"
```

### Solution 2: Make lint-staged Less Aggressive

Modify `.lintstagedrc.json` to only format, not auto-fix:

```json
{
  "*.{js,jsx,ts,tsx}": [
    "prettier --write"
  ]
}
```

This will only format code but won't remove anything. You'll need to fix ESLint errors manually.

### Solution 3: Skip Pre-commit Hook (Use Sparingly)

If you need to commit without running lint-staged:

```bash
git commit --no-verify -m "your message"
```

**⚠️ Warning:** Only use this when absolutely necessary. Your code should still pass lint checks.

### Solution 4: Configure ESLint to Warn Instead of Error

For rules that are too aggressive, you can change them from `error` to `warn` in `packages/configs/eslint-config/next.js`:

```js
// Change from "error" to "warn" for rules that remove code
"@typescript-eslint/no-unnecessary-condition": "warn", // instead of "error"
```

This way, ESLint won't auto-remove code, but will still warn you.

### Solution 5: Use ESLint Disable Comments

If you have code that ESLint wants to remove but you need it:

```ts
// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
if (someCondition) {
  // Your code here
}
```

## Best Practices

1. **Always review `git diff` after lint-staged runs** - Don't commit blindly
2. **Run lint-staged manually first** - See what it changes before committing
3. **Fix ESLint errors manually** - Don't rely on auto-fix for critical code
4. **Use version control** - If code gets removed, you can restore it from git history
5. **Test after committing** - Make sure your code still works after lint-staged runs

## How to Recover Removed Code

If code was already removed in a commit:

```bash
# See what was removed in the last commit
git show HEAD

# Restore a specific file from before the commit
git checkout HEAD~1 -- <file>

# Or restore from a specific commit
git checkout <commit-hash> -- <file>
```

## Recommended Workflow

1. Make your changes
2. Stage files: `git add .`
3. Run lint-staged manually: `npx lint-staged`
4. Review changes: `git diff`
5. If code was removed that you need:
   - Restore it: `git restore <file>`
   - Fix the ESLint issue properly (remove unused code or add disable comment)
6. Commit: `git commit -m "your message"`

## Configuration Files

- `.husky/pre-commit` - Runs lint-staged before commit
- `.lintstagedrc.json` - Defines what lint-staged runs
- `packages/configs/eslint-config/next.js` - ESLint rules that can remove code

