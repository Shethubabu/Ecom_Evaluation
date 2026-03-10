import { Router } from "express";
import { signup, login, getCurrentUser, logout } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();


router.post("/signup", signup);


router.post("/login", login);


router.get("/me", authMiddleware, getCurrentUser);
router.post("/logout", authMiddleware, logout);

export default router;