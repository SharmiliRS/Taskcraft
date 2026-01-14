import Task from "../models/Task.js";
import { isValidStateTransition } from "./taskStateMachine.js";


export const createTask = async (data) => {
  return await Task.create({
    title: data.title,
    description: data.description || "",
  });
};

export const getAllTasks = async (filter = {}) => {
  return await Task.find(filter).sort({ createdAt: -1 });
};

export const updateTaskState = async (taskId, nextState) => {
  const task = await Task.findById(taskId);
  if (!task) throw new Error("Task not found");

  if (!isValidStateTransition(task.state, nextState)) {
    throw new Error(`Invalid state transition from ${task.state} to ${nextState}`);
  }

  task.state = nextState;
  return await task.save();
};

export const deleteTask = async (taskId) => {
  const task = await Task.findById(taskId);
  if (!task) throw new Error("Task not found");

  await task.deleteOne();
};
