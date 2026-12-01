# Admin app

Standalone Vite app for `https://admin-kaidev99.netlify.app/`.

## Local setup

1. Configure the backend variables in `apps/backend/.env`:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD_SALT`
   - `ADMIN_PASSWORD_HASH` (64-byte scrypt hash, hex)
   - `JWT_ACCESS_SECRET` (long random secret)
   - `ADMIN_URL=http://localhost:5174`
2. Generate a password hash with Node:

   ```sh
   node -e "const c=require('node:crypto');const salt=c.randomBytes(16).toString('hex');c.scrypt(process.argv[1],salt,64,(e,k)=>console.log(JSON.stringify({salt,hash:k.toString('hex')})))" 'your-password'
   ```

   Save the printed `salt` and `hash` into the backend environment. Never commit them.
3. Run `pnpm --filter admin dev`. Local API URL follows the hostname used to open the admin page, so cookies stay on the same site.

For Netlify, create a separate site for the admin app and set its configuration file to `apps/admin/netlify.toml` (repository root as the base directory). That config proxies `/api/*` to Render, keeping the browser and HttpOnly auth cookies on the admin origin.

For the deployed backend, configure these Render environment values before login can work:

- `ADMIN_URL=https://admin-kaidev99.netlify.app`
- `ADMIN_USERNAME=kai-admin`
- `ADMIN_PASSWORD_SALT` and `ADMIN_PASSWORD_HASH` copied from the local backend environment (they correspond to the password issued for the admin account)
- `JWT_ACCESS_SECRET` as a long random secret
- `CLIENT_URL` as the public website origin
- `MONGO_URI` as the MongoDB connection string

The local `.env` is not uploaded to Render. Do not put the password or hash in the frontend or commit either value.
The access and refresh tokens are HttpOnly cookies; JavaScript cannot read their values. The login response only returns the admin identity, while the browser stores the cookies from the `Set-Cookie` response headers.

## Single admin account and commenters

The backend accepts one environment-configured admin identity. There are no registration, account creation, or account deletion endpoints; changing the identity requires updating the backend environment. The admin's **Người bình luận** page reads the protected `GET /api/admin/commenters` endpoint and has no edit/delete actions.

## GitHub Actions deployment

The `deploy-admin` workflow publishes `apps/admin/dist` to a separate Netlify site. Add these GitHub Actions secrets:

- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID` for the public web site
- `NETLIFY_ADMIN_SITE_ID` for the admin site
- `RENDER_DEPLOY_HOOK_URL`
- `VITE_API_URL` for the public web site's direct backend API URL

The admin build sets `VITE_API_URL=/api`; `apps/admin/public/_redirects` proxies that path to Render so auth cookies remain on the admin site's origin.
