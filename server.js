import express from "express";

const app = express();
const port = process.env.PORT || 3000;

function getProxyString() {
  return process.env.PROXY_STRING || "host:port:login:password|https://example.com/rotate";
}

function safeConfig() {
  return {
    status: "ok",
    proxy_format: "host:port:login:password|rotation_link",
    proxy: getProxyString(),
    updated_at: new Date().toISOString(),
  };
}

app.get("/", (_req, res) => {
  res.type("text/plain").send("Proxy config server is running. Use /api/proxy-config or /api/proxy.txt");
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/proxy-config", (_req, res) => {
  res.json(safeConfig());
});

app.get("/api/proxy.txt", (_req, res) => {
  res.type("text/plain").send(getProxyString());
});

app.get("/api/rotate", async (_req, res) => {
  const rotationLink = getProxyString().split("|")[1];
  if (!rotationLink || !/^https?:\/\//i.test(rotationLink)) {
    return res.status(400).json({ status: "error", message: "rotation_link is missing or invalid" });
  }
  try {
    const response = await fetch(rotationLink, { method: "GET" });
    const text = await response.text();
    res.json({ status: "ok", http_status: response.status, response: text.slice(0, 1000) });
  } catch (error) {
    res.status(500).json({ status: "error", message: String(error?.message || error) });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Proxy config server listening on port ${port}`);
});
