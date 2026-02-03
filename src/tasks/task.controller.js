import Task from './task.model.js';

export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find().sort({ isCompleted: 1, date: 1 });
        res.status(200).json({ success: true, tasks });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const createTask = async (req, res) => {
    try {
        const task = new Task(req.body);
        await task.save();
        res.status(201).json({ success: true, msg: 'Tarea creada', task });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findById(id);
        if(!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
        res.status(200).json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findByIdAndUpdate(id, req.body, { new: true });
        if(!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
        res.status(200).json({ success: true, msg: 'Tarea actualizada', task });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findByIdAndDelete(id);
        if(!task) return res.status(404).json({ msg: 'Tarea no encontrada' });
        res.status(200).json({ success: true, msg: 'Tarea eliminada' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await Task.findById(id);
        
        if(!task) return res.status(404).json({ msg: 'Tarea no encontrada' });

        task.isCompleted = !task.isCompleted;
        await task.save();

        res.status(200).json({ success: true, msg: 'Estado actualizado', task });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};