# Nova Calculator — Verification Report

## Automated JavaScript tests
Command: `npm test`

Result: **6 test groups passed, 0 failed**.

Coverage includes arithmetic, operator precedence, parentheses, decimals, unary signs, percentages, invalid expressions, division by zero, result formatting, scientific notation, and display-operator tokenization.

## Browser interaction checks
Executed with Chromium against the local HTML, CSS, and JavaScript files.

Result: **21 checks passed, 0 failed**.

Checks covered initial rendering, click-based arithmetic, operator precedence and live preview, history creation/reuse/clearing, division-by-zero feedback, Escape and Backspace, theme toggling, keyboard calculations, decimal formatting, percentages, small-result formatting, parentheses, sign toggle, mobile layouts at 390 px and 320 px, mobile button interaction, console errors, uncaught page errors, and failed requests.

## Repository CI
GitHub Actions `Calculator tests` completed successfully for the latest test commit. The workflow checked out the repository, installed Node.js 20, and ran `npm test` successfully.

## Deployment status
The repository is prepared for Vercel as a static site. A live Vercel deployment and production URL have not yet been created or tested. No Supabase project or environment variables are required.
