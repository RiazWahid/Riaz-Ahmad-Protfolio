# Portfolio deployment and Supabase setup

This project is a static website for GitHub Pages. Supabase provides Auth and the portfolio database; two Supabase Edge Functions send and verify the second-step email link.

## 1. Check the public configuration

Open `config.js`. It currently contains the Supabase project URL, its publishable key, the administrator email, the administrator Auth user ID, and the GitHub Pages site URL.

- The publishable key is allowed in browser code when Row Level Security is enabled.
- Never paste a Supabase `secret` / `service_role` key into `config.js`, `index.html`, `admin.html`, or any other public file.
- In Supabase Dashboard > Authentication > Users, confirm the administrator user's email and ID. The current files use `riazbalochr678@gmail.com` and `52b8c517-90c7-414b-9a2e-ed16312c46ea`. If your actual Auth user ID differs, update it in `config.js`, `setup.sql`, and the Edge Function secrets in step 4.

## 2. Create or confirm the administrator account

In Supabase Dashboard > Authentication > Users, make sure the administrator account exists and has a password set. Do not enable public sign-ups for this portfolio. Only the preconfigured administrator email is accepted by the login page, and the Edge Function verifies both the Auth user ID and email.

## 3. Create/update the database tables and policies

Open Supabase Dashboard > SQL Editor, paste the contents of `setup.sql`, and run it. The script keeps the existing `portfolio` table data, refreshes the policies, and creates the server-only `admin_login_challenges` table.

The portfolio content table is public-read so visitors can see your portfolio. Only the configured administrator with both a valid password session and a verified email challenge can insert or update it. The challenge table has no browser access; only the Edge Functions use the server key.

## 4. Configure email and Edge Function secrets

Create a Resend API key with sending permission and verify a domain in Resend. Set `EMAIL_FROM` to an address on that verified domain, for example `Portfolio Admin <no-reply@yourdomain.com>`. Resend may reject messages from an unverified sender domain.

In Supabase Dashboard > Edge Functions > Secrets, add these secrets:

| Name | Value |
|---|---|
| `ADMIN_EMAIL` | `riazbalochr678@gmail.com` |
| `ADMIN_USER_ID` | `52b8c517-90c7-414b-9a2e-ed16312c46ea` |
| `SITE_URL` | `https://riazwahid.github.io/portfolio` |
| `RESEND_API_KEY` | Your Resend sending API key |
| `EMAIL_FROM` | `Portfolio Admin <no-reply@your-verified-domain.com>` |

Do not add the Resend API key or Supabase secret key to GitHub. Supabase automatically provides its server-side secret key to Edge Functions; the function source supports both the current `SUPABASE_SECRET_KEYS` variable and the legacy `SUPABASE_SERVICE_ROLE_KEY` variable.

## 5. Deploy the Edge Functions

From the extracted project folder (the folder containing `supabase/config.toml`), use the Supabase CLI:

```bash
supabase login
supabase link --project-ref pppprfudwymcmpyoktjs
supabase functions deploy send-admin-verification
supabase functions deploy verify-admin-login
```

`supabase/config.toml` configures both functions to require a valid Supabase user JWT. The first function only sends email after it confirms a password-authenticated administrator session. The second function validates the one-time token against that same browser session and records the verified session for 12 hours.

## 6. Set the Supabase Auth site URL

Open Supabase Dashboard > Authentication > URL Configuration:

- Set **Site URL** to `https://riazwahid.github.io/portfolio`.
- The custom admin email verification flow is handled by the Edge Functions and does not use a Supabase Auth magic link or redirect URL.
- If you later add password recovery, add its `reset-password.html` page to the allowed redirect URLs.

## 7. Publish on GitHub Pages

The ZIP is arranged so its files are the repository root. Upload all files and folders from the extracted ZIP directly to the root of your public GitHub repository `RiazWahid/portfolio` (do not upload them inside another `Portfolio/` folder). The repository root should contain at least:

- `index.html`
- `admin.html`
- `verify.html`
- `config.js`
- `setup.sql`

Also upload the `supabase/` folder and this README so you have the Edge Function source with the project. In GitHub, open repository Settings > Pages and configure deployment from the `main` branch and `/ (root)`.

Your public site should then be `https://riazwahid.github.io/portfolio/`.

## 8. Test the full login flow

1. Open the public GitHub Pages URL.
2. Click the profile icon. It should open `admin.html`.
3. Enter the administrator password.
4. The page should report that a verification email was sent.
5. Open the email and click **Verify & Open Admin Panel**.
6. The browser opens `verify.html`, where the Edge Function verifies the one-time token against the same password-authenticated browser session.
7. The browser opens `admin.html`. The admin page checks the verified session with Supabase before displaying the workspace.
8. Try changing a small portfolio field and confirm it appears on the public page after refresh.

The verification token expires after 10 minutes and is single-use. After successful verification, that exact administrator session can edit the portfolio for 12 hours. If the link expires, return to the login page and repeat the password step. Open the email link in the same browser where you entered the password; if the email app opens a different browser, copy the link into the original browser.

## Current limitation

The existing **Forgot password?** link displays a notice. A password-reset email page is not included; reset the admin password from Supabase Dashboard > Authentication > Users.

## Troubleshooting

- **Email not received:** inspect the `send-admin-verification` Edge Function logs and Resend logs. Check `RESEND_API_KEY`, `EMAIL_FROM`, and that the sender domain is verified.
- **`Failed to send a request to the Edge Function`:** confirm both functions are deployed, check the function names, and confirm `send-admin-verification` remains configured with JWT verification enabled.
- **Admin panel stays on login:** confirm the `ADMIN_USER_ID` matches the actual Supabase Auth user ID, open the verification link in the same browser as the password step, and check the `verify-admin-login` and `send-admin-verification` logs.
- **Portfolio content cannot be saved:** rerun `setup.sql` and confirm the admin Auth user ID in the SQL policy is correct.
