import fs from 'fs/promises';

const databasePath = new URL('../db.json', import.meta.url);

export class Database {
    #database = {}

    constructor() {
        fs.readFile(databasePath, 'utf8').then(data => {
            this.#database = JSON.parse(data);
        })
        .catch(() => {
            this.persist();
        })
    }

    persist() {
        fs.writeFile(databasePath, JSON.stringify(this.#database, null, 2))
    }

    insert(table, data) {
        if (Array.isArray(this.#database[table])) {
            this.#database[table].push(data) 
        }else {
            this.#database[table] = [data]
        }
        this.persist();
        return data;
    }

    select(table, search) {
        let data = this.#database[table] ?? []

        if (search) {
            data = data.filter(row => {
                return Object.entries(search).some(([key, value]) => {
                    return String(row[key] ?? '').toLowerCase().includes(value.toLowerCase());
                })
            })
        }
        return data;

    }

    update(table, id, data) {
        const rows = this.#database[table] ?? [];
        const rowIndex = rows.findIndex(row => row.id === id);

        if (rowIndex === -1) {
            return false;
        }

        rows[rowIndex] = { ...rows[rowIndex], ...data };
        this.persist();
        return true;
    }

    delete(table, id) {
        const rows = this.#database[table] ?? [];
        const rowIndex = rows.findIndex(row => row.id === id);

        if (rowIndex === -1) {
            return false;
        }

        rows.splice(rowIndex, 1);
        this.persist();
        return true;
    }
}