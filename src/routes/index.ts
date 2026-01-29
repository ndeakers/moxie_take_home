import express from "express";
import medspasRoutes from "./medspas";
import appointmentsRoutes from "./appointments";
import servicesRoutes from "./services";

const router = express.Router();

router.use("/medspas", medspasRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/services", servicesRoutes);

export default router;
