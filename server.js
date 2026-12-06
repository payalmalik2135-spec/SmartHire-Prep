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
// Pick ONE AI provider by which key you put in .env:
//   ANTHROPIC_API_KEY=...   (paid)      or      GEMINI_API_KEY=...   (free tier from aistudio.google.com)
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GEMINI_URL = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent';
const SYSTEM_PROMPT = 'You are an interview assistant. Reply with ONLY one valid JSON object and nothing else.';

// Ask the chosen provider and return the reply as plain text.
// Busy/overloaded replies (429, 500, 502, 503, 504) are usually temporary, so try again a few times.
async function askModel(prompt) {
  var lastErr = null;
  for (var attempt = 0; attempt < 4; attempt++) {
    try { return await askModelOnce(prompt); }
    catch (e) {
      lastErr = e;
      var retryable = e && [429, 500, 502, 503, 504].indexOf(e.status) !== -1;
      if (!retryable || attempt === 3) break;
      await new Promise(function (r) { setTimeout(r, 1500 * Math.pow(2, attempt)); });   // wait 1.5s, 3s, 6s
    }
  }
  throw lastErr;
}

async function askModelOnce(prompt) {
  if (API_KEY) {
    var r = await fetch(API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, system: SYSTEM_PROMPT, messages: [{ role: 'user', content: prompt }] })
    });
    var data = await r.json();
    if (!r.ok) throw { status: r.status };
    return (data.content || []).map(function (c) { return c.text || ''; }).join('');
  }
  var g = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 2000 }
    })
  });
  var gd = await g.json();
  if (!g.ok) throw { status: g.status };
  var parts = (gd.candidates && gd.candidates[0] && gd.candidates[0].content && gd.candidates[0].content.parts) || [];
  return parts.map(function (x) { return x.text || ''; }).join('');
}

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
  if (!API_KEY && !GEMINI_KEY) return sendJson(res, 503, { error: 'AI is not configured. Add GEMINI_API_KEY (free) or ANTHROPIC_API_KEY to your .env file, save it, and restart the server.' });
  var body = '';
  req.on('data', function (c) { body += c; if (body.length > 200000) req.destroy(); });
  req.on('end', async function () {
    try {
      var prompt = JSON.parse(body).prompt;
      if (!prompt) return sendJson(res, 400, { error: 'Missing prompt.' });
      var text = await askModel(prompt);
      sendJson(res, 200, parseJsonReply(text));
    } catch (e) {
      if (e && e.status === 503) return sendJson(res, 503, { error: 'The AI service is overloaded right now. Please try again in a minute.' });
      if (e && e.status === 429) return sendJson(res, 429, { error: 'The AI service is busy. Please wait a moment and try again.' });
      if (e && e.status) return sendJson(res, 502, { error: 'The AI service returned an error (' + e.status + '). Check your key and GEMINI_MODEL in .env.' });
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
  console.log('AI provider: ' + (API_KEY ? 'Anthropic' : GEMINI_KEY ? 'Google Gemini' : 'none (add a key to .env for AI questions and scoring)'));
});
