# Nova Calculator

A responsive calculator built with plain HTML, CSS, and JavaScript. It runs fully in the browser and needs no backend, API key, Supabase project, or build step.

## Features

- Addition, subtraction, multiplication, division, decimals, sign toggle, and percentage.
- Correct operator precedence and a reusable parser that supports parentheses.
- Live preview, keyboard controls, and backspace editing.
- Recent calculation history saved locally in the browser.
- Dark/light themes and responsive layout.
- No eval() or dynamically executed expressions.

## Run locally

Open index.html in a browser, or serve this folder with a static web server.

Run tests with Node.js 18+: npm test

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Select Other as the framework preset.
3. Leave Build Command empty; the site is static HTML/CSS/JS.
4. Set Output Directory to . (or leave it at the project root) and deploy.

No environment variables or Supabase setup are required.

## Backend and verification

This is a static, browser-only calculator. No Supabase project, database, secrets, or environment variables are needed. User history and theme preference are stored in browser local storage and do not sync between devices.

See [TEST-REPORT.md](TEST-REPORT.md) for automated, browser, and GitHub Actions verification results.
