import dayjs from "dayjs";

export function getLeaderboardKey(
  type: "global" | "daily" | "weekly" | "monthly",
  gameId: string,
): string {
  const now = dayjs();
  switch (type) {
    case "daily":
      return `leaderboard:daily:${gameId}:${now.format("YYYY-MM-DD")}`;
    case "weekly":
      return `leaderboard:weekly:${gameId}:${now.format("YYYY-[W]WW")}`;
    case "monthly":
      return `leaderboard:monthly:${gameId}:${now.format("YYYY-MM")}`;
    default:
      return `leaderboard:global:${gameId}`;
  }
}
