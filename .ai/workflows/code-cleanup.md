# Code Cleanup Workflow

## Purpose

Systematically review and clean the codebase to remove:
- Stray files (temporary, backup, generated)
- Outdated documentation
- Duplicate or redundant code
- Incomplete work (TODO comments)
- Inconsistencies in naming and structure
- Orphaned dependencies
- Unused imports and exports

## When to Run Cleanup

- **After major features** - Remove scaffolding and temporary code
- **Before releases** - Ensure production-ready state
- **Monthly maintenance** - Keep codebase healthy
- **After team changes** - Address inconsistencies
- **When rogue AI agents cause issues** - Fix automated mistakes

## Cleanup Checklist

### 1. File System Audit

#### A. Identify Stray Files
```bash
# Find temporary files
find . -type f \( -name "*.tmp" -o -name "*.bak" -o -name "*.old" -o -name "*~" \) -not -path "*/node_modules/*"

# Find backup files
find . -type f -name "*.backup" -not -path "*/node_modules/*"

# Find OS-specific files
find . -type f \( -name ".DS_Store" -o -name "Thumbs.db" -o -name "desktop.ini" \) -not -path "*/node_modules/*"

# Find generated files not in gitignore
find . -type f -name "*.tsbuildinfo" -not -path "*/node_modules/*"
```

**Actions:**
- Delete temporary files
- Add patterns to `.gitignore` if needed
- Remove OS-specific files

#### B. Check for Duplicate Files
```bash
# Look for duplicate configuration
find . -name "tsconfig.json" -not -path "*/node_modules/*"
find . -name ".prettierrc*" -not -path "*/node_modules/*"
find . -name ".eslintrc*" -not -path "*/node_modules/*"

# Check .gitignore for duplicates
grep -n "^\*\.tsbuildinfo" .gitignore
grep -n "^\.DS_Store" .gitignore
```

**Actions:**
- Verify each config file is needed
- Remove duplicates in `.gitignore`
- Ensure configs extend from shared packages

### 2. Code Quality Audit

#### A. Find TODO Comments
```bash
# Find all TODOs
rg "TODO|FIXME|HACK|XXX" --type ts --type tsx --type js --type jsx

# Count by type
rg "TODO" --count --type ts --type tsx
rg "FIXME" --count --type ts --type tsx
```

**Review each TODO:**
- Is it still relevant?
- Can it be done now?
- Should it become an issue?
- Can it be removed?

**Actions:**
- Implement or remove TODOs
- Convert important ones to GitHub issues
- Update intentional scaffolding comments

#### B. Identify Incomplete Work
```bash
# Find empty functions
rg "function.*\{\s*\}" --type ts --type tsx

# Find empty catch blocks
rg "catch.*\{\s*\}" --type ts --type tsx

# Find console.log statements
rg "console\.(log|debug|warn)" --type ts --type tsx --type js
```

**Actions:**
- Complete or remove empty implementations
- Add proper error handling
- Remove debug console.logs (keep intentional ones)

#### C. Find Unused Code
```bash
# Check for unused exports (requires manual review)
# Look for exports never imported elsewhere

# Find commented code
rg "^[ ]*//.*=" --type ts --type tsx

# Find large comment blocks
rg "^[ ]*/\*" -A 10 --type ts --type tsx
```

**Actions:**
- Remove unused exports
- Delete commented-out code (use git history)
- Keep only necessary comments

### 3. Dependency Audit

#### A. Check for Unused Dependencies
```bash
# In each package, check dependencies
cd packages/ui
npx depcheck

cd ../api
npx depcheck

cd ../utils
npx depcheck
```

**Actions:**
- Remove unused dependencies
- Move dependencies to correct section (dependencies vs devDependencies)
- Update outdated dependencies

#### B. Check for Duplicate Dependencies
```bash
# Check for version conflicts
pnpm list --depth=0
```

**Actions:**
- Align dependency versions across packages
- Use workspace protocol for internal packages
- Update pnpm-workspace.yaml if needed

### 4. Test File Audit

#### A. Find Orphaned Tests
```bash
# Find test files
find . -type f \( -name "*.test.ts" -o -name "*.test.tsx" -o -name "*.spec.ts" -o -name "*.spec.tsx" \) -not -path "*/node_modules/*"
```

**For each test file, verify:**
- Does the source file still exist?
- Is the test still relevant?
- Does it pass?
- Is it properly located?

**Actions:**
- Remove tests for deleted code
- Move misplaced tests
- Update tests for changed code

#### B. Check Test Coverage
```bash
# Run tests with coverage
pnpm test -- --coverage

# Review coverage report
open coverage/index.html
```

**Actions:**
- Add tests for uncovered code
- Remove tests for deleted code
- Ensure 80%+ coverage target

### 5. Documentation Audit

#### A. Check README Files
```bash
# Find all READMEs
find . -name "README.md" -not -path "*/node_modules/*"
```

**For each README, verify:**
- Is it up to date?
- Are examples correct?
- Are links working?
- Is API documentation current?

**Actions:**
- Update outdated information
- Fix broken examples
- Update API documentation
- Remove redundant information

#### B. Check Architecture Decision Records (ADRs)
```bash
# Review ADRs
ls docs/adr/
```

**For each ADR, verify:**
- Is it still relevant?
- Has the decision changed?
- Is it properly dated?

**Actions:**
- Add new ADRs for recent decisions
- Mark superseded ADRs
- Update status (accepted, superseded, deprecated)

#### C. Check AI Documentation
```bash
# Review AI workflows
ls .ai/workflows/

# Review AI skills
ls .skills/
```

**For each guide, verify:**
- Is it current with codebase?
- Are examples working?
- Are paths correct?
- Is it DRY (no duplication)?

**Actions:**
- Update outdated examples
- Fix incorrect paths
- Consolidate duplicate information
- Add missing workflows

### 6. Naming Consistency Audit

#### A. Check Package Names
```bash
# Verify all use @achieveai scope
rg '"name":\s*"@achieveai/' packages/*/package.json
```

**Actions:**
- Ensure consistent scoping
- Use kebab-case for package names
- Follow naming conventions

#### B. Check File Names
```bash
# Find files not following conventions
find packages/ui/src/components -type f ! -name "[A-Z]*.tsx"
find packages/utils/src -type f ! -name "[a-z-]*.ts"
```

**Actions:**
- Rename to PascalCase for components
- Rename to kebab-case for utilities
- Update imports after renaming

#### C. Check Export Consistency
```bash
# Verify exports from index files
cat packages/ui/src/index.tsx
cat packages/utils/src/index.ts
cat packages/types/src/index.ts
```

**Actions:**
- Export all public APIs
- Remove exports for deleted code
- Use barrel exports consistently

### 7. Configuration Audit

#### A. Check TypeScript Configs
```bash
# Find all tsconfig files
find . -name "tsconfig.json" -not -path "*/node_modules/*"
```

**For each config, verify:**
- Extends from shared config
- Has correct paths
- No duplicate settings

**Actions:**
- Consolidate settings in shared configs
- Remove duplicate settings
- Update paths as needed

#### B. Check Linting Configs
```bash
# Check ESLint configs
find . -name ".eslintrc*" -o -name "eslint.config.*" -not -path "*/node_modules/*"

# Check Prettier config
cat .prettierrc
```

**Actions:**
- Use shared configs from `@achieveai/config-eslint`
- Remove local overrides when possible
- Ensure consistency

### 8. Git Audit

#### A. Check .gitignore
```bash
# Find duplicate entries
sort .gitignore | uniq -d

# Check for unnecessary entries
cat .gitignore
```

**Actions:**
- Remove duplicate entries
- Add missing patterns
- Remove obsolete patterns
- Organize by category

#### B. Check for Committed Artifacts
```bash
# Check for build artifacts
git ls-files | grep -E "\.(tsbuildinfo|map)$"

# Check for node_modules
git ls-files | grep "node_modules"

# Check for .env files
git ls-files | grep "\.env"
```

**Actions:**
- Remove committed artifacts
- Update .gitignore
- Add .env.example if needed

### 9. CI/CD Audit

#### A. Review GitHub Workflows
```bash
# Check workflow files
ls .github/workflows/
cat .github/workflows/ci.yml
```

**For each workflow, verify:**
- Is it still needed?
- Are actions up to date?
- Does it pass?

**Actions:**
- Update action versions
- Remove obsolete workflows
- Fix failing jobs

#### B. Check Husky Hooks
```bash
# Review git hooks
ls .husky/
cat .husky/pre-commit
cat .husky/commit-msg
```

**Actions:**
- Verify hooks are working
- Update hook commands
- Remove obsolete hooks

### 10. Package Structure Audit

#### A. Verify Package Contents
```bash
# Check each package structure
ls -la packages/*/

# Verify package.json files
cat packages/*/package.json
```

**For each package, verify:**
- Has README.md
- Has appropriate tests/
- Has tsconfig.json
- Has proper exports in package.json

**Actions:**
- Add missing files
- Fix package.json exports
- Update dependencies

## Execution Steps

### Phase 1: Analysis
1. Run automated checks (find, grep, rg commands)
2. Review output for issues
3. Create prioritized list
4. Categorize by severity (critical, important, nice-to-have)

### Phase 2: Cleanup
1. Start with critical issues
2. Fix one category at a time
3. Run tests after each change
4. Commit related changes together

### Phase 3: Verification
1. Run full test suite
2. Run type checking
3. Run linting
4. Run build
5. Manual review of changes

### Phase 4: Documentation
1. Update relevant docs
2. Document decisions in ADRs if needed
3. Update changelog if applicable
4. Create summary report

## Automated Cleanup Script

Create a cleanup script at `scripts/cleanup.sh`:

```bash
#!/bin/bash
set -e

echo "🧹 Starting code cleanup..."

# Remove temporary files
echo "📁 Removing temporary files..."
find . -type f \( -name "*.tmp" -o -name "*.bak" -o -name "*.old" \) -not -path "*/node_modules/*" -delete
find . -type f -name ".DS_Store" -delete

# Remove empty directories
echo "📂 Removing empty directories..."
find . -type d -empty -not -path "*/node_modules/*" -delete

# Fix line endings
echo "📝 Fixing line endings..."
find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" -o -name "*.json" -o -name "*.md" \) -not -path "*/node_modules/*" -exec dos2unix {} \;

# Run linter with autofix
echo "🔧 Running linter..."
pnpm lint --fix

# Format code
echo "✨ Formatting code..."
pnpm format

# Check dependencies
echo "📦 Checking dependencies..."
pnpm install --frozen-lockfile

# Run tests
echo "🧪 Running tests..."
pnpm test

# Type check
echo "🔍 Type checking..."
pnpm type-check

echo "✅ Cleanup complete!"
```

## Best Practices

### Before Cleanup
- Create a new branch
- Ensure working directory is clean
- Run full test suite to establish baseline
- Back up if making large changes

### During Cleanup
- Make atomic commits (one type of change per commit)
- Run tests frequently
- Keep changes focused
- Don't mix refactoring with cleanup

### After Cleanup
- Review all changes
- Run full CI pipeline locally
- Get peer review for large changes
- Document significant changes

## Common Pitfalls

### Don't Remove Too Much
- Keep intentional TODOs (scaffolding)
- Keep console.logs in error handlers
- Keep comments that explain "why" not "what"
- Keep test files even if source changed

### Don't Change Behavior
- Cleanup shouldn't change functionality
- Don't refactor during cleanup
- Don't optimize during cleanup
- Keep changes purely cosmetic

### Don't Skip Tests
- Always run tests after changes
- Add tests if removing dead code broke coverage
- Verify E2E tests still pass
- Check manual testing if needed

## Success Metrics

After cleanup, verify:
- [ ] All tests passing
- [ ] Type checking passes
- [ ] Linting passes with no warnings
- [ ] Build succeeds
- [ ] No TODO comments except intentional scaffolding
- [ ] No duplicate .gitignore entries
- [ ] No orphaned test files
- [ ] No unused dependencies
- [ ] Documentation is current
- [ ] Naming conventions followed
- [ ] No temporary files
- [ ] No commented code
- [ ] CI/CD passing

## Maintenance Schedule

- **Daily**: Auto-format on commit (Husky + Prettier)
- **Weekly**: Check for new TODOs, review console.logs
- **Monthly**: Full cleanup workflow
- **Quarterly**: Dependency audit and updates
- **Before releases**: Complete cleanup + documentation review

## Reporting

Create a cleanup report:

```markdown
# Code Cleanup Report - [Date]

## Summary
- Files deleted: X
- Lines removed: Y
- TODOs resolved: Z
- Dependencies updated: N

## Changes by Category
### Removed
- List of removed files/code

### Updated
- List of updated files

### Fixed
- List of issues fixed

## Recommendations
- Future improvements
- Technical debt items
- Next steps
```

## Integration with Skills

This workflow is invoked by the `/cleanup` skill, which:
1. Asks clarifying questions about scope
2. Follows this workflow systematically
3. Reports findings
4. Makes changes with approval
5. Verifies all tests pass
6. Provides cleanup summary
