import { Router } from "express";
import LeaderboardController from "../controllers/LeaderboardController";

const router = Router();

router.post("/score", (req, res) => LeaderboardController.addScore(req, res));
router.get("/leaderboard", (req, res) =>
  LeaderboardController.getLeaderboard(req, res),
);
router.get("/around/:username", (req, res) =>
  LeaderboardController.getAroundMe(req, res),
);

export default router;
