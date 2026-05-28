FROM mcr.microsoft.com/playwright:v1.48.0-jammy

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
    xvfb x11vnc fluxbox novnc websockify net-tools procps curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
COPY start.sh /start.sh
RUN chmod +x /start.sh

ENV DISPLAY=:99
ENV SCREEN_W=1280
ENV SCREEN_H=720
ENV PORT=8080
ENV VNC_PORT=5900
ENV WS_PORT=6080

EXPOSE 8080 6080

CMD ["/start.sh"]