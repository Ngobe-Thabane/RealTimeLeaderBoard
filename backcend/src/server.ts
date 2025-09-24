import express from "express";
import { WebSocketServer } from "ws";
import LeaderboardRoutes from "./routes/LeaderboardRoutes";
import swaggerUi from "swagger-ui-express";
import swaggerDoc from "./docs/swagger.json";

const app = express();

app.use(express.json());
app.use("/api", LeaderboardRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDoc));

const PORT = 3000;
const server = app.listen(PORT, () =>
  console.log(`Leaderboard API running on http://localhost:${PORT}`),
);

const wss = new WebSocketServer({ server });

function broadcast(message: any) {
  const data = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

app.post("/api/score", async (req, res, next) => {
  const oldSend = res.json.bind(res);
  res.json = (body: any) => {
    broadcast({ event: "score_update", ...body });
    return oldSend(body);
  };
  next();
});
