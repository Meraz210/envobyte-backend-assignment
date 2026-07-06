# Envobyte Backend Assignment

NestJS contact management API built with TypeORM, PostgreSQL, class-validator, and Jest.

## Features

- PostgreSQL persistence with TypeORM repositories
- Migration-backed contacts table
- Global request validation and `/api` prefix
- Contact CRUD APIs
- Favorite contacts APIs
- Personal note update API
- Filtering, search, pagination, and sorting with QueryBuilder
- Contact statistics endpoint
- Unit/feature tests for contacts service and controller behavior

## Requirements

- Node.js
- PostgreSQL
- npm

## Environment

Create a local `.env` file:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=1234
DB_DATABASE=envobyte_assignment
PORT=8000
```

The `.env` file is ignored by Git.

## Install

```bash
npm install
```

## Run

```bash
npm run start:dev
```

The API runs at:

```text
http://localhost:8000/api
```

## Database Migrations

The contacts table is defined in:

```text
src/migrations/1720260000000-CreateContactsTable.ts
```

The application uses `synchronize: false` and runs configured migrations on startup with `migrationsRun: true`.

## API Endpoints

### Create Contact

```http
POST /api/contacts
```

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "01700000000",
  "personalNote": "Met at Envobyte"
}
```

### List Contacts

```http
GET /api/contacts
```

Supported query params:

```text
favorite=1
search=john
page=1
limit=10
sortBy=createdAt
sortOrder=DESC
```

Examples:

```http
GET /api/contacts?favorite=1
GET /api/contacts?search=john
GET /api/contacts?favorite=1&search=john
GET /api/contacts?page=2&limit=5&sortBy=name&sortOrder=ASC
```

### Get Contact

```http
GET /api/contacts/:id
```

### Update Contact

```http
PATCH /api/contacts/:id
```

### Delete Contact

```http
DELETE /api/contacts/:id
```

### Favorite APIs

```http
GET /api/contacts/favorites
POST /api/contacts/:id/favorite
DELETE /api/contacts/:id/favorite
PATCH /api/contacts/:id/favorite
```

`PATCH /api/contacts/:id/favorite` body:

```json
{
  "isFavorite": true
}
```

### Personal Note

```http
PUT /api/contacts/:id/note
```

```json
{
  "personalNote": "Call next week"
}
```

### Stats

```http
GET /api/contacts/stats
```

Response:

```json
{
  "total_contacts": 10,
  "favorite_contacts": 4,
  "contacts_with_notes": 3
}
```

## Tests

```bash
npm test
npm run build
```
