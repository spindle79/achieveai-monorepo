# Skill: cleanup

Performs systematic code cleanup to maintain codebase health and quality.

## Usage

```bash
/cleanup [scope]
```

### Parameters

- `scope` (optional): Specific area to clean
  - `all` - Full cleanup (default)
  - `files` - File system audit only
  - `code` - Code quality audit only
  - `deps` - Dependency audit only
  - `docs` - Documentation audit only
  - `tests` - Test file audit only
  - `config` - Configuration audit only
  - `git` - Git and version control audit only

### Examples

```bash
# Full cleanup
/cleanup
/cleanup all

# Specific areas
/cleanup files
/cleanup code
/cleanup deps
/cleanup docs
```

## What This Skill Does

1. **Discovers Issues**
   - Scans codebase for problems
   - Identifies stray files, duplicates, TODOs
   - Finds outdated documentation
   - Detects inconsistencies

2. **Reports Findings**
   - Presents prioritized list
   - Categorizes by severity
   - Provides recommendations
   - Shows impact analysis

3. **Requests Approval**
   - Asks which changes to make
   - Explains each change
   - Gets user confirmation
   - Allows selective cleanup

4. **Executes Cleanup**
   - Makes approved changes
   - Commits related changes together
   - Runs tests after each change
   - Verifies nothing breaks

5. **Provides Summary**
   - Reports what was changed
   - Shows test results
   - Lists remaining issues
   - Suggests next steps

## Instructions for AI

When this skill is invoked:

### 1. Load Context
```markdown
ALWAYS load and follow: `.ai/workflows/code-cleanup.md`
```

### 2. Ask Clarifying Questions

Based on the scope parameter, ask:

**For full cleanup (all):**
- "This will scan the entire codebase. Should I proceed with all checks?"
- "Do you want automatic fixes where safe, or manual approval for each change?"
- "Should I create a cleanup report?"

**For specific scope:**
- "Should I also check related areas? (e.g., tests when cleaning code)"
- "Do you want fixes applied automatically or reviewed first?"

### 3. Phase 1: Discovery

Run appropriate checks based on scope:

**Files Scope:**
```bash
# Find temporary files
find . -type f \( -name "*.tmp" -o -name "*.bak" -o -name "*.old" \) -not -path "*/node_modules/*"

# Find OS-specific files
find . -type f \( -name ".DS_Store" -o -name "Thumbs.db" \) -not -path "*/node_modules/*"

# Check .gitignore for duplicates
sort .gitignore | uniq -d
```

**Code Scope:**
```bash
# Find TODOs
rg "TODO|FIXME|HACK|XXX" --type ts --type tsx

# Find console.logs
rg "console\.(log|debug|warn)" --type ts --type tsx

# Find commented code
rg "^[ ]*//.*=" --type ts --type tsx
```

**Dependencies Scope:**
```bash
# Check each package
cd packages/ui && npx depcheck
cd ../api && npx depcheck
cd ../utils && npx depcheck
cd ../types && npx depcheck

# Check for version conflicts
pnpm list --depth=0
```

**Documentation Scope:**
```bash
# Find all READMEs
find . -name "README.md" -not -path "*/node_modules/*"

# List ADRs
ls docs/adr/

# Check AI docs
ls .ai/workflows/
ls .skills/
```

**Tests Scope:**
```bash
# Find all test files
find . -type f \( -name "*.test.ts" -o -name "*.test.tsx" -o -name "*.spec.ts" \) -not -path "*/node_modules/*"

# Run tests to verify they pass
pnpm test
```

**Configuration Scope:**
```bash
# Find TypeScript configs
find . -name "tsconfig.json" -not -path "*/node_modules/*"

# Check ESLint configs
find . -name "eslint.config.*" -not -path "*/node_modules/*"

# Review .gitignore
cat .gitignore
```

**Git Scope:**
```bash
# Check for committed artifacts
git ls-files | grep -E "\.(tsbuildinfo|map)$"

# Check git hooks
ls .husky/

# Review GitHub workflows
ls .github/workflows/
```

### 4. Phase 2: Analysis & Reporting

Create a prioritized report:

```markdown
# Code Cleanup Findings

## Critical Issues (Must Fix)
- [ ] Issue 1: Description (Impact: High)
- [ ] Issue 2: Description (Impact: High)

## Important Issues (Should Fix)
- [ ] Issue 3: Description (Impact: Medium)
- [ ] Issue 4: Description (Impact: Medium)

## Nice to Have (Could Fix)
- [ ] Issue 5: Description (Impact: Low)
- [ ] Issue 6: Description (Impact: Low)

## Recommendations
1. Recommendation 1
2. Recommendation 2

## Summary
- Total issues found: X
- Files affected: Y
- Estimated fixes: Z minutes
```

Present this report to the user and ask:
- "Which category should I address? (critical/important/all)"
- "Should I fix automatically or show you each change?"

### 5. Phase 3: Execution

Based on user approval:

**For each approved change:**
1. Make the change
2. Run relevant tests
3. If tests fail, revert and report
4. Commit with descriptive message
5. Move to next change

**Use atomic commits:**
```bash
git add <related-files>
git commit -m "cleanup(files): remove temporary files"
git commit -m "cleanup(docs): update outdated README"
git commit -m "cleanup(code): resolve TODO comments"
```

**Commit message format:**
```
cleanup(<scope>): <description>

- List of changes
- Rationale if needed

[category: critical|important|nice-to-have]
```

### 6. Phase 4: Verification

After all changes:

```bash
# Run full test suite
pnpm test

# Type check
pnpm type-check

# Lint
pnpm lint

# Build
pnpm build
```

If any checks fail:
- Report the failure
- Identify which change caused it
- Ask if should revert or fix
- Re-run verification

### 7. Phase 5: Summary Report

Provide final summary:

```markdown
# Cleanup Complete ✅

## Changes Made
### Files
- Deleted X temporary files
- Removed Y backup files
- Fixed Z .gitignore duplicates

### Code
- Resolved N TODO comments
- Removed M console.logs
- Cleaned up O commented code

### Dependencies
- Removed P unused dependencies
- Updated Q outdated packages

### Documentation
- Updated R README files
- Fixed S broken links

### Tests
- Removed T orphaned tests
- Fixed U failing tests

### Configuration
- Consolidated V config files
- Fixed W duplicate settings

## Verification Results
- ✅ Tests passing: X/X
- ✅ Type checking: Pass
- ✅ Linting: Pass
- ✅ Build: Success

## Remaining Issues
- [ ] Issue 1 (requires manual review)
- [ ] Issue 2 (breaking change risk)

## Next Steps
1. Review changes
2. Address remaining issues
3. Create GitHub issues for technical debt
4. Schedule next cleanup: [date]

## Metrics
- Files deleted: X
- Lines removed: Y
- Commits made: Z
- Time saved: N hours/week
```

### 8. Best Practices

**DO:**
- Always run tests after changes
- Make atomic commits
- Ask before destructive changes
- Keep intentional TODOs (scaffolding)
- Preserve comments that explain "why"
- Create cleanup branch for review
- Document decisions in commit messages

**DON'T:**
- Remove TODO comments in scaffolding code
- Delete console.logs in error handlers
- Remove config files without understanding
- Change behavior during cleanup
- Mix refactoring with cleanup
- Skip tests
- Make large batch commits
- Remove files without verification

**SAFETY CHECKS:**
- Always verify tests pass before committing
- Revert if anything breaks
- Ask before deleting files
- Confirm before dependency removal
- Check git status before large operations
- Create backup branch for major cleanups

### 9. Error Handling

If issues occur:

**Tests fail after change:**
```markdown
⚠️ Tests failed after cleanup change:
- File: X
- Change: Y
- Error: Z

Options:
1. Revert this change
2. Fix the issue
3. Skip and continue

What would you like to do?
```

**Dependency conflict:**
```markdown
⚠️ Dependency conflict detected:
- Package: X
- Issue: Y
- Affected: Z

Options:
1. Keep current version
2. Update to latest
3. Skip this cleanup

What would you like to do?
```

**Breaking change risk:**
```markdown
⚠️ This change might break functionality:
- Change: X
- Risk: Y
- Impact: Z files

Should I:
1. Proceed with caution (run extra tests)
2. Skip this change
3. Create GitHub issue for later

What would you like to do?
```

## Integration with Workflows

This skill follows: `.ai/workflows/code-cleanup.md`

Related workflows:
- Adding components (generates clean code)
- Creating APIs (follows standards)
- Testing (maintains test quality)

## Success Criteria

Cleanup is successful when:
- [ ] All approved changes made
- [ ] Tests passing
- [ ] Type checking passes
- [ ] Linting passes
- [ ] Build succeeds
- [ ] No regressions introduced
- [ ] Summary report provided
- [ ] Remaining issues documented

## Example Session

```
User: /cleanup code

AI: I'll scan for code quality issues. This includes:
    - TODO/FIXME comments
    - console.log statements
    - Commented code
    - Unused imports

    Proceed with scan? (yes/no)

User: yes

AI: [Runs scans...]

    # Code Quality Findings

    ## Critical Issues (2)
    - TODO in /packages/api/src/trpc.ts:55 (Auth not implemented)
    - FIXME in /apps/web/src/app/page.tsx:120 (Error handling)

    ## Important Issues (5)
    - 5 console.log statements in production code

    ## Nice to Have (8)
    - 8 TODO comments in workflow examples (intentional)

    Which should I address? (critical/important/all/custom)

User: important

AI: I'll remove the 5 console.log statements:
    1. /apps/web/src/components/Card.tsx:45
    2. /packages/ui/src/components/Button.tsx:89
    3. /packages/api/src/routers/health.ts:15
    4. /packages/utils/src/formatting.ts:67
    5. /apps/web/src/lib/trpc.ts:32

    Remove all? (yes/no/review)

User: review

AI: [Shows each one for approval...]

    [Makes approved changes...]

    [Runs tests...]

    ✅ Cleanup complete!
    - Removed 4/5 console.log statements
    - Kept 1 in error handler (intentional)
    - Tests: ✅ Passing
    - Commits: 2

    Summary saved to: cleanup-report-2026-01-30.md
```

## Notes

- This skill is proactive - run regularly for maintenance
- Integrates with Git workflow - uses branches and commits
- Safe by default - always asks before destructive changes
- Customizable - user controls scope and depth
- Testable - verifies changes don't break functionality
- Documented - provides reports and summaries
