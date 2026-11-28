# Loom walkthrough scripts

Each script is about 60 seconds when read at a natural pace (roughly 150 words). Keep it conversational rather than word for word, and stop early if you've made the point.
**Setup before recording:** n8n open on the workflow canvas, the mock server running, and the execution view of a successful run ready in a second tab. Be honest that these are demo workflows on sample data.

---

## 1. AI Lead Qualifier & CRM Router (about 60 s)

**[0-8s, canvas full view]**
"Hi, I'm Tameem. Here's an n8n workflow I built that stops hot website leads waiting in the same pile as everyone else."

**[8-25s, point at intake and normalize]**
"A contact form submission comes in here. This step cleans up the fields so any form works. Then the qualifier scores it on budget, buying-intent phrases, and whether the contact details are complete."

**[25-42s, point at the switch and three branches]**
"Based on the score it routes hot, warm or cold. Hot leads go to the CRM, ping Slack, and get a priority email draft. Warm leads get a first email, a wait, then a follow-up. Cold leads get a gentle nurture email."

**[42-52s, switch to execution tab]**
"This run is green. The sample lead scored warm, and you can see it took the warm branch. Everything runs on sample data here. The AI agent path is wired in and switches on with your own OpenAI key."

**[52-60s, canvas bottom, error branch, then face]**
"If anything fails, the CRM calls retry and then a Slack alert tells you which step broke. If you want something like this for your business, message me with what you're using now."

---

## 2. AI Inbound Email Auto-Responder + Booking (about 65 s)

**[0-8s, canvas full view]**
"Hi, I'm Tameem. This workflow replies to inbound enquiries within seconds and lets people book a call without the back and forth."

**[8-25s, intake, guard and classifier]**
"An email arrives here. In production this is a Gmail or IMAP trigger. First a guard throws out empty or invalid messages. Then the classifier decides whether it's a booking request, a pricing question, a support issue, or spam."

**[25-45s, branches and Send Reply]**
"Booking requests pull open calendar slots and reply with real times plus a booking link. Pricing questions get package ranges. Support gets an acknowledgement. Spam is logged and never answered. Every reply is logged to a sheet and sent to Slack."

**[45-58s, error branch, then execution tab]**
"Here's what makes it safe. If the email provider is down, the lead isn't lost. It's queued for me, logged, and I get a Slack alert. And this successful run shows the booking path from start to finish."

**[58-65s, face on camera]**
"This is a demo on sample data. If your enquiries sit unanswered, I can build this around your inbox and calendar."

---

## 3. Invoice PDF Extraction to Google Sheets (about 65 s)

**[0-8s, canvas full view]**
"Hi, I'm Tameem. This workflow turns a PDF invoice into a clean spreadsheet row, so nobody re-types invoices by hand."

**[8-25s, intake, download and extract]**
"A PDF link comes in here. The workflow downloads the file and reads the text. Next, it pulls out the vendor, invoice number, dates, line items and totals."

**[25-42s, validate and the IF node]**
"Then it checks the numbers: required fields are present, subtotal plus tax equals the total, and the line items add up. If everything passes, the row goes into the Invoices sheet and Slack gets a summary."

**[42-55s, Needs Review branch, then execution tab]**
"If something doesn't add up, or the file can't be read, it goes to a Needs Review sheet with the reason, and finance gets an alert. Nothing wrong ends up in your books silently. Here's a successful run on a sample invoice."

**[55-65s, face on camera]**
"Extraction here is rule-based on clean invoices. For messy layouts there's an AI extractor wired in, ready for your OpenAI key. If you're processing invoices manually, send me a sample and I'll show you how I'd set it up."
