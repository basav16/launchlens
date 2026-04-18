# LaunchLens

**See your startup idea clearly before you leap.**

An AI-powered startup idea analysis tool built for the Columbia Business School Technology Strategy class. Enter any startup idea and get a comprehensive strategic analysis: market sizing, competitive landscape, disruption classification, IP assessment, capital requirements, risk analysis, and actionable recommendations.

---

## Local Development

**Requirements:** Node.js 18+

### 1. Install dependencies

```bash
npm install
```

### 2. Set your API key

Copy `.env.example` to `.env` and add your Anthropic API key:

```bash
cp .env.example .env
```

Edit `.env`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Run the development server

```bash
npm run dev
```

This starts two processes concurrently:
- **Vite** on `http://localhost:5173` — the React frontend
- **Express dev server** on `http://localhost:3000` — the API proxy

Open `http://localhost:5173` in your browser.

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/launchlens.git
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) and click **Add New Project**
2. Import your GitHub repository
3. Vercel will auto-detect the Vite framework settings

### 3. Add your API key

In the Vercel project dashboard:

1. Go to **Settings → Environment Variables**
2. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key (`sk-ant-...`)
   - **Environments:** Production, Preview, Development

### 4. Deploy

Click **Deploy**. Your app will be live at `https://launchlens-xxx.vercel.app`.

---

## Project Structure

```
launchlens/
├── api/
│   └── analyze.js          Vercel serverless function (API proxy)
├── src/
│   ├── main.jsx             React entry point
│   ├── App.jsx              Full application (single-file architecture)
│   └── index.css            CSS variables, grain texture, global styles
├── index.html               HTML shell
├── package.json
├── vite.config.js           Vite config with dev proxy
├── vercel.json              Vercel routing rules
├── server.dev.js            Local Express server mirroring the serverless function
├── .env.example
└── .gitignore
```

---

## Tech Stack

- **React 18** + **Vite 5** — frontend
- **Anthropic Claude** (`claude-sonnet-4-6`) — analysis engine
- **Vercel** — serverless deployment
- **Google Fonts** — Instrument Serif, JetBrains Mono

---

## Design

Editorial / Swiss Modernist aesthetic. Warm off-white background (#fafaf8), Instrument Serif headlines, JetBrains Mono for data, vermillion-red accent (#e8440a). Bloomberg-style metrics panel. No emojis, no rounded corners, no gradients.
