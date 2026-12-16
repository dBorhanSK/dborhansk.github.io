# Borhan_SK Unified Developer Portfolio

A bilingual Persian/English developer portfolio with an Appwrite-powered order workflow and private owner dashboard.

## Architecture

- **GitHub Pages** serves the static website at `https://dborhansk.github.io/`.
- **Appwrite Cloud** provides TablesDB, owner authentication, guest customer sessions, file storage, and server-side Functions.
- **Cloudflare is not required** for this setup. GitHub Pages remains the frontend host, while Appwrite handles dynamic backend features.

## Features

- Developer-focused visual identity and code-editor hero
- Persian/English language switch with RTL/LTR support
- Services, portfolio projects, skills, profile and resume link management
- Project request form with attachments
- Private customer/owner conversation per order
- Contact/support inbox
- Feedback moderation before public display
- Owner-only dashboard for orders, messages, projects, services and site profile
- Privacy and 404 pages

## Deploy to GitHub Pages

For the root URL, the GitHub repository must be named exactly `dborhansk.github.io` and be public on GitHub Free.

1. Create the `dborhansk.github.io` repository.
2. Upload the contents of this folder to the repository root (`index.html` must be at the root).
3. In **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/(root)`.
4. The site will be served at `https://dborhansk.github.io/`.

## Appwrite setup

Add `dborhansk.github.io` as a Web platform hostname in the Appwrite project. For local testing, also add `localhost` and `127.0.0.1`.

The existing Appwrite identifiers from the supplied project are kept in `assets/js/config.js`. Verify that the Project ID and Owner User ID belong to your intended Appwrite project and owner account before publishing. These identifiers are not API keys.

Never place an Appwrite API key or secret in public HTML or JavaScript. Use a local `.env` file only for the one-time setup script and never commit it.

Required TablesDB tables: `site_profile`, `services`, `projects`, `orders`, `order_messages`, `order_admin`, `feedback_inbox`, `feedback_admin`, `public_feedback`, `contact_messages`, `message_admin`.

Required Storage bucket: `client_files`.

If the schema does not exist yet, copy `.env.example` to `.env`, fill in your Appwrite endpoint, project ID, temporary setup API key and owner user ID, then run:

```bash
node tools/setup-appwrite.mjs
```

Remove the temporary setup key after the script succeeds. Do not upload `.env` to GitHub.

## Appwrite Functions

Deploy the two Functions referenced by `assets/js/config.js`:

- `delivery_link` from `functions/create-delivery-link/`
- `order_chat` from `functions/order-chat/`

Use the scopes and environment variables documented in `README_FA.md` and the source comments. Confirm that the Function IDs match `appwriteDeliveryFunctionId` and `appwriteChatFunctionId` in `config.js`.

## Contact links

- Personal Telegram: [@Borhan_SK](https://t.me/Borhan_SK)
- Work showcase channel: [@Borhan_SK_bot](https://t.me/Borhan_SK_bot)

## Guest-session limitation

Customers use anonymous Appwrite sessions for order tracking. Their order conversation is tied to that browser session; clearing browser data or losing the guest session may prevent recovery. Cross-device recovery is not enabled in this version.
