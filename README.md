# n8n AI Automation Workflows

Three importable [n8n](https://n8n.io) workflows that show how I connect websites, inboxes and documents to AI and business tools, so leads, enquiries and invoices are handled automatically instead of sitting in an inbox.

**Built by [Tameem Soliman](https://tameem-soliman-portfolio.vercel.app)** · Full-stack web & AI developer · [CompletaScale](mailto:tameem@completascale.com)
Portfolio: <https://tameem-soliman-portfolio.vercel.app> · Contact: [tameem@completascale.com](mailto:tameem@completascale.com)

> **These are demo / portfolio workflows.** They run on sample data against a small local mock server, and nothing in this repo is a real client project or a real client result. No credentials, API keys or personal contact details are included: every external service uses a mock endpoint or a disabled node that you connect with your own credentials.

| # | Workflow | Business problem it solves |
|---|----------|----------------------------|
| 1 | [AI Lead Qualifier & CRM Router](workflows/01-AI-Lead-Qualifier-CRM-Router.json) | Website leads all look the same, so hot ones wait in the queue |
| 2 | [AI Inbound Email Auto-Responder + Booking](workflows/02-AI-Email-Auto-Responder-Booking.json) | Enquiries sit unanswered for hours, and people who want a call have to go back and forth to get one |
| 3 | [Invoice PDF Extraction to Google Sheets](workflows/03-Invoice-PDF-Extraction-to-Google-Sheets.json) | Someone re-types invoice details into a spreadsheet by hand, and mistakes slip through |

All three share the same design rules:

- **Runs without paid keys.** The path that actually executes uses deterministic logic (keyword scoring, regex parsing). A real OpenAI model/agent path is wired in but **disabled** until you add your own credential.
- **Fails safely.** Each has retries on external calls, an error branch or error output where a failure can happen, and an **Error Trigger** branch that alerts Slack with the failed node and execution link.
- **Documented on the canvas.** Clear node names and sticky notes explain every stage.
- **Placeholder credentials only.** Nothing is saved in the JSON. Disabled nodes (Slack, Gmail, SMTP, Google Sheets, OpenAI) show where your credentials go.

---

## 1. AI Lead Qualifier & CRM Router

**Problem:** every form submission lands in the same pile. Hot leads wait as long as tyre-kickers.

**Flow:** website form → normalize fields → score the lead (budget band + intent phrases + contact completeness) → route **hot / warm / cold**:

- **Hot:** add to CRM, Slack-compatible notification, priority email draft.
- **Warm:** add to CRM, first-touch email draft, wait (2 s in the demo, 24 h in production), follow-up draft.
- **Cold:** add to CRM, low-pressure nurture draft.

**Key nodes:** `Website Form Lead` (webhook) · `Normalize Lead Fields` · `Code Fallback: Score Lead` · `AI Qualification Agent` + `OpenAI Chat Model` (disabled) · `Route by Lead Tier` (Switch) · `HOT/WARM/COLD: Add to CRM` · `Wait` · email drafts.

**Error handling:** CRM calls retry twice; any unhandled failure goes to the Error Trigger branch, which posts to Slack. (Tested by pointing a CRM node at a failing endpoint: two attempts, then the alert fired.)

![Lead qualifier canvas](screenshots/01-lead-qualifier-canvas.png)
![Lead qualifier successful execution](screenshots/01-lead-qualifier-execution.png)

---

## 2. AI Inbound Email Auto-Responder + Booking

**Problem:** enquiries wait hours for a reply, and booking a call takes several emails.

**Flow:** inbound email → normalize (and strip quoted replies) → **input guard** → classify intent (**booking / pricing / support / spam / other**) → draft a tailored reply → send → log → Slack alert.

- **Booking:** fetches open calendar slots and offers them with a booking link.
- **Pricing:** replies with package ranges and a booking link.
- **Support:** acknowledges and sets a response expectation.
- **Spam / other:** logged, never auto-replied to.

**Key nodes:** `Inbound Email (Webhook stand-in)` · `Normalize Email` · `Valid Sender & Body?` · `Classify Intent` (keyword fallback) · `AI Intent Classifier` + `OpenAI Chat Model` (disabled) · `Route by Intent` · `Fetch Open Booking Slots` · `Draft Reply: …` · `Send Reply` · `Log to Sheet` · `Slack` alert · disabled Gmail node.

**Error handling:**

- Invalid payloads are caught by the guard and logged as `rejected_invalid_input`.
- `Send Reply` retries, then its **error output** queues the lead for a human (`send_failed`), logs it and alerts Slack, so no enquiry is silently lost.
- Anything else triggers the **Error Trigger** branch.

**Swap for production:** replace the webhook with the *Email Trigger (IMAP)* or *Gmail Trigger* node and the mock `Send Reply` with Gmail/SMTP/Outlook. The rest is unchanged.

![Email responder canvas](screenshots/02-email-responder-canvas.png)
![Email responder successful execution](screenshots/02-email-responder-execution.png)

---

## 3. Invoice PDF Extraction to Google Sheets

**Problem:** invoices are re-typed into spreadsheets, which is slow and error-prone.

**Flow:** invoice PDF URL → download → extract text → parse vendor, number, dates, line items and totals → **validate** → write the row:

- **Passes validation:** appended to the **Invoices** sheet and a Slack summary is sent.
- **Fails validation or can't be read:** appended to **Needs Review** with the reasons, plus a Slack alert.

Validation rules: required fields present · subtotal + tax = total · line items add up to the subtotal · due date is after the invoice date.

**Key nodes:** `Invoice Received (Webhook stand-in)` · `Download Invoice PDF` · `Extract Text From PDF` · `Parse Invoice Fields (regex)` · `AI Invoice Extractor` + `OpenAI Chat Model` (disabled, for messy layouts) · `Validate Totals & Required Fields` · `Passed Validation?` · `Append Row` (mock Sheets) · disabled Google Sheets node.

**Error handling:** `Download Invoice PDF` and `Extract Text From PDF` both have an **error output** (bad URL, corrupt or scanned PDF) that routes to Needs Review, and the Error Trigger branch covers the rest. Scanned image PDFs would need an OCR step or the AI vision path.

![Invoice extraction canvas](screenshots/03-invoice-extraction-canvas.png)
![Invoice extraction successful execution](screenshots/03-invoice-extraction-execution.png)

---

## How to import and run

You need **n8n 2.x** (built and tested on 2.49.8) and Node.js.

1. In n8n choose **Workflows → Import from File** and pick a JSON from [`workflows/`](workflows). Repeat for the others.
2. Start the mock server so the HTTP nodes have something to talk to:
   ```bash
   node mock-server/server.js     # listens on http://127.0.0.1:8765
   ```
   It stands in for a CRM, Slack webhook, email API, Google Sheets, a booking calendar and a PDF host. Ready-made sample invoices are in `mock-server/files/`.
3. Open a workflow and click **Execute workflow** (each starts from a *Manual Test* node with sample data). Or publish it and fire the webhooks:
   ```bash
   ./test.sh      # posts the files in sample-data/ to the production webhooks
   ```
4. **Error Trigger:** to enable the global error branch, open *Workflow Settings → Error Workflow* and select the same workflow (it must be published first).
5. **Go live:** replace the `(mock …)` HTTP nodes with the real nodes, and enable the disabled ones after adding your own credentials. For the AI path, add an OpenAI credential, enable the model and agent nodes, and route the normalized data into the agent.

## Test status

Run on a local n8n 2.49.8 with the mock server, sample data only:

| Workflow | Happy path | Failure paths exercised |
|---|---|---|
| 1 Lead qualifier | ✅ webhook and manual runs | CRM failure → 2 attempts → Error Trigger Slack alert |
| 2 Email responder | ✅ booking, pricing, support, spam, invalid input | email provider down → queued for human + Slack alert; sheet failure → Error Trigger alert |
| 3 Invoice extraction | ✅ valid invoice → Invoices sheet | totals mismatch → Needs Review; missing file (404) → download error branch → Needs Review |

Not tested: real OpenAI/Gmail/Slack/Google Sheets nodes (these need your own credentials and are shipped disabled), scanned or image-only PDFs, and production volumes.

## Repo layout

```
workflows/       importable n8n workflow JSON (no credentials)
screenshots/     canvas + successful-execution screenshots
mock-server/     tiny Node mock for CRM / Slack / email / Sheets / calendar + sample PDFs
sample-data/     payloads used by test.sh
loom-scripts.md  45–75 second walkthrough scripts for each workflow
```

## Work with me

I build conversion-focused websites, custom web apps and AI workflows like these for small businesses and teams.
Portfolio and case studies: <https://tameem-soliman-portfolio.vercel.app>
Email: [tameem@completascale.com](mailto:tameem@completascale.com)

License: [MIT](LICENSE)
