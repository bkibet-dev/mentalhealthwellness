import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  res.json({
    status: "ok",
    // Lets the frontend (and start scripts) tell "server down" apart from
    // "server up but not configured".
    amaniConfigured: Boolean(process.env["ANTHROPIC_API_KEY"]),
  });
});

export default router;
