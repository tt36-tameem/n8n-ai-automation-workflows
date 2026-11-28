'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const HOST = '127.0.0.1';
const PORT = 8765;
const logFile = path.join(__dirname, 'requests.jsonl'); // gitignored: every request the mock receives

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    res.end();
    return;
  }

  let raw = '';
  req.on('data', (chunk) => {
    raw += chunk;
    if (raw.length > 1e6) req.destroy();
  });
  req.on('end', () => {
    let parsed = null;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = { unparsed: raw };
      }
    }
    const record = {
      receivedAt: new Date().toISOString(),
      method: req.method,
      url: req.url,
      body: parsed,
    };
    fs.appendFileSync(logFile, `${JSON.stringify(record)}\n`);

    const url = req.url.split('?')[0];
    if (url === '/health') {
      json(res, 200, { ok: true, service: 'local-mock', bind: `${HOST}:${PORT}` });
      return;
    }
    if (url === '/crm/leads' && req.method === 'POST') {
      const id = `lead_${Date.now()}`;
      json(res, 201, {
        ok: true,
        system: 'local-mock-crm',
        id,
        stored: true,
        note: 'Lead accepted by the local mock CRM endpoint. No external CRM was contacted.',
      });
      return;
    }
    if (url === '/slack/notify' && req.method === 'POST') {
      json(res, 200, {
        ok: true,
        system: 'local-mock-slack-webhook',
        channel: '#sales-leads',
        note: 'Slack-compatible payload accepted by the local mock. No Slack workspace was contacted.',
      });
      return;
    }
    const failRequested = /[?&]fail=1/.test(req.url);
    if (url.startsWith('/files/') && req.method === 'GET') {
      const name = path.basename(url);
      const file = path.join(__dirname, 'files', name);
      if (fs.existsSync(file)) {
        const buf = fs.readFileSync(file);
        res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': buf.length });
        res.end(buf);
      } else {
        json(res, 404, { ok: false, error: 'file_not_found' });
      }
      return;
    }
    if (url === '/calendar/availability' && req.method === 'GET') {
      const slots = [];
      const d = new Date();
      while (slots.length < 3) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() === 0 || d.getDay() === 6) continue;
        const day = d.toISOString().slice(0, 10);
        slots.push({ date: day, start: slots.length % 2 ? '14:00' : '10:00', timezone: 'Africa/Johannesburg (SAST)' });
      }
      json(res, 200, { ok: true, system: 'local-mock-calendar', slots });
      return;
    }
    if (url === '/email/send' && req.method === 'POST') {
      if (failRequested) { json(res, 503, { ok: false, error: 'mock_email_provider_unavailable' }); return; }
      json(res, 200, { ok: true, system: 'local-mock-email', messageId: `msg_${Date.now()}`, note: 'Accepted by local mock. No real email was sent.' });
      return;
    }
    if (url === '/sheets/append' && req.method === 'POST') {
      if (failRequested) { json(res, 500, { ok: false, error: 'mock_sheets_error' }); return; }
      json(res, 200, { ok: true, system: 'local-mock-google-sheets', updatedRange: 'Sheet1!A2:K2', note: 'Row accepted by local mock. No real spreadsheet was touched.' });
      return;
    }
    json(res, 404, { ok: false, error: 'not_found' });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`mock server listening on http://${HOST}:${PORT}`);
});
