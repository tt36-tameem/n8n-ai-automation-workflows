#!/usr/bin/env bash
# Fires sample payloads at the three workflows' production webhooks.
# Prereqs: n8n running on :5678, the three workflows imported AND published,
#          mock server running (node mock-server/server.js).
N8N=${N8N_URL:-http://127.0.0.1:5678}
post() { echo "-> $1"; curl -s -X POST "$N8N/webhook/$1" -H 'Content-Type: application/json' -d @"$2"; echo; }
post lead-intake      sample-data/lead.json
post inbound-email    sample-data/email-booking.json
post inbound-email    sample-data/email-pricing.json
post inbound-email    sample-data/email-support.json
post inbound-email    sample-data/email-spam.json
post invoice-intake   sample-data/invoice-valid.json
post invoice-intake   sample-data/invoice-bad-total.json     # -> Needs Review
post invoice-intake   sample-data/invoice-missing-file.json  # -> download error branch
echo "Now check the Executions tab in n8n and the mock server's requests.jsonl."
