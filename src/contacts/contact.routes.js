import { Router } from 'express';
import { check } from 'express-validator';
import { 
    getContacts, 
    createContact, 
    getContactById, 
    updateContact, 
    deleteContact, 
    toggleFavorite 
} from './contact.controller.js';
import { uploadContactImage } from '../middlewares/file-uploader.js';
import { checkValidators } from '../middlewares/check-validators.js';

const router = Router();

router.get('/', getContacts);

router.get('/:id', [
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], getContactById);

router.post('/', [
    uploadContactImage.single('image'),
    check('firstName', 'El nombre es obligatorio').not().isEmpty(),
    check('phone', 'El teléfono es obligatorio').not().isEmpty(),
    checkValidators
], createContact);

router.put('/:id', [
    uploadContactImage.single('image'),
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], updateContact);

router.delete('/:id', [
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], deleteContact);

router.put('/favorite/:id', [
    check('id', 'ID inválido').isMongoId(),
    checkValidators
], toggleFavorite);

export default router;