import { createClient } from "redis";

class RedisClient {
  private static instance: ReturnType<typeof createClient>;

  static getClient() {
    if (!this.instance) {
      this.instance = createClient({ url: "redis://localhost:6379" });
      this.instance.on("error", (err) => console.error("Redis error:", err));
      this.instance.connect();
    }
    return this.instance;
  }
}

export default RedisClient.getClient();
