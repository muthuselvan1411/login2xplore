const express = require('express');
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const app = express();
const port = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'school.db');
let SQL;
let db;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function saveDb() {
  ensureDirectory(dataDir);
  const data = db.export();
  fs.writeFileSync(dbFile, Buffer.from(data));
}

function tableRowToStudent(row) {
  if (!row) {
    return null;
  }

  return {
    rollNo: row.roll_no,
    fullName: row.full_name,
    studentClass: row.student_class,
    birthDate: row.birth_date,
    address: row.address,
    enrollmentDate: row.enrollment_date,
  };
}

async function initializeDatabase() {
  SQL = await initSqlJs({
    locateFile: (file) => path.join(__dirname, 'node_modules', 'sql.js', 'dist', file),
  });

  if (fs.existsSync(dbFile)) {
    db = new SQL.Database(fs.readFileSync(dbFile));
  } else {
    ensureDirectory(dataDir);
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS STUDENT_TABLE (
      roll_no TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      student_class TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      address TEXT NOT NULL,
      enrollment_date TEXT NOT NULL
    )
  `);

  saveDb();
}

function validateStudentPayload(payload, requireAllFields = true) {
  const requiredFields = ['rollNo', 'fullName', 'studentClass', 'birthDate', 'address', 'enrollmentDate'];
  const missingField = requiredFields.find((field) => {
    const value = payload[field];
    return typeof value !== 'string' || value.trim() === '';
  });

  if (missingField) {
    return `Missing or empty field: ${missingField}`;
  }

  if (requireAllFields && payload.rollNo.trim() === '') {
    return 'Missing or empty field: rollNo';
  }

  return null;
}

app.get('/api/students/:rollNo', (req, res) => {
  const rollNo = String(req.params.rollNo || '').trim();

  if (!rollNo) {
    return res.status(400).json({ message: 'Roll No is required.' });
  }

  const statement = db.prepare('SELECT * FROM STUDENT_TABLE WHERE roll_no = ?');
  statement.bind([rollNo]);
  const hasRow = statement.step();
  const student = hasRow ? tableRowToStudent(statement.getAsObject()) : null;
  statement.free();

  if (!student) {
    return res.status(404).json({ exists: false });
  }

  return res.json({ exists: true, student });
});

app.post('/api/students', (req, res) => {
  const error = validateStudentPayload(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { rollNo, fullName, studentClass, birthDate, address, enrollmentDate } = req.body;
  const existing = db.prepare('SELECT roll_no FROM STUDENT_TABLE WHERE roll_no = ?');
  existing.bind([rollNo.trim()]);
  const exists = existing.step();
  existing.free();

  if (exists) {
    return res.status(409).json({ message: 'Student already exists. Use update instead.' });
  }

  const insert = db.prepare(`
    INSERT INTO STUDENT_TABLE (roll_no, full_name, student_class, birth_date, address, enrollment_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insert.run([
    rollNo.trim(),
    fullName.trim(),
    studentClass.trim(),
    birthDate.trim(),
    address.trim(),
    enrollmentDate.trim(),
  ]);
  insert.free();
  saveDb();

  return res.status(201).json({ message: 'Student saved successfully.' });
});

app.put('/api/students/:rollNo', (req, res) => {
  const rollNo = String(req.params.rollNo || '').trim();
  const error = validateStudentPayload({ ...req.body, rollNo });
  if (error) {
    return res.status(400).json({ message: error });
  }

  const existing = db.prepare('SELECT roll_no FROM STUDENT_TABLE WHERE roll_no = ?');
  existing.bind([rollNo]);
  const found = existing.step();
  existing.free();

  if (!found) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  const { fullName, studentClass, birthDate, address, enrollmentDate } = req.body;
  const update = db.prepare(`
    UPDATE STUDENT_TABLE
    SET full_name = ?, student_class = ?, birth_date = ?, address = ?, enrollment_date = ?
    WHERE roll_no = ?
  `);
  update.run([
    fullName.trim(),
    studentClass.trim(),
    birthDate.trim(),
    address.trim(),
    enrollmentDate.trim(),
    rollNo,
  ]);
  update.free();
  saveDb();

  return res.json({ message: 'Student updated successfully.' });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
