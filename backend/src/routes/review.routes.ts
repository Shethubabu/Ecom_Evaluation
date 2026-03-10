import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { addOrUpdateReview, deleteReview, getReviews } from "../controllers/review.controller";

const router = Router();


router.post("/", authMiddleware, addOrUpdateReview);


router.delete("/:productId", authMiddleware, deleteReview);


router.get("/:productId", getReviews);

export default router;