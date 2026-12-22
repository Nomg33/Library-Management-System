
const Database = require('better-sqlite3');
const path = require('path');

// เชื่อมต่อฐานข้อมูล
const dbPath = path.join(__dirname, 'library.db');
const db = new Database(dbPath);

// ตั้งค่าฐานข้อมูล
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// สร้างตารางทั้งหมด
db.exec(`

  -- 1. ตารางผู้ใช้งานระบบ
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'librarian'
      CHECK(role IN ('admin', 'librarian')),
    is_active INTEGER NOT NULL DEFAULT 1
      CHECK(is_active IN (0, 1)),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 2. ตารางหมวดหมู่หนังสือ
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 3. ตารางหนังสือ
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    publisher TEXT,
    publication_year INTEGER,
    isbn TEXT UNIQUE,
    category_id INTEGER,
    total_copies INTEGER NOT NULL DEFAULT 1
      CHECK(total_copies >= 0),
    available_copies INTEGER NOT NULL DEFAULT 1
      CHECK(
        available_copies >= 0
        AND available_copies <= total_copies
      ),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(category_id)
      REFERENCES categories(id)
      ON DELETE SET NULL
  );

  -- 4. ตารางสมาชิก
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    status TEXT NOT NULL DEFAULT 'active'
      CHECK(status IN ('active', 'inactive')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- 5. ตารางประวัติการยืมและคืน
  CREATE TABLE IF NOT EXISTS loans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    member_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    borrow_date TEXT NOT NULL DEFAULT (date('now')),
    due_date TEXT NOT NULL,
    returned_at TEXT,
    status TEXT NOT NULL DEFAULT 'borrowed'
      CHECK(status IN ('borrowed', 'returned')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(book_id) REFERENCES books(id),
    FOREIGN KEY(member_id) REFERENCES members(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  -- 6. ตารางค่าปรับ
  CREATE TABLE IF NOT EXISTS fines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    loan_id INTEGER NOT NULL UNIQUE,
    days_overdue INTEGER NOT NULL DEFAULT 0,
    fine_amount REAL NOT NULL DEFAULT 0
      CHECK(fine_amount >= 0),
    paid_amount REAL NOT NULL DEFAULT 0
      CHECK(paid_amount >= 0 AND paid_amount <= fine_amount),
    status TEXT NOT NULL DEFAULT 'unpaid'
      CHECK(status IN ('unpaid', 'partial', 'paid', 'waived')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(loan_id) REFERENCES loans(id)
  );

  -- 7. ตารางการชำระเงิน
  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fine_id INTEGER NOT NULL,
    received_by INTEGER NOT NULL,
    amount REAL NOT NULL CHECK(amount > 0),
    payment_method TEXT NOT NULL
      CHECK(payment_method IN ('cash', 'transfer')),
    paid_at TEXT DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(fine_id) REFERENCES fines(id),
    FOREIGN KEY(received_by) REFERENCES users(id)
  );

`);

// สร้าง Index เพื่อเพิ่มความเร็วในการค้นหา
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_books_title
  ON books(title);

  CREATE INDEX IF NOT EXISTS idx_members_code
  ON members(member_code);

  CREATE INDEX IF NOT EXISTS idx_loans_member
  ON loans(member_id);

  CREATE INDEX IF NOT EXISTS idx_loans_status
  ON loans(status);

  CREATE INDEX IF NOT EXISTS idx_loans_due_date
  ON loans(due_date);

  CREATE INDEX IF NOT EXISTS idx_payments_fine
  ON payments(fine_id);
`);

console.log('================================');
console.log('LIBRARY DATABASE CONNECTED');
console.log('7 TABLES CREATED SUCCESSFULLY');
console.log('================================');

module.exports = db;
