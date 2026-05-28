const express = require("express");
const cors = require("cors");
const { chromium } = require("playwright");

const PORT = process.env.PORT || 8080;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36";

const app = express();
app.use(cors());
app.use(express.json());

let browser, context, page;

async function ensureBrowser(proxy) {
  if (browser) return;
  const opts = {
    headless: false,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--start-maximized",
      `--window-size=${process.env.SCREEN_W || 1280},${process.env.SCREEN_H || 720}`,
    ],
  };
  if (proxy) opts.proxy = proxy;
  browser = await chromium.launch(opts);
  context = await browser.newContext({
    userAgent: UA,
    viewport: {
      width: +(process.env.SCREEN_W || 1280),
      height: +(process.env.SCREEN_H || 720),
    },
    locale: "fr-FR",
  });
  page = await context.newPage();
  await page.goto("about:blank");
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/navigate", async (req, res) => {
  try {
    const { url, proxy } = req.body || {};
    if (!url) return res.status(400).json({ error: "url required" });
    await ensureBrowser(proxy);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    res.json({ ok: true, url: page.url() });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
});

app.post("/reset", async (_req, res) => {
  try {
    if (browser) await browser.close();
    browser = context = page = null;
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
});

app.listen(PORT, () => console.log(`API ready on :${PORT}`));
ensureBrowser().catch((e) => console.error("browser boot:", e));