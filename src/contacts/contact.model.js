import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'El apellido es obligatorio'],
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'El teléfono es obligatorio'],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        trim: true
    },
    photo: {
        type: String,
        default: null
    },
    isFavorite: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    versionKey: false
});

export default mongoose.model('Contact', contactSchema);