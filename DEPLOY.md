# Deploying Dakshakala on Hostinger

Hostinger → Websites → Add website → Node.js web app → Import Git repository → `dakshakala/dakshakala-website`.

| Setting | Value |
| --- | --- |
| Node.js version | 22 |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Start command | `npm run start` |
| Branch | `main` (production) |

Environment variables: see `.env.example`. Database changes are applied automatically on start-up from `src/migrations`.

After the first deploy, open `/admin` and create the first user: that account becomes the studio owner.
