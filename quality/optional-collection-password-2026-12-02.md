# Optional collection passwords

Reviewed on December 2, 2026 (Los Angeles).

New visitors can create a plain collection without an account or password. The welcome form now names the protected field Collection password and explains its local purpose. Existing encrypted collections still require their original password; creating a separate plain collection does not decrypt or replace them.

The Settings creation dialog previously selected encryption by default, unlike the welcome form. Both creation paths now start with optional protection unchecked. Switching to an existing encrypted collection keeps its password requirement. Backup file passwords and the storage/encryption contracts are unchanged.

## Verification

- Eight integration cases passed on Node 24.23.0: English/Persian fresh creation, explicit encryption selection, failed encrypted unlock without fallback, plain unlock, separate plain creation beside a protected collection, and both Settings languages.
- TypeScript passed with no errors.
- The tests exercise actual form handlers and protection requests through the existing hook scheduler. They do not establish browser, device or encryption acceptance by themselves.

The source change is ready to commit. Public deployment and browser verification are recorded separately after the exact static build is checked. Scenario launch work continues with owner rule answers; this change does not mark an incomplete scenario playable or satisfy the remaining full-release gates.
