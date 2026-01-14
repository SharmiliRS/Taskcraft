// routes/taskrouts.js
import express from "express";
import {
  createTask,
  getTasks,
  updateTask, // Add this import
  updateState,
  deleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.post("/", createTask);
router.get("/", getTasks);
router.patch("/:id", updateTask); // Add this route for general updates
router.patch("/:id/state", updateState);
router.delete("/:id", deleteTask);

export default router;