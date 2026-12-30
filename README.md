# KPM Dining

The English and Tamil interface for KPM Dining runs on phones, tablets and desktops.

[Open staff sign-in](https://dinning.kpmprivatelimited.workers.dev/) · [Try the shared demo](https://dinning.kpmprivatelimited.workers.dev/?demo=1) · [தமிழில் மாதிரி](https://dinning.kpmprivatelimited.workers.dev/?demo=1&lang=ta)

## Public frontend

The GitHub Pages build in `docs` includes a browser-only demo. Select **Explore the demo** to try bookings, a tablet order, kitchen status, receipts, menus, stock, staff and subscription controls. Use fictional information. Sample records are saved in this browser. Opening demo QR links on a different device starts a separate preview there.

**Staff sign-in** opens the live Cloudflare application. Registered hotels, guest orders and staff sessions stay on that service. Use a table QR printed from the live hotel for real service.

## Development

Use Node.js 24 and npm. Run `npm ci`, `npm test` and `npm run build`. Serve the `docs` directory over HTTP to review the build. For example, run `python -m http.server 8080 --directory docs` and open [localhost](http://localhost:8080/).

The compiled frontend uses relative paths for project sites. The publishing source is the `main` branch and the `/docs` folder. Commit changes to source files and the rebuilt `docs` together.

## Contents

- `app` contains the screens and styling.
- `lib` contains the sample model, Tamil translations, QR rendering and the local preview.
- `public` contains the food illustrations, fonts and third-party notices.
- `scripts` contains the workflow, preview and language tests.

KPM Private Limited. All rights reserved. Third-party assets and libraries retain their respective licenses.
