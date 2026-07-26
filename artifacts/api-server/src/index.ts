import app from "./app";
import { logger } from "./lib/logger";

const DEFAULT_PORT = 8080;

const rawPort = process.env["PORT"];
const port = rawPort ? Number(rawPort) : DEFAULT_PORT;

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

if (!process.env["ANTHROPIC_API_KEY"]) {
  logger.warn(
    "ANTHROPIC_API_KEY is not set — the server will start, but /api/chat will " +
      "return 503 until you add it to artifacts/api-server/.env",
  );
}

const server = app.listen(port, () => {
  logger.info({ port }, "Server listening");
});

server.on("error", (err) => {
  logger.error({ err }, "Error listening on port");
  process.exit(1);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    logger.info({ signal }, "Shutting down");
    server.close(() => process.exit(0));
  });
}
