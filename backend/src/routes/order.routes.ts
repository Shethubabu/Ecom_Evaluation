import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  checkout,
  getUserOrders,
  getOrderById,
} from "../controllers/order.controller";

const router = Router();

router.use(authMiddleware);

router.post("/checkout", checkout);
router.get("/", getUserOrders);
router.get("/:orderId", getOrderById);

export default router;