import express from "express";
import {
  signup,
  login,
  updateUser,
  deleteUser,
  getUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.patch("/", authenticate, updateUser);
router.delete("/", authenticate, deleteUser);
router.get("/", authenticate, getUser);

export default router;
