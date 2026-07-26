import { Router, type IRouter } from "express";
import healthRouter from "./health";
import amaniRouter from "./amani";

const router: IRouter = Router();

router.use(healthRouter);
router.use(amaniRouter);

export default router;
