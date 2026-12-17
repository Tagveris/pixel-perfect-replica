# TAGVERIS admin credential migration

This procedure is required before deploying the hardened API candidate. Never send an admin password, salt, hash, API token, or other secret in chat or commit it to Git.

## New verifier format

The candidate accepts only:
- PBKDF2-HMAC-SHA256
- 600,000 iterations
- 32-byte cryptographically random salt, encoded as 64 lowercase hexadecimal characters
- 32-byte derived key, encoded as 64 lowercase hexadecimal characters

Legacy plaintext, unsalted SHA-256, low-iteration hashes, and bcrypt strings are rejected. This is intentionally a breaking hardening change: rotate the admin credential and validate it in a staging Worker before production deployment.

## Generate values locally

On a trusted local machine with Python 3, save and run this script. The password is entered with echo disabled; the script prints only the salt and derived hash. Do not paste the password into a shell command, terminal history, chat, or repository.

```python
import getpass
import hashlib
import secrets

password = getpass.getpass("New admin password: ")
if len(password) < 16:
    raise SystemExit("Use at least 16 characters.")

salt = secrets.token_bytes(32)
derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 600_000, dklen=32)
print("ADMIN_PW_SALT=" + salt.hex())
print("ADMIN_PW_HASH=" + derived.hex())
```

Store the output directly in the Cloudflare Worker secret settings. Clear your terminal when finished.

## Rollout checklist

1. Generate a unique password and verifier locally.
2. Configure `ADMIN_PW_SALT` and `ADMIN_PW_HASH` as encrypted Worker secrets on a staging Worker.
3. Confirm valid login succeeds and incorrect passwords fail; verify admin routes require a valid session.
4. Generate a separate 32-byte random session-signing secret locally (for example `python -c 'import secrets; print(secrets.token_hex(32))'`) and configure it as the encrypted `ADMIN_SESSION_SECRET` Worker secret. The candidate rejects missing or malformed values and never falls back to `ADMIN_PW_HASH`.
5. Deploy the reviewed candidate to staging with all existing D1, KV, AI, email and other bindings preserved.
6. Run end-to-end auth, rate-limit, product, tag and email smoke tests.
7. Only then schedule production rollout with a rollback version ready.

Do not deploy the candidate directly to production until the existing secret format and every deployed binding have been accounted for.

## Isolated preview build configuration

The Cloudflare Workers Builds configuration for this security branch uploads versions only to the Wrangler `preview` environment. Its deploy command is:

```sh
npx wrangler versions upload --config .output/server/wrangler.json --env preview
```

The explicit generated config path avoids Nitro's redirected-config limitation when the source Wrangler file contains `env.preview`. The explicit `--env preview` keeps the preview Worker and its separate `tagveris-preview-db` binding selected. `versions upload` uploads a version; it does not promote that version to live traffic. Verify the Cloudflare build logs and target Worker name before any later deployment action.
