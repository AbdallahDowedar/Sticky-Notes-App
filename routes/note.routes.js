import express from "express";
import {
  createNote,
  updateNote,
  replaceNote,
  updateAllNotesTitle,
  deleteNote,
  getPaginatedNotes,
  getNoteByContent,
  getNotesWithUser,
  getAggregatedNotes,
  deleteAllNotes,
} from "../controllers/note.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authenticate, createNote);
router.patch("/:id", authenticate, updateNote);
router.put("/replace/:id", authenticate, replaceNote);
router.patch("/all", authenticate, updateAllNotesTitle);
router.delete("/:id", authenticate, deleteNote);
router.get("/:id", authenticate, getPaginatedNotes);
router.get("/note-by-content", authenticate, getNoteByContent);
router.get("/note-with-user", authenticate, getNotesWithUser);
router.get("/aggregate", authenticate, getAggregatedNotes);
router.delete("/", authenticate, deleteAllNotes);

export default router;
