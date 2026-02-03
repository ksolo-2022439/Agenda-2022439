import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { dbConnection } from './db.js';
import contactRoutes from '../contacts/contact.routes.js';
import taskRoutes from '../tasks/task.routes.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const middlewares = (app) => {
    app.use(express.static(path.join(__dirname, '../../public'))); 
    app.use(express.urlencoded({ extended: false }));
    app.use(express.json());
    app.use(cors());
    app.use(morgan('dev'));
}

const routes = (app) => {
    app.use('/agenda/v1/contacts', contactRoutes);
    app.use('/agenda/v1/tasks', taskRoutes);
}

export const initServer = async () => {
    const app = express();
    const PORT = process.env.PORT || 3001;

    try {
        await dbConnection();
        middlewares(app);
        routes(app);

        app.listen(PORT, () => {
            console.log(`Servidor de Agenda corriendo en puerto ${PORT}`);
        });
    } catch (error) {
        console.error('Error al iniciar servidor:', error);
    }
}