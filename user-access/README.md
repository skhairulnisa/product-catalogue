# ReplyBox client user access

Static form for Utopia Group (Malaysia). A client lists their team and which WhatsApp lines each person should access in ReplyBox, instead of filling in the Excel template.

GitHub Pages publishes the `main` branch. After this folder is merged, the form is at:

https://skhairulnisa.github.io/product-catalogue/user-access/

The product catalogue pages are unchanged.

## Set the WhatsApp number

The form does not send anything to a server. **Send via WhatsApp** opens a `wa.me` link. The destination number is one constant at the top of [`app.js`](app.js):

```js
const UTOPIA_WHATSAPP = '60XXXXXXXXX';
```

Replace `60XXXXXXXXX` before sharing the link with a client.

- Digits only. No `+`, spaces, or dashes.
- Put the country code first. For a Malaysian mobile, drop the leading `0`.
- `012-345 6789` becomes `60123456789`.

Until that placeholder is replaced, the review screen says the number is not configured. The button still builds the link so it can be checked.

## What clients do

1. Company name, contact person, and date.
2. One row per WhatsApp line: brand, what the line is for, and the phone number (`TBD` is allowed).
3. One row per person: name, personal work email, phone and department if they have them, role (Agent, Manager, Admin, or Viewer), and a tick for each line. Ticks and the counts (users per line, lines per user) update as they type.
4. Open **Role rules** for the recommended permission matrix. Real ReplyBox permissions may differ; confirm them during onboarding.
5. **Submit** shows a review only. Nothing is sent until they choose:
   - **Send via WhatsApp** — text summary to `UTOPIA_WHATSAPP`
   - **Download Excel** — the access matrix in the template layout (SheetJS from a CDN). If the library cannot load, a CSV is downloaded instead.
   - **Download CSV** — the same matrix, UTF-8, opens in Excel.
   - **Copy summary** — the same text as the WhatsApp message.

**Load example** fills the DC Cleaning sample from the Excel file, including the shared `marketing@` inbox so the warning is visible. That sample is not a real submission.

A draft is saved in the visitor's browser only (`localStorage`, key `utopia-replybox-user-access-v1`). Clearing the form deletes it.

Shared-looking inboxes are a warning, not a block. The local part is compared with: marketing, admin, info, sales, support, hello, contact, enquiry, enquiries, office, reception, hr, accounts, billing. At least one Admin is required. More than two Admins is a warning.
