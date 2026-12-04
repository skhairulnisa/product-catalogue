# ReplyBox client user access

Static form for Utopia Group (Malaysia). A client lists their team and which WhatsApp lines each person should access in ReplyBox, instead of filling in the Excel template.

GitHub Pages publishes the `main` branch. After this folder is merged, the form is at:

https://skhairulnisa.github.io/product-catalogue/user-access/

The product catalogue pages are unchanged.

## WhatsApp number

The form does not send anything to a server. **Send via WhatsApp** opens a `wa.me` link. The number and the name shown on the review screen are at the top of [`app.js`](app.js):

```js
const UTOPIA_WHATSAPP = '60162335366';
const UTOPIA_WHATSAPP_LABEL = 'Alya Husna (Utopia)';
```

`60162335366` is Alya Husna at Utopia. The review screen says the summary is sent to **Alya Husna (Utopia)**.

To point the form at someone else, change both constants. The number is digits only: no `+`, spaces, or dashes, country code first. For a Malaysian mobile, drop the leading `0` (`012-345 6789` becomes `60123456789`). If the number still contains `X`, the review screen says it is not configured.

## What clients do

1. Company name, contact person, and date.
2. One row per WhatsApp line: brand, what the line is for, and the phone number (`TBD` is allowed).
3. One row per person: name, personal work email, phone and department if they have them, role (Agent, Manager, Admin, or Viewer), and a tick for each line. Ticks and the counts (users per line, lines per user) update as they type.
4. Open **Role rules** for the recommended permission matrix. Real ReplyBox permissions may differ; confirm them during onboarding.
5. **Submit** shows a review only. Nothing is sent until they choose:
   - **Send via WhatsApp** — text summary to Alya Husna (Utopia), `60162335366`
   - **Download Excel** — a formatted `.xlsx` workbook (`User-Access-<Company>-<YYYY-MM-DD>.xlsx`) with a summary, the access matrix, and the WhatsApp lines. ExcelJS is included in `vendor/`.
   - **Download CSV** — a plain CSV of the access list, if a spreadsheet file is not needed.
   - **Copy summary** — the same text as the WhatsApp message.

**Load example** fills a fictional sample, Contoh Sdn Bhd (brands such as Kedai Bunga Mawar, names such as Ali Ahmad, emails on example.com, phones like 012-000 0001). It includes the shared `marketing@example.com` inbox so the warning is visible. Nothing in that sample is a real client.

A draft is saved in the visitor's browser only (`localStorage`, key `utopia-replybox-user-access-v2`). Clearing the form deletes it. Older drafts from the previous sample are ignored.

Shared-looking inboxes are a warning, not a block. The local part is compared with: marketing, admin, info, sales, support, hello, contact, enquiry, enquiries, office, reception, hr, accounts, billing. At least one Admin is required. More than two Admins is a warning.
