/**
 * Terax Web Gateway Server
 * Standalone HTTP Server for Remote Access to Terax Environment
 */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { exec } = require("node:child_process");

const CONFIG_FILE = path.join(__dirname, "config.json");

function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
    }
  } catch {}
  return {
    host: "0.0.0.0",
    port: 8080,
    username: "admin",
    password: "terax-password-2026",
    autoStart: true,
  };
}

function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(";").forEach((cookie) => {
    let [name, ...rest] = cookie.split("=");
    name = name?.trim();
    if (!name) return;
    const value = rest.join("=").trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

function checkAuth(req, config) {
  const cookies = parseCookies(req.headers.cookie);
  const token = Buffer.from(config.username + ":" + config.password).toString(
    "base64",
  );
  if (cookies.terax_session === token) return true;

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Basic ")) return false;
  const credentials = Buffer.from(authHeader.split(" ")[1], "base64").toString(
    "utf8",
  );
  const [user, pass] = credentials.split(":");
  return user === config.username && pass === config.password;
}

const HTML_PAGE = `<!DOCTYPE html>
<html lang="es" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Terax Web Gateway</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Segoe+UI:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #0d0f12;
      --card: #15181e;
      --border: #232730;
      --primary: #8b5cf6;
      --primary-hover: #7c3aed;
      --text: #f3f4f6;
      --text-muted: #9ca3af;
      --term-bg: #090a0d;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Segoe UI", -apple-system, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    header {
      background: var(--card);
      border-bottom: 1px solid var(--border);
      padding: 0.75rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .logo-area { display: flex; align-items: center; gap: 0.75rem; }
    .logo-badge {
      background: linear-gradient(135deg, #7c3aed, #4f46e5);
      color: white;
      font-weight: 700;
      font-size: 0.85rem;
      padding: 0.35rem 0.65rem;
      border-radius: 8px;
    }
    .status-badge {
      font-size: 0.75rem;
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .main-grid {
      display: grid;
      grid-template-columns: 280px 1fr;
      flex: 1;
      min-height: 0;
    }
    .sidebar {
      background: var(--card);
      border-right: 1px solid var(--border);
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      overflow-y: auto;
    }
    .metric-card {
      background: rgba(255,255,255,0.02);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.75rem;
      font-size: 0.8rem;
    }
    .metric-title { color: var(--text-muted); margin-bottom: 0.25rem; }
    .metric-val { font-weight: 600; font-family: "JetBrains Mono", monospace; }
    .terminal-container {
      display: flex;
      flex-direction: column;
      background: var(--term-bg);
      padding: 1rem;
      min-height: 0;
    }
    .terminal-output {
      flex: 1;
      background: transparent;
      font-family: "JetBrains Mono", monospace;
      font-size: 0.85rem;
      color: #38bdf8;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-all;
      line-height: 1.5;
      padding-bottom: 1rem;
    }
    .terminal-input-row {
      display: flex;
      gap: 0.5rem;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.5rem 0.75rem;
      align-items: center;
    }
    .terminal-prompt {
      color: var(--primary);
      font-weight: 700;
      font-family: "JetBrains Mono", monospace;
    }
    .terminal-input {
      flex: 1;
      background: transparent;
      border: none;
      color: white;
      font-family: "JetBrains Mono", monospace;
      font-size: 0.85rem;
      outline: none;
    }
    .btn {
      background: var(--primary);
      color: white;
      border: none;
      padding: 0.45rem 0.9rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 500;
      transition: background 0.15s;
    }
    .btn:hover { background: var(--primary-hover); }
    .btn-outline {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-muted);
    }
    .btn-outline:hover { color: white; border-color: var(--text-muted); }
  </style>
</head>
<body>
  <header>
    <div class="logo-area">
      <span class="logo-badge">TERAX WEB</span>
      <span style="font-weight:600; font-size:0.95rem;">Remote Access Gateway</span>
      <span class="status-badge">Online</span>
    </div>
    <div style="display:flex; align-items:center; gap:0.5rem;">
      <button class="btn btn-outline" onclick="clearTerm()">Limpiar</button>
      <button class="btn" onclick="fetchStatus()">Actualizar</button>
    </div>
  </header>

  <div class="main-grid">
    <div class="sidebar">
      <div class="metric-card">
        <div class="metric-title">Servidor & Host</div>
        <div class="metric-val" id="mHost">Cargando...</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Sistema Operativo</div>
        <div class="metric-val" id="mOs">Windows / Node</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Memoria RAM</div>
        <div class="metric-val" id="mRam">0 / 0 GB</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Ruta de Ejecución</div>
        <div class="metric-val" style="font-size:0.75rem;" id="mCwd">...</div>
      </div>
      <div style="margin-top:auto; font-size:0.75rem; color:var(--text-muted); text-align:center;">
        Terax AI Web Terminal &copy; 2026
      </div>
    </div>

    <div class="terminal-container">
      <div class="terminal-output" id="output">Terax Web Gateway conectado con éxito.
Escribe cualquier comando de consola y presiona Enter.
-------------------------------------------------------</div>
      <div class="terminal-input-row">
        <span class="terminal-prompt">&gt;</span>
        <input type="text" id="cmdInput" class="terminal-input" placeholder="Ej: dir, git status, cargo check..." autofocus />
        <button class="btn" onclick="runCmd()">Ejecutar</button>
      </div>
    </div>
  </div>

  <script>
    async function fetchStatus() {
      try {
        const res = await fetch("/api/status");
        if (res.ok) {
          const data = await res.json();
          document.getElementById("mHost").textContent = data.hostname;
          document.getElementById("mOs").textContent = data.platform + " (" + data.arch + ")";
          document.getElementById("mRam").textContent = data.freeMem + " / " + data.totalMem + " GB";
          document.getElementById("mCwd").textContent = data.cwd;
        }
      } catch (e) {
        console.error(e);
      }
    }

    const output = document.getElementById("output");
    const cmdInput = document.getElementById("cmdInput");

    function clearTerm() {
      output.textContent = "";
    }

    async function runCmd() {
      const command = cmdInput.value.trim();
      if (!command) return;
      cmdInput.value = "";
      output.textContent += "\\n> " + command + "\\n";
      output.scrollTop = output.scrollHeight;

      try {
        const res = await fetch("/api/exec", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command })
        });
        const data = await res.json();
        if (data.stdout) output.textContent += data.stdout;
        if (data.stderr) output.textContent += data.stderr;
        if (data.error) output.textContent += "Error: " + data.error + "\\n";
      } catch (err) {
        output.textContent += "Error de red: " + err.message + "\\n";
      }
      output.scrollTop = output.scrollHeight;
    }

    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runCmd();
    });

    fetchStatus();
  </script>
</body>
</html>`;

const LOGIN_PAGE = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Acceso Terax Web Gateway</title>
  <style>
    body {
      background: #0d0f12; color: #f3f4f6; font-family: "Segoe UI", sans-serif;
      display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;
    }
    .login-box {
      background: #15181e; border: 1px solid #232730; padding: 2rem; border-radius: 12px;
      width: 320px; display: flex; flex-direction: column; gap: 1rem; box-shadow: 0 10px 25px rgba(0,0,0,0.5);
    }
    h2 { font-size: 1.15rem; text-align: center; }
    input {
      background: #090a0d; border: 1px solid #232730; color: white; padding: 0.6rem;
      border-radius: 6px; font-size: 0.9rem; outline: none;
    }
    button {
      background: #8b5cf6; color: white; border: none; padding: 0.65rem; border-radius: 6px;
      font-weight: 600; cursor: pointer;
    }
  </style>
</head>
<body>
  <form class="login-box" method="POST" action="/api/login">
    <h2>Terax Web Gateway</h2>
    <input type="text" name="username" placeholder="Usuario" required autofocus />
    <input type="password" name="password" placeholder="Contraseña" required />
    <button type="submit">Iniciar Sesión</button>
  </form>
</body>
</html>`;

function startServer() {
  const config = loadConfig();
  const server = http.createServer((req, res) => {
    // 1. Login Endpoint
    if (req.method === "POST" && req.url === "/api/login") {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        const params = new URLSearchParams(body);
        const u = params.get("username");
        const p = params.get("password");
        if (u === config.username && p === config.password) {
          const token = Buffer.from(u + ":" + p).toString("base64");
          res.writeHead(302, {
            "Set-Cookie": `terax_session=${token}; Path=/; HttpOnly; SameSite=Lax`,
            Location: "/",
          });
          res.end();
        } else {
          res.writeHead(401, { "Content-Type": "text/html; charset=utf-8" });
          res.end("Credenciales inválidas. <a href='/'>Volver</a>");
        }
      });
      return;
    }

    // 2. Auth Gate
    if (!checkAuth(req, config)) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(LOGIN_PAGE);
      return;
    }

    // 3. Status API
    if (req.method === "GET" && req.url === "/api/status") {
      const freeMem = (os.freemem() / 1024 ** 3).toFixed(2);
      const totalMem = (os.totalmem() / 1024 ** 3).toFixed(2);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          hostname: os.hostname(),
          platform: os.platform(),
          arch: os.arch(),
          freeMem,
          totalMem,
          cwd: process.cwd(),
        }),
      );
      return;
    }

    // 4. Exec API
    if (req.method === "POST" && req.url === "/api/exec") {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        try {
          const { command } = JSON.parse(body || "{}");
          if (!command) {
            res.writeHead(400, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ error: "Comando vacío" }));
          }
          exec(
            command,
            { cwd: process.cwd(), timeout: 30000 },
            (error, stdout, stderr) => {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  stdout: stdout || "",
                  stderr: stderr || "",
                  error: error ? error.message : null,
                }),
              );
            },
          );
        } catch (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    // 5. Serve Web UI
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(HTML_PAGE);
  });

  server.listen(config.port, config.host, () => {
    console.log(
      `[Terax Web Gateway] Servidor iniciado en http://${config.host}:${config.port}`,
    );
  });

  process.on("SIGTERM", () => server.close());
  process.on("SIGINT", () => server.close());
}

startServer();
