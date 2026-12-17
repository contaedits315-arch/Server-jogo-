const http = require("http");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 8080;

// servidor HTTP simples (o Render precisa disso pra saber que está vivo)
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end("Servidor do jogo online!");
});

const wss = new WebSocketServer({ server });
const players = {};
let nextId = 1;

wss.on("connection", (ws) => {
  const id = nextId++;
  ws.send(JSON.stringify({ type: "welcome", id }));

  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "state") players[id] = msg.data;
  });

  ws.on("close", () => {
    delete players[id];
    broadcast({ type: "leave", id });
  });
});

function broadcast(obj) {
  const data = JSON.stringify(obj);
  wss.clients.forEach((c) => c.readyState === 1 && c.send(data));
}

setInterval(() => broadcast({ type: "players", players }), 66);

server.listen(PORT, () => console.log("Rodando na porta " + PORT));
