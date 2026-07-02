# /bugfix-review

Run a BABAT RED bugfix investigation.

## Workflow

1. Reproduce or identify the failing path.
2. Read the smallest relevant code path.
3. Form one hypothesis.
4. Test that hypothesis.
5. Patch the smallest safe fix.
6. Add or identify a regression check.
7. Re-run relevant tests.

## Rules

- No speculative rewrites.
- No broad cleanup while fixing a bug.
- Work with user changes, do not revert them.
- If three attempts fail, stop and reassess.

## Output

Return:

- root cause
- changed files
- verification
- remaining risk
