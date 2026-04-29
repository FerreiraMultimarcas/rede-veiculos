import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminSetupRouter from "./admin-setup";
import brandsRouter from "./brands";
import vehiclesRouter from "./vehicles";
import leadsRouter from "./leads";
import profilesRouter from "./profiles";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(adminSetupRouter);
router.use(brandsRouter);
router.use(vehiclesRouter);
router.use(leadsRouter);
router.use(profilesRouter);
router.use(adminRouter);

export default router;
