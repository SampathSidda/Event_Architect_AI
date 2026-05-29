import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import eventsRouter from "./events";
import vendorsRouter from "./vendors";
import bidsRouter from "./bids";
import budgetsRouter from "./budgets";
import openaiRouter from "./openai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(eventsRouter);
router.use(vendorsRouter);
router.use(bidsRouter);
router.use(budgetsRouter);
router.use(openaiRouter);

export default router;
