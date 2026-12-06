// SmartHire Prep - tiny local server (no npm packages needed, Node 18+).
//   1. serves the website files (index.html, css/, js/, bank/)
//   2. POST /api/ai  -> asks the Anthropic API and returns JSON (your API key stays here, on the server)
// Run:  node server.js   then open http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');

// ---- read settings from .env (simple KEY=value lines) ----
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(function (line) {
    var m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* no .env file yet - that is fine */ }

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
                '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

// The model sometimes wraps JSON in ```json fences - strip them before parsing.
function parseJsonReply(text) {
  var t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(t); } catch (e) {
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a !== -1 && b > a) return JSON.parse(t.slice(a, b + 1));
    throw e;
  }
}

async function handleAi(req, res) {
  if (!API_KEY) return sendJson(res, 503, { error: 'AI is not configured. Copy .env.example to .env and add your ANTHROPIC_API_KEY.' });
  var body = '';
  req.on('data', function (c) { body += c; if (body.length > 200000) req.destroy(); });
  req.on('end', async function () {
    try {
      var prompt = JSON.parse(body).prompt;
      if (!prompt) return sendJson(res, 400, { error: 'Missing prompt.' });
      var r = await fetch(API_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({
          model: MODEL, max_tokens: 2000,
          system: 'You are an interview assistant. Reply with ONLY one valid JSON object and nothing else.',
          messages: [{ role: 'user', content: prompt }]
        })
      });
      var data = await r.json();
      if (!r.ok) return sendJson(res, r.status === 429 ? 429 : 502, { error: r.status === 429 ? 'The AI service is busy. Please wait a moment and try again.' : 'The AI service returned an error (' + r.status + ').' });
      var text = (data.content || []).map(function (c) { return c.text || ''; }).join('');
      sendJson(res, 200, parseJsonReply(text));
    } catch (e) {
      sendJson(res, 502, { error: 'Could not read the AI response. Please try again.' });
    }
  });
}

function serveFile(req, res) {
  var urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  var file = path.normalize(path.join(__dirname, urlPath));
  var blocked = /(^|[\\/])(\.env|server\.js|package\.json|node_modules)([\\/]|$)/.test(path.relative(__dirname, file));
  if (!file.startsWith(__dirname) || blocked) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, function (err, data) {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': (TYPES[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    res.end(data);
  });
}

http.createServer(function (req, res) {
  if (req.method === 'POST' && req.url === '/api/ai') return handleAi(req, res);
  serveFile(req, res);
}).listen(PORT, function () {
  console.log('SmartHire Prep running at http://localhost:' + PORT);
  if (!API_KEY) console.log('Note: no ANTHROPIC_API_KEY found in .env - the site opens, but AI questions/evaluation will show a setup message.');
});
