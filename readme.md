# 💸 Expense Tracker

A full-stack expense tracker where each user registers, logs in and manages their own expenses.

## Features

- Register and login with JWT authentication (passwords hashed with bcrypt)
- Add, edit and delete expenses
- Filter by category and see the total spent
- Each user only sees their own data
- Responsive design that works on phones

## Tech stack

- **Front end:** HTML, CSS, vanilla JavaScript
- **Back end:** Node.js, Express
- **Database:** SQLite (better-sqlite3)
- **Auth:** JSON Web Tokens, bcryptjs

## API endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Create an account | No |
| POST | /api/auth/login | Get a token | No |
| GET | /api/expenses | List my expenses | Yes |
| POST | /api/expenses | Add an expense | Yes |
| PUT | /api/expenses/:id | Update an expense | Yes |
| DELETE | /api/expenses/:id | Delete an expense | Yes |

## Run it locally

1. Clone the repo and go into the server folder:
   ```
   cd server
   npm install
   ```
2. Create `server/.env` with:
   ```
   JWT_SECRET=your-long-random-secret
   ```
3. Start the server:
   ```
   npm run dev
   ```
4. Open `client/index.html` in your browser.

## What I learned

- Building a REST API with Express and validating input
- Hashing passwords and protecting routes with JWT middleware
- Checking `user_id` in every query so users can't touch each other's data
- Connecting a vanilla JS front end to an API with `fetch`

## What I would improve

- Move validation into a shared module
- Add automated tests
- Switch to PostgreSQL for deployment