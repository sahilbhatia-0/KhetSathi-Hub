import { Router, type IRouter } from "express";
import healthRouter from "./health";
import farmingRouter from "./farming";
import farmRouter from "./farm";
import contactRouter from "./contact";
import termsRouter from "./terms";

const router: IRouter = Router();

router.use(healthRouter);
router.use(farmingRouter);
router.use(farmRouter);
router.use(contactRouter);
router.use(termsRouter);

export default router;
