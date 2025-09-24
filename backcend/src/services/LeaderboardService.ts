import client from "../redis/RedisClient";
import { getLeaderboardKey } from "../utils/DateUtils";

const MAX_SCORE_PER_SUBMISSION = 10000;

class LeaderboardService {
  async addScore(
    gameId: string,
    username: string,
    score: number,
    type: "global" | "daily" | "weekly" | "monthly" = "global",
  ): Promise<void> {
    if (score > MAX_SCORE_PER_SUBMISSION) {
      throw new Error(
        `Cheating detected: max score per submission is ${MAX_SCORE_PER_SUBMISSION}`,
      );
    }

    const key = getLeaderboardKey(type, gameId);
    await client.zIncrBy(key, score, username);

    if (type === "daily") await client.expire(key, 60 * 60 * 24 * 7);
    if (type === "weekly") await client.expire(key, 60 * 60 * 24 * 30);
    if (type === "monthly") await client.expire(key, 60 * 60 * 24 * 365);
  }

  async getRank(
    username: string,
    gameId: string,
    type: "global" | "daily" | "weekly" | "monthly",
  ) {
    const key = getLeaderboardKey(type, gameId);
    const rank = await client.zRevRank(key, username);
    if (rank === null) return null;

    // --- Tie Handling ---
    const userScore = await client.zScore(key, username);
    if (userScore === null) return rank + 1;

    const countHigher = await client.zCount(key, `(${userScore}`, "+inf");
    return countHigher + 1;
  }

  async getLeaderboard(
    gameId: string,
    page: number,
    pageSize: number,
    type: "global" | "daily" | "weekly" | "monthly",
  ) {
    const key = getLeaderboardKey(type, gameId);
    const start = (page - 1) * pageSize;
    const stop = start + pageSize - 1;
    const results = await client.zRangeWithScores(key, start, stop, {
      REV: true,
    });

    return Promise.all(
      results.map(async (r, i) => {
        const countHigher = await client.zCount(key, `(${r.score}`, "+inf");
        return {
          username: r.value,
          score: r.score,
          rank: countHigher + 1,
        };
      }),
    );
  }

  async getAroundMe(
    username: string,
    gameId: string,
    window: number,
    type: "global" | "daily" | "weekly" | "monthly",
  ) {
    const key = getLeaderboardKey(type, gameId);
    const rank = await client.zRevRank(key, username);
    if (rank === null) return null;

    const start = Math.max(rank - window, 0);
    const stop = rank + window;
    const results = await client.zRangeWithScores(key, start, stop, {
      REV: true,
    });

    return Promise.all(
      results.map(async (r, i) => {
        const countHigher = await client.zCount(key, `(${r.score}`, "+inf");
        return {
          username: r.value,
          score: r.score,
          rank: countHigher + 1,
        };
      }),
    );
  }
}

export default new LeaderboardService();
