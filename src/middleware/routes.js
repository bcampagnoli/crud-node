import { randomUUID } from 'node:crypto';
import { buildRoutePath } from '../utils/build-route-path.js';
import { Database } from './database.js';
const database = new Database();
export const routes = [
    {
        method: 'POST',
        path: buildRoutePath('/tasks'),
        handler: (req, res) => {
            const { title, description } = req.body ?? {};

            if (!title || !description) {
                return res
                    .writeHead(400)
                    .end(JSON.stringify({ error: 'Título e descrição são obrigatórios.' }));
            }

            const task = {
                id: randomUUID(),
                title,
                description,
                completed_at: null,
                created_at: new Date(),
                updated_at: new Date()
            };

            database.insert('tasks', task);

            return res
            .writeHead(201)
            .end();

        }
    },
    {
        method: 'GET',
        path: buildRoutePath('/tasks'),
        handler: (req, res) => {
            const { search } = req.query;
            const tasks = database.select('tasks', search ? {
                title: search,
                description: search,
            } : null);
            return res.end(JSON.stringify(tasks));
        }
    },
    {
        method: 'PUT',
        path: buildRoutePath('/tasks/:id'),
        handler: (req, res) => {
            
            const { id } = req.params;
            const { title, description } = req.body ?? {};

            if (!title && !description) {
                return res
                    .writeHead(400)
                    .end(JSON.stringify({ error: 'Informe pelo menos o título ou a descrição.' }));
            }

            const updated = database.update('tasks', id, {
                ...(title && { title }),
                ...(description && { description }),
                updated_at: new Date(),
            });

            if (!updated) {
                return res
                    .writeHead(404)
                    .end(JSON.stringify({ error: 'Tarefa não encontrada.' }));
            }

            return res.writeHead(200).end();
        }

    },
    {
        method: 'DELETE',
        path: buildRoutePath('/tasks/:id'),
        handler: (req, res) => {
            const { id } = req.params;
            
            if (!database.delete('tasks', id)) {
                return res
                    .writeHead(404)
                    .end(JSON.stringify({ error: 'Tarefa não encontrada.' }));
            }

            return res.writeHead(204).end();
        }

    },
    {
        method: 'PATCH',
        path: buildRoutePath('/tasks/:id/complete'),
        handler: (req, res) => {
            const { id } = req.params;

            const tasks = database.select('tasks', null);
            const taskIndex = tasks.findIndex(t => t.id === id);
            
            if (taskIndex === -1) {
                return res
                    .writeHead(404)
                    .end(JSON.stringify({ error: 'Tarefa não encontrada.' }));
            }

            const task = tasks[taskIndex];
            const completedAt = task.completed_at ? null : new Date().toISOString();

            database.update('tasks', id, {
                completed_at: completedAt,
                updated_at: new Date().toISOString(),
            });

            return res.writeHead(204).end();
        }

    }
];