# /security-review

Run a BABAT RED security review.

## Scope

Inspect:

- `js/auth.js`
- `js/pro.js`
- `js/utils.js`
- password vault logic
- `app/src/features/passwort/`
- `app/src/features/cloud/`
- `supabase/`
- package lockfiles
- workflow files if present

## Security Rules

- Do not weaken vault crypto.
- Do not store master keys in persistent storage.
- Do not leak secrets into repo files.
- Treat AI output and imported files as untrusted.
- Keep cloud sync encrypted.
- Security review is read-only unless the user explicitly asks for fixes.

## Review Questions

1. Any committed secrets?
2. Any unsafe eval, innerHTML, or script injection paths?
3. Any import path that trusts CSV/PDF/user content too much?
4. Is AES-GCM / PBKDF2 use preserved?
5. Is Supabase storing ciphertext only?
6. Are dependencies and lockfiles sane?
7. Are service worker files safe?
8. Are AI tutor placeholders clearly non-production?

## Output

Report only concrete findings with evidence. Include confidence and exact file references.
