const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// ── CORS : autorise uniquement ton domaine GitHub Pages ──────────────────────
// Remplace cette URL par la tienne une fois connue
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ["POST", "OPTIONS"],
}));

app.use(express.json({ limit: "1mb" }));

// ── Route de santé ────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "AlgoTerminal Proxy" });
});

// ── Route proxy → Anthropic ───────────────────────────────────────────────────
app.post("/api/claude", async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Clé API manquante côté serveur." });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (err) {
    res.status(502).json({ error: "Impossible de joindre l'API Anthropic.", detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Proxy démarré sur le port ${PORT}`);
});
