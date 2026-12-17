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

On a trusted local machine with Node.js, run the following in a private terminal. Do not paste the password into a shell command or terminal history. The script prompts without echoing input and prints only the values to configure as Worker secrets.

```js
// Save as generate-admin-verifier.mjs and run: node generate-admin-verifier.mjs
import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import { randomBytes, pbkdf2Sync } from "node:crypto";

const rl = createInterface({ input: stdin, output: stdout });
const password = await new Promise((resolve) => {
  stdout.write("New admin password (input may be visible in this basic prompt): ");
  rl.question("", resolve);
});
rl.close();

if (password.length < 16) throw new Error("Use at least 16 characters.");
const salt = randomBytes(32).toString("hex");
const hash = pbkdf2Sync(password, Buffer.from(salt, "hex"), 600000, 32, "sha256").toString("hex");
console.log("ADMIN_PW_SALT=" + salt);
console.log("ADMIN_PW_HASH=" + hash);
```

For truly non-echoed input, use a password manager's secure local script runner or a terminal with a no-echo prompt; do not use the basic prompt above for a sensitive production password.

## Rollout checklist

1. Generate a unique password and verifier locally.
2. Configure `ADMIN_PW_SALT` and `ADMIN_PW_HASH` as encrypted Worker secrets on a staging Worker.
3. Confirm valid login succeeds and incorrect passwords fail; verify admin routes require a valid session.
4. Configure a separate high-entropy `ADMIN_SESSION_SECRET` (also as a Worker secret) so session signing is not coupled to password rotation.
5. Deploy the reviewed candidate to staging with all existing D1, KV, AI, email and other bindings preserved.
6. Run end-to-end auth, rate-limit, product, tag and email smoke tests.
7. Only then schedule production rollout with a rollback version ready.

Do not deploy the candidate directly to production until the existing secret format and every deployed binding have been accounted for.
