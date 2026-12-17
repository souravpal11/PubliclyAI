# Publicly — Gemini-personalized news

This project keeps the existing React + NewsData.io news app and adds a small Node.js API server that calls Google Gemini to rank stories against each reader's interests.

## Features

- Choose interests such as technology, AI, business, science, sports, finance, education, and more.
- Add custom topics/keywords and choose a reading style.
- Save the profile in browser `localStorage`.
- Gemini ranks the fetched news articles and provides a short "Why this matters to you" explanation on each recommended card.
- If Gemini is unavailable, the app keeps showing the latest news instead of blocking the feed.
- The Gemini key is used only by `server.js`; it is not sent to the React browser bundle.

## Requirements

- Node.js 18 or newer (the server uses the built-in `fetch` API).
- A NewsData.io API key.
- A Google Gemini API key from https://aistudio.google.com/app/apikey.

## Setup (Windows PowerShell)

1. Extract the ZIP and open the `newsapp` folder in VS Code.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Open `.env` and add your keys:

   ```env
   GEMINI_API_KEY=your_real_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   REACT_APP_PUBLICLY_API_KEY=your_real_newsdata_api_key
   ```

   Do not commit or share `.env`. The `.gitignore` already excludes it.

5. Open **two terminals** in the project folder.

   Terminal 1 — Gemini backend:

   ```powershell
   npm run server
   ```

   Terminal 2 — React app:

   ```powershell
   npm start
   ```

6. Open http://localhost:3000, select **Personalize my feed**, choose your interests, and save.

## How it works

1. NewsData.io supplies the articles, as in the original project.
2. The React app sends the profile and a limited set of article metadata to `/api/personalize`.
3. The Node server sends that data to Gemini using the server-side `GEMINI_API_KEY`.
4. Gemini returns an ordered list of article indexes and short relevance explanations.
5. The UI reorders the stories and displays the explanations.

The profile is stored locally in the user's browser. Article titles/descriptions and selected profile preferences are sent to Google's Gemini API when personalization is requested. Avoid entering sensitive personal information in the profile.

## Deployment

Deploy the React frontend and Node API to a host that supports both, or deploy them separately and configure a reverse proxy so `/api/*` reaches the Node server. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `REACT_APP_PUBLICLY_API_KEY` in the host's environment settings. The CRA `proxy` setting is for local development only.

**Important:** The existing NewsData.io integration uses a `REACT_APP_` variable in the browser, so its API key is visible to users in the client bundle. For a production deployment, consider moving NewsData.io requests into the backend too. The Gemini key is not exposed this way.

## Troubleshooting

- `Gemini API key is not configured`: check `.env` and restart `npm run server`.
- `429` / quota errors: check Gemini API quota and billing/availability for your key.
- No personalized label: ensure at least one interest or custom topic is saved and that the backend is running.
- News not loading: verify the NewsData.io key and its quota.
