<div align="center">

# 📝 CRUD Node

**A task API built in plain Node.js.**<br>
Routing, body parsing, query strings and storage written by hand, with no framework and no dependencies.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![License](https://img.shields.io/badge/license-ISC-green)

</div>

---

## 📖 Table of contents

- [About](#-about)
- [Features](#-features)
- [How it works](#-how-it-works)
- [Technical highlights](#-technical-highlights)
- [Tech stack](#️-tech-stack)
- [Getting started](#-getting-started)
- [API reference](#-api-reference)
- [Project structure](#-project-structure)
- [License](#-license)

---

## 💡 About

CRUD Node is a small REST API to manage tasks. It was built **without a framework on purpose**, to practice what tools like Express and Fastify usually hide:

- how a **request** travels from the HTTP server to a route handler;
- how **route and query parameters** are read from the URL;
- how a **request body** is put together from a stream.

> This is a study project. It has no authentication and is not meant for production.

## ✨ Features

| | |
|---|---|
| 📋 **Tasks** | Create, list, update and delete tasks. |
| 🔎 **Search** | Filter by title or description, ignoring upper and lower case. |
| ✅ **Complete** | One route marks a task as done, or as pending again. |
| 💾 **File storage** | Tasks are kept in a JSON file, so there is no database to install. |

## 🔄 How it works

Every request goes through `src/server.js`, which reads the body, finds the matching route and calls its handler.

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant S as server.js
    participant J as json.js
    participant R as routes.js
    participant D as Database

    C->>S: PATCH /tasks/:id/complete
    S->>J: Reads the body stream
    J-->>S: req.body (or null)
    S->>S: Matches method and URL (or 404)
    S->>R: Runs the handler with req.params and req.query
    R->>D: select('tasks')
    D-->>R: Tasks in memory
    R->>D: update('tasks', id, data)
    R-->>C: 204 No Content (or 404)
```

## 🧠 Technical highlights

- **Routes become regular expressions.** `/tasks/:id` is turned into a regex with named groups, so parameters come straight from the match. → [`build-route-path.js`](src/utils/build-route-path.js)
- **Body read as a stream.** The chunks are collected with `for await` and parsed as JSON only at the end. → [`json.js`](src/middleware/json.js)
- **Routes are plain data.** Each one is an object with a method, a path and a handler, and the server only has to search the list. → [`routes.js`](src/middleware/routes.js)
- **Small storage class.** The data lives in a private field (`#database`) in memory and is written to a JSON file after every change. → [`database.js`](src/middleware/database.js)

## 🛠️ Tech stack

| Layer | Tools |
|---|---|
| **Runtime** | Node.js, ES Modules |
| **Server** | `node:http` |
| **Storage** | JSON file, through `fs/promises` |
| **IDs** | `randomUUID` from `node:crypto` |

## 🚀 Getting started

**Requirements:** [Node.js](https://nodejs.org) 20+.

```bash
git clone https://github.com/bcampagnoli/crud-node.git
cd crud-node

npm run dev
```

There is nothing to install. The API runs at **http://localhost:3335** and comes with a few sample tasks.

## 📡 API reference

| Method | Route | Description | Success |
|---|---|---|---|
| `GET` | `/tasks` | Lists all tasks | `200` |
| `GET` | `/tasks?search=term` | Lists tasks with the term in the title or description | `200` |
| `POST` | `/tasks` | Creates a task | `201` |
| `PUT` | `/tasks/:id` | Updates the title, the description or both | `200` |
| `PATCH` | `/tasks/:id/complete` | Switches between done and pending | `204` |
| `DELETE` | `/tasks/:id` | Deletes a task | `204` |

Only the `GET` routes return tasks. The others answer with an empty body, or with `{ "error": "..." }` when something is wrong (messages are in Portuguese):

| Status | When |
|---|---|
| `400` | `POST` without a title or a description, or `PUT` without both. A missing or invalid JSON body counts as empty. |
| `404` | No task has the given ID. Unknown routes also return `404`, with an empty body. |

**Task**

```json
{
  "id": "a656eaa6-0ba5-4870-82a9-bf8e4d914811",
  "title": "Study Node.js",
  "description": "Read about streams",
  "completed_at": null,
  "created_at": "2026-05-02T01:20:11.359Z",
  "updated_at": "2026-05-02T01:20:11.359Z"
}
```

**Examples** (replace `<id>` with a task ID; use Git Bash on Windows)

```bash
# Create
curl -X POST http://localhost:3335/tasks \
  -d '{"title":"Study Node.js","description":"Read about streams"}'

# Search
curl "http://localhost:3335/tasks?search=node"

# Update (one field or both)
curl -X PUT http://localhost:3335/tasks/<id> \
  -d '{"description":"Read about buffers"}'

# Mark as done, or as pending again
curl -X PATCH http://localhost:3335/tasks/<id>/complete

# Delete
curl -X DELETE http://localhost:3335/tasks/<id>
```

## 📁 Project structure

```
src/
├── server.js                    # HTTP server and route matching
├── db.json                      # Stored tasks
├── middleware/
│   ├── database.js              # In-memory data, saved to db.json
│   ├── json.js                  # Reads and parses the request body
│   └── routes.js                # Routes and handlers
└── utils/
    ├── build-route-path.js      # Turns a path into a regex
    └── extract-query-params.js  # Parses the query string
```

## 📄 License

ISC, as declared in [`package.json`](package.json).

<div align="center">
<sub>Made by <a href="https://github.com/bcampagnoli">@bcampagnoli</a></sub>
</div>
