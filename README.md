# Remote Browser Backend

Chromium (Playwright) dans Xvfb, streamé via x11vnc + websockify + noVNC, contrôlé par une API Express. Un seul conteneur.

## Endpoints

- `GET  /health`
- `POST /navigate` — body : `{ "url": "https://...", "proxy": { "server": "http://ip:port", "username": "...", "password": "..." } }`
- `POST /reset`
- noVNC WebSocket : `ws(s)://HOST:6080/websockify`

## Local

```bash
docker build -t remote-browser .
docker run --rm -p 8080:8080 -p 6080:6080 --shm-size=1g remote-browser
```

Dans l'app Lovable → Paramètres :
- URL noVNC : `ws://localhost:6080/websockify`
- Mot de passe : vide

## Déploiement GitHub → Cloud

1. Crée un repo GitHub avec ces 4 fichiers (`Dockerfile`, `start.sh`, `package.json`, `server.js`).
2. Connecte-le à un host qui build les Dockerfiles automatiquement :
   - **Railway** — New Project → Deploy from GitHub repo.
   - **Render** — New → Web Service → ton repo.
   - **Fly.io** — `fly launch` dans le repo cloné.
3. Expose les ports `8080` (API) et `6080` (noVNC WS). HTTPS/WSS automatique.
4. Dans l'app Lovable, mets `wss://<ton-host>/websockify`.

## Notes

- User-Agent : Windows 10 Chrome.
- Pour un mot de passe VNC : remplace `-nopw` par `-passwd TONPASS` dans `start.sh`.
- 1 navigateur par conteneur → scale horizontalement pour isoler les sessions.