# SmartHire Prep

AI mock-interview prep platform - final-year project.

## Run it in VS Code
1. Install Node.js 18+ (https://nodejs.org).
2. In VS Code: File > Open Folder > choose `smarthire-prep`.
3. Copy `.env.example` to `.env` and put your Anthropic API key in it (get one at https://console.anthropic.com).
4. Open the terminal (Ctrl+`) and run:  `node server.js`
5. Open http://localhost:3000

Do not use "Live Server" for the full site: it cannot run the AI part (`/api/ai`). Use `node server.js`.

## Project structure
- `index.html`  - page markup (all pages: home, sign in, rounds, setup, session, report, dashboard, history, profile)
- `css/style.css` - black / deep-red / gold theme
- `js/app.js`   - all app logic (router, interview engine, voice playback, AI module, local history)
- `server.js`   - tiny server: serves the site and forwards AI requests (keeps your API key private)
- `vendor/`     - PDF and DOCX readers (pdf.js, mammoth) used to read uploaded resumes; loaded only when needed
- `bank/`       - question-bank data (Backend, Frontend, Data Scientist), loaded per role + interview type; `#qbank` shows its status
- `bank_src/`, `tools/build_bank.js` - question sources and the validator/builder: `node tools/build_bank.js`

## Notes
- Resumes: PDF, DOCX and TXT are read. Old .doc files and scanned-image PDFs cannot be read.
- The server retries automatically when the AI service is briefly overloaded (503).
- Free AI key: put GEMINI_API_KEY (and, if needed, GEMINI_MODEL) in .env. Paid option: ANTHROPIC_API_KEY.
- Sign-in is name-only; history is saved in the browser (localStorage).
- Never commit `.env` (already in `.gitignore`).
