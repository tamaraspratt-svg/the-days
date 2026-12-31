# The Days: putting it online

You don't need to write any code. Claude can walk you through each step.

## 1. Put it on Cloudflare
1. In Cloudflare, open **R2** and turn it on. It asks for a card. The first 10 GB a month are free.
2. Open **Workers & Pages**, choose **Create application**, then **Get started** beside **Import a repository**, and pick `the-days`.
3. Leave the settings as they are and press **Save and Deploy**. It makes the database and photo storage for you.
4. You'll get a test address ending in `workers.dev`. Open it.

## 2. Add the settings
In the project, open **Settings**, then **Variables and Secrets**. Add these one at a time. Choose **Secret** for the ones marked secret. Never paste a secret into a chat or an email.

| Name | What it is | Where it comes from |
| --- | --- | --- |
| `SITE` | Your address, like `https://withlovethedays.com` | You |
| `FROM` | `The Days <hello@withlovethedays.com>` | You |
| `HELP_TO` | Not needed. Purchases, refunds, questions and reports all go to hello@withlovethedays.com. Set this only to send them somewhere else | You |
| `ADDRESS` | Your business mailing address, for the bottom of emails | You |
| `RESEND_KEY` (secret) | Sends the email | Resend, API Keys |
| `STRIPE_KEY` (secret) | Takes payments. Use the test key first (`sk_test_`) | Stripe, Developers, API keys |
| `STRIPE_WEBHOOK` (secret) | Lets Stripe tell us someone paid | Step 3 |
| `ANTHROPIC_KEY` (secret) | Writes the drafts | Claude Console, API keys |
| `GOOGLE_KEY` (secret) | Lists what’s near a postal code on Resources | Google Cloud, Places API (New), a key limited to that API |
| `NEAR_CAP` | Lookups a month before it goes back to map links. Starts at 950, which is free | Leave it out until you want more |

Each part stays politely switched off until its setting is there.

## 3. Connect Stripe
In Stripe, open **Developers**, then **Webhooks**, and add an endpoint:
- Address: `https://withlovethedays.com/api/stripe`
- Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`

Copy its signing secret into `STRIPE_WEBHOOK`.

## 4. Connect the domain and email
- In the project, **Settings**, **Domains & Routes**, add `withlovethedays.com`, `www.withlovethedays.com` and `withlovethedays.ca`. The last two send people to the first.
- In Resend, add the domain and let it put its records into Cloudflare.
- `hello@withlovethedays.com` is a Google Workspace inbox. Don’t turn on Cloudflare Email Routing. It would take the mail away from Google.
- In Stripe, open **Settings**, **Customer emails**, and turn on receipts for successful payments and refunds.

## 5. Before real families use it
- [ ] Buy each package once with Stripe's test card, then refund one.
- [ ] Try it on a real iPhone and a real Android phone.
- [ ] Send one print folder to a real shop.
- [ ] Have a lawyer read `/privacy` and `/terms`.
- [ ] Have someone who does this for a living check the security.
- [ ] Set a monthly spending limit in the Claude Console.
- [ ] Only then swap in the live Stripe key.

## Changing the site later
`app/index.html` is the page. `node build.js` turns it into the live one in `public/`. `node test/server.js` runs a pretend copy, and `node test/check.js` tries to break into it.

Public pages have real addresses, listed in `src/paths.js`. After changing an article or a public page, run `node build.js`, start the pretend copy, then run `python3 make-pages.py`. It remakes the plain pages and the sitemap. The test address stays out of Google. When withlovethedays.com is connected, change `SITE` in `wrangler.jsonc`, and every address, link and the sitemap follow.
