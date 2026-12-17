# Live TAGVERIS app Worker

`tagveris-app.js` mirrors the Cloudflare Worker currently attached to `tagveris.com`. It is maintained separately from the Vite/React `pixel-perfect-replica` Worker, which is used as the `SITE` service binding for the remaining pages.

## Changes in this branch

- Save Digital Product Passport data through the API's `/api/products/:id/dpp` endpoint (the previous UI incorrectly sent those fields to `/api/products/:id`, where they were ignored).
- Expose batch number and manufacture date in the DPP editor and manufacture date during product creation, so the required DPP fields can be completed before activation.
- Route QR/NFC landing-page verification through `/api/verify/:code`, so scans are recorded in the verification log instead of only being read directly from D1.
- Display the real manufacturer verification count from `/api/stats`.
- Make the admin dashboard's Leads, Orders and Verifications tabs load their corresponding live endpoints; fix the four overview metric element IDs.

## Deployment boundary

This file is a source mirror and proposed patch. It has **not** been uploaded to or activated on the live `tagveris-app` Worker. The existing `pixel-perfect-replica` Workers Builds integration does not deploy this file to `tagveris-app`. Production deployment must explicitly upload this Worker with its existing `API`, `DB` and `SITE` bindings preserved.
