import { Request, Response } from "express";
import LeaderboardService from "../services/LeaderboardService";

class LeaderboardController {
  async addScore(req: Request, res: Response) {
    const { gameId, username, score, type = "global" } = req.body;
    if (!gameId || !username || typeof score !== "number") {
      return res.status(400).json({ error: "Invalid payload" });
    }

    try {
      await LeaderboardService.addScore(gameId, username, score, type);
      const rank = await LeaderboardService.getRank(username, gameId, type);
      res.json({ gameId, username, score, rank, type });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async getLeaderboard(req: Request, res: Response) {
    const {
      gameId,
      page = 1,
      pageSize = 10,
      type = "global",
    } = req.query as any;
    if (!gameId) return res.status(400).json({ error: "Missing gameId" });

    const leaderboard = await LeaderboardService.getLeaderboard(
      gameId,
      Number(page),
      Number(pageSize),
      type,
    );
    res.json(leaderboard);
  }

  async getAroundMe(req: Request, res: Response) {
    const { username } = req.params;
    const { gameId, window = 2, type = "global" } = req.query as any;
    if (!gameId) return res.status(400).json({ error: "Missing gameId" });

    const data = await LeaderboardService.getAroundMe(
      username,
      gameId,
      Number(window),
      type,
    );
    if (!data) return res.status(404).json({ error: "User not found" });
    res.json(data);
  }
}

export default new LeaderboardController();
