import express, { type ErrorRequestHandler, type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// Only trust X-Forwarded-For when we're actually behind a proxy, otherwise the
// per-IP rate limit is trivially spoofable. Set TRUST_PROXY=1 when deploying
// behind nginx / a load balancer.
const trustProxy = process.env["TRUST_PROXY"];
app.set("trust proxy", trustProxy ? Number(trustProxy) || trustProxy : false);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// The frontend parses error responses as JSON. Without this, a malformed
// request body falls through to Express's default handler and comes back as an
// HTML stack-trace page.
const jsonErrorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const status = typeof err?.status === "number" ? err.status : 500;
  logger.error({ err }, "Unhandled request error");
  res.status(status).json({
    error:
      status === 400
        ? "That request didn't look right. Try again."
        : "Something went wrong on the server.",
  });
};

app.use(jsonErrorHandler);

export default app;
