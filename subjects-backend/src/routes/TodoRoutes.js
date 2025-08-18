import express from 'express';
import {
  createTodo,
  getAllTodos,
  getTodoById,
  updateTodo,
  deleteTodo,
  toggleTodoCompletion,
  toggleTodoImportance,
} from '../controllers/todoController.js';

const router = express.Router();

// GET /api/todos - Get all todos
router.get('/', getAllTodos);

// POST /api/todos - Create a new todo
router.post('/', createTodo);

// GET /api/todos/:id - Get a single todo
router.get('/:id', getTodoById);

// PUT /api/todos/:id - Update a todo
router.put('/:id', updateTodo);

// DELETE /api/todos/:id - Delete a todo
router.delete('/:id', deleteTodo);

// PATCH /api/todos/:id/toggle-completion - Toggle completion status
router.patch('/:id/toggle-completion', toggleTodoCompletion);

// PATCH /api/todos/:id/toggle-importance - Toggle importance status
router.patch('/:id/toggle-importance', toggleTodoImportance);

export default router;
