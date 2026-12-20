import { Router } from 'express';
import {
  handleCreateTask,
  handleListTasks,
  handleGetTask,
  handleUpdateTask,
  handleDeleteTask,
} from '../controllers/task.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  listTasksQuerySchema,
} from '../validators/task.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listTasksQuerySchema, 'query'), handleListTasks);
router.get('/:id', validate(taskIdParamSchema, 'params'), handleGetTask);
router.post('/', validate(createTaskSchema), handleCreateTask);
router.patch(
  '/:id',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskSchema),
  handleUpdateTask
);
router.delete('/:id', validate(taskIdParamSchema, 'params'), handleDeleteTask);

export default router;
