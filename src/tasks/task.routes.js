import { Router } from 'express';
import { check } from 'express-validator';
import { 
    getTasks, 
    createTask, 
    getTaskById, 
    updateTask, 
    deleteTask, 
    updateTaskStatus 
} from './task.controller.js';
import { checkValidators } from '../middlewares/check-validators.js';

const router = Router();

router.get('/', getTasks);
router.get('/:id', [check('id', 'ID inválido').isMongoId(), checkValidators], getTaskById);

router.post('/', [
    check('name', 'El nombre es requerido').not().isEmpty(),
    check('priority', 'Prioridad inválida').isIn(['ALTA', 'MEDIA', 'BAJA']),
    check('date', 'Fecha inválida').isISO8601(),
    checkValidators
], createTask);

router.put('/:id', [
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], updateTask);

router.delete('/:id', [
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], deleteTask);

router.put('/toggle/:id', [check('id', 'ID inválido').isMongoId(), checkValidators], updateTaskStatus);

export default router;