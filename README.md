
# 📚 Library Management System

A modern web-based library management system built with Node.js, Express.js, and SQLite.

## Project Overview

Library Management System is a web application designed to help librarians manage books, members, borrowing, returning, and library operations efficiently.

## Features

- Admin and Librarian authentication
- Secure password hashing
- Session-based login
- Book management
- Member management
- Borrowing and returning books
- Fine management
- Payment records
- Dashboard and statistics
- PDF and Excel reports

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Web server and API |
| SQLite | Database |
| HTML | Website structure |
| CSS | Website design |
| JavaScript | Frontend functionality |
| bcryptjs | Password hashing |
| ExcelJS | Excel reports |
| PDFKit | PDF reports |

## Project Structure

```text
Library-Management-System/
├── database/
├── middleware/
├── routes/
├── scripts/
├── public/
│   ├── css/
│   ├── js/
│   └── index.html
├── reports/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project

```bash
cd Library-Management-System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Copy `.env.example` to `.env`.

```bash
copy .env.example .env
```

Generate a new random SESSION_SECRET for your local environment.

### 5. Create the administrator account

```bash
node scripts/create-admin.js
```

### 6. Start the server

```bash
node server.js
```

### 7. Open the application

Visit:

http://localhost:3000

## Database

The application uses SQLite with the following tables:

- users
- categories
- books
- members
- loans
- fines
- payments

The database file is generated locally and is not included in the public repository.

## Security

- Passwords are hashed using bcryptjs.
- Environment secrets are excluded from Git.
- Database files are excluded from Git.
- Login attempts are rate limited.

## Project Status

Under development.

## License

MIT License
