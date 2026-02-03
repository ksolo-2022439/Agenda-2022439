import Contact from './contact.model.js';
import { cloudinary } from '../middlewares/file-uploader.js';

export const getContacts = async (req, res) => {
    try {
        const { limit = 20, from = 0, isFavorite } = req.query;
        const query = { isActive: true };

        if (isFavorite) {
            query.isFavorite = isFavorite === 'true';
        }

        const [total, contacts] = await Promise.all([
            Contact.countDocuments(query),
            Contact.find(query)
                .skip(Number(from))
                .limit(Number(limit))
        ]);

        res.status(200).json({
            success: true,
            total,
            contacts
        });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al obtener contactos', error });
    }
};

export const createContact = async (req, res) => {
    try {
        const data = req.body;
        
        if (req.file) {
            const extension = req.file.path.split('.').pop();
            const filename = req.file.filename;
            data.photo = req.file.path;
        }

        const contact = new Contact(data);
        await contact.save();

        res.status(201).json({
            success: true,
            msg: 'Contacto guardado',
            contact
        });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al guardar contacto', error });
    }
};

export const getContactById = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await Contact.findById(id);
        if (!contact) return res.status(404).json({ msg: 'Contacto no encontrado' });
        res.status(200).json({ success: true, contact });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al obtener contacto', error });
    }
};

export const updateContact = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;

        if (req.file) {
            data.photo = req.file.path;
        }

        const contact = await Contact.findByIdAndUpdate(id, data, { new: true });
        
        if (!contact) return res.status(404).json({ msg: 'Contacto no encontrado' });

        res.status(200).json({ success: true, msg: 'Contacto actualizado', contact });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al actualizar', error });
    }
};

export const deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await Contact.findByIdAndUpdate(id, { isActive: false }, { new: true });

        if (!contact) return res.status(404).json({ msg: 'Contacto no encontrado' });

        res.status(200).json({ success: true, msg: 'Contacto eliminado' });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al eliminar', error });
    }
};

export const toggleFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await Contact.findById(id);

        if (!contact) return res.status(404).json({ msg: 'Contacto no encontrado' });

        contact.isFavorite = !contact.isFavorite;
        await contact.save();

        res.status(200).json({
            success: true,
            msg: 'Estado de favorito actualizado',
            contact
        });
    } catch (error) {
        res.status(500).json({ success: false, msg: 'Error al actualizar', error });
    }
};