import express from "express";
import { register,login } from "../controllers/authController.js";
import {getUsers} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { deleteUser } from "../controllers/authController.js";
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/users", getUsers);
router.delete("/delete", protect, deleteUser);

export default router;