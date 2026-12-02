# Taskboard

“Taskboard is a work-in-progress application”

This repo contains a React client and an Express server

## Features

not current features

## Tech stack

- **Client:** React, TypeScript, Vite
- **Server:** Node.js, Express, TypeScript, Zod
- **Tooling:** ESLint, Prettier, Husky, lint-staged, commitlint

## Prerequisites

- NodeJS >=v24
- npm >=v11
- Git
- Docker Desktop (running, for the local MongoDB container)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sammern-stack/taskboard.git
cd taskboard
```

### 2. Install dependencies

```bash
npm install
```

## Environment Variables

There are three `.env` files with different jobs:

- The root `.env` configures Docker's MongoDB root username and password.
- `server/.env` configures the Node.js server, including its MongoDB connection URI.
- `server/.env.test` configures the MongoDB URI for server integration tests.

Copy the root example and edit its values:

```bash
cp .env.example .env
```

In PowerShell, use:

```powershell
copy .env.example .env
```

### Server

Copy `server/.env.example` to `server/.env` as well, then edit its values. Use the same command from the `server` directory:

```bash
cp .env.example .env
```

Or, in PowerShell from the `server` directory:

```powershell
copy .env.example .env
```

env variables must follow the format:

| Variables   | Description                                         | Required |
| ----------- | --------------------------------------------------- | -------- |
| PORT        | Server port; defaults to `4000` if empty or missing | No       |
| NODE_ENV    | `development`, `test` or `production`               | Yes      |
| MONGODB_URI | MongoDB connection URI                              | Yes      |
| JWT_SECRET  | Secret used to sign and verify JWTs                 | Yes      |

during development is suggested to use `NODE_ENV=development`

make sure you don't commit secrets from your `.env` file

### Server integration tests

Copy `server/.env.test.example` to `server/.env.test` and edit `TEST_MONGODB_URI`. From the `server` directory:

```bash
cp .env.test.example .env.test
```

In PowerShell:

```powershell
copy .env.test.example .env.test
```

Use the MongoDB credentials configured in the root `.env`, URL-encode any special characters in the username and password, and keep `authSource=admin`. Point the URI to a dedicated test database, not development or production: integration tests write and delete data. An already-set `TEST_MONGODB_URI` environment variable takes precedence over the file.

### Client

no env variables as of right now

## Start the application

Start MongoDB with Docker Desktop running. Set `MONGO_ROOT_USERNAME` and
`MONGO_ROOT_PASSWORD` in the root `.env` file or your environment first:

```bash
npm run db:up
```

MongoDB is exposed on `localhost:27018`. Its data is stored in a Docker volume and survives container restarts. Avoid `docker compose down -v` unless you intend to delete that data.

to start both the server and client you can use the following command

```bash
npm run dev
```

you can also run individually with

```bash
npm run dev:client
npm run dev:server
```

The interactive API documentation is available at `http://localhost:4000/api/docs` during development (and is disabled in production).

### Server integration tests

With Docker Desktop running and `server/.env.test` configured, start the database and run the integration tests from the repository root:

```bash
npm run db:up
npm run test:integration:server
```

## Available scripts

| Command                           | Purpose                                               |
| --------------------------------- | ----------------------------------------------------- |
| `npm run dev:client`              | Start the client development server                   |
| `npm run dev:server`              | Start the server in development mode                  |
| `npm run dev`                     | Start client and server in development mode           |
| `npm run build:client`            | Build the client                                      |
| `npm run build:server`            | Build the server                                      |
| `npm run lint:client`             | Check client code with ESLint                         |
| `npm run lint:server`             | Check server code with ESLint                         |
| `npm run lint`                    | Check the whole repository with ESLint                |
| `npm run lint:fix:client`         | Apply available ESLint fixes to the client            |
| `npm run lint:fix:server`         | Apply available ESLint fixes to the server            |
| `npm run lint:fix`                | Apply available ESLint fixes to the whole repository  |
| `npm run typecheck:client`        | Type-check the client                                 |
| `npm run typecheck:server`        | Type-check the server                                 |
| `npm run test:client`             | Run client tests                                      |
| `npm run test:server`             | Run server tests                                      |
| `npm run test:integration:server` | Run server integration tests (requires MongoDB)       |
| `npm run format:client`           | Format client files with Prettier                     |
| `npm run format:server`           | Format server files with Prettier                     |
| `npm run format`                  | Format the whole repository with Prettier             |
| `npm run format:check:client`     | Check client formatting without changing files        |
| `npm run format:check:server`     | Check server formatting without changing files        |
| `npm run format:check`            | Check formatting in the whole repository              |
| `npm run check:client`            | Run client lint, format, type, test, and build checks |
| `npm run check:server`            | Run server lint, format, type, test, and build checks |
| `npm run prepare`                 | Set up Git hooks with Husky                           |
| `npm run db:up`                   | Start the MongoDB container                           |
| `npm run db:down`                 | Stop and remove the MongoDB container; keep its data  |
| `npm run db:logs`                 | Follow MongoDB container logs                         |

## Contributing

1. Create a branch for your change.
2. Make and test your changes.
3. Stage your files and commit them using Conventional Commits,
   for example: `feat: add task creation`.
4. Open a pull request.
