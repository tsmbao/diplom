const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Баазтай холбогдоход алдаа гарлаа:', err);
    } else {
        console.log('MySQL баазтай амжилттай холбогдлоо.');

        // Шаардлагатай баганууд нэмэх
        const alters = [
            `ALTER TABLE complaints ADD COLUMN resolution_note TEXT`,
            `ALTER TABLE complaints ADD COLUMN rating TINYINT DEFAULT NULL`,
            `ALTER TABLE complaints ADD COLUMN resolution_image LONGTEXT`,
            `ALTER TABLE complaints ADD COLUMN assigned_to VARCHAR(100) DEFAULT NULL`,
            `ALTER TABLE complaints ADD COLUMN org_id VARCHAR(50) DEFAULT NULL`,
            `ALTER TABLE users ADD COLUMN org_id VARCHAR(50) DEFAULT NULL`,
        ];
        alters.forEach(sql => {
            db.query(sql, (err) => {
                if (err && !err.message.includes('Duplicate column')) console.log('ALTER:', err.message);
            });
        });

        // KPI хүснэгт
        db.query(`CREATE TABLE IF NOT EXISTS kpi (
            id INT AUTO_INCREMENT PRIMARY KEY,
            org_id VARCHAR(50),
            month VARCHAR(7),
            total INT DEFAULT 0,
            resolved INT DEFAULT 0,
            avg_days DECIMAL(5,2) DEFAULT 0,
            avg_rating DECIMAL(3,2) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`, (err) => { if (err) console.log('kpi table:', err.message); });

        // Мэдэгдэл хүснэгт
        db.query(`CREATE TABLE IF NOT EXISTS notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100),
            complaint_id VARCHAR(100),
            message TEXT,
            is_read TINYINT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`, (err) => { if (err) console.log('notifications table:', err.message); });
    }
});

// ── ROLE-Д СУУРИЛСАН ГОМДОЛ ТАТАХ ──
// citizen: өөрийнхийг л харна
// officer: өөрт оноогдсоныг харна
// manager: байгуулл.-ынхаа бүгдийг харна
// city: нийт бүгдийг харна
// admin: нийт бүгдийг харна
app.get('/api/complaints', (req, res) => {
    const { username, role, org_id } = req.query;

    let sql = "SELECT * FROM complaints";
    let params = [];

    if (role === 'citizen' && username) {
        sql += " WHERE created_by = ?";
        params.push(username);
    } else if (role === 'officer' && username) {
        // Officer бүх pending гомдлыг харна
        // (өөрт оноогдсон + оноогдоогүй)
        sql += " WHERE assigned_to = ? OR assigned_to IS NULL";
        params.push(username);
    } else if (role === 'manager' && username) {
        // Manager зөвхөн өөрт оноогдсоныг харна
        sql += " WHERE manager_assigned = ?";
        params.push(username);
    }
    // city, admin — бүгдийг харна

    sql += " ORDER BY created_date DESC";

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: 'Дата уншихад алдаа гарлаа.' });
        res.json(results);
    });
});
// ── ШИНЭ ГОМДОЛ БҮРТГЭХ ──
app.post('/api/complaints', (req, res) => {
    const { id, title, cat, location, date, priority, created_by } = req.body;
    const sql = `INSERT INTO complaints 
        (id, title, category_id, location, created_date, status, priority, steps, created_by, org_id)
        VALUES (?, ?, ?, ?, ?, 'pending', ?, '1,0,0,0', ?, 'org001')`;
    db.query(sql, [id, title, cat, location, date, priority, created_by], (err) => {
        if (err) return res.status(500).json({ error: 'Баазад хадгалахад алдаа гарлаа.' });
        res.json({ message: 'Амжилттай', id });
    });
});

// ── БҮРТГҮҮЛЭХ ──
app.post('/api/register', (req, res) => {
    const { username, password, role } = req.body;
    // Зөвхөн citizen role-оор бүртгүүлнэ (бусад role-ийг admin үүсгэнэ)
    const sql = "INSERT INTO users (username, password, role) VALUES (?, ?, ?)";
    db.query(sql, [username, password, 'citizen'], (err) => {
        if (err) return res.status(500).json({ error: 'Нэр давхардсан байж магадгүй.' });
        res.json({ message: 'Амжилттай бүртгүүллээ' });
    });
});

// ── НЭВТРЭХ ──
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
    db.query(sql, [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: 'Серверийн алдаа' });
        if (results.length > 0) {
            const u = results[0];
            res.json({ success: true, role: u.role, org_id: u.org_id || null });
        } else {
            res.status(401).json({ success: false, message: 'Нэр эсвэл нууц үг буруу!' });
        }
    });
});

// ── ТӨЛӨВ ШИНЭЧЛЭХ (officer, admin) ──
app.put('/api/complaints/:id', (req, res) => {
    const { id } = req.params;
    const { status, resolution_note, resolution_image } = req.body;

    let steps = '1,0,0,0';
    if (status === 'inprogress') steps = '1,1,1,0';
    if (status === 'done') steps = '1,1,1,1';

    const sql = "UPDATE complaints SET status=?, steps=?, resolution_note=?, resolution_image=? WHERE id=?";
    db.query(sql, [status, steps, resolution_note || null, resolution_image || null, id], (err) => {
        if (err) return res.status(500).json({ error: 'Шинэчлэхэд алдаа гарлаа.' });

        // Мэдэгдэл үүсгэх: гомдол илгээсэн иргэнд
        db.query("SELECT created_by, title FROM complaints WHERE id=?", [id], (err2, rows) => {
            if (!err2 && rows.length > 0) {
                const msg = `Таны "${rows[0].title}" гомдлын төлөв "${status === 'done' ? 'Шийдвэрлэгдсэн' : status === 'inprogress' ? 'Хянагдаж байгаа' : 'Хүлээгдэж буй'}" болж өөрчлөгдлөө.`;
                db.query("INSERT INTO notifications (username, complaint_id, message) VALUES (?,?,?)",
                    [rows[0].created_by, id, msg]);
            }
        });

        res.json({ message: 'Амжилттай шинэчлэгдлээ' });
    });
});

// ── ГОМДОЛ ОНООХ (manager → officer) ──
// Officer гомдлыг manager-т оноох
// Officer гомдлыг manager-т оноох
app.put('/api/complaints/:id/assign-manager', (req, res) => {
    const { id } = req.params;
    const { manager_username, officer_username } = req.body;

    const sql = `UPDATE complaints 
                 SET manager_assigned = ?, 
                     assigned_by = ?,
                     status = 'inprogress',
                     steps = '1,1,1,0'
                 WHERE id = ?`;

    db.query(sql, [manager_username, officer_username, id], (err) => {
        if (err) return res.status(500).json({ error: 'Оноохдоо алдаа гарлаа.' });

        // Manager-т мэдэгдэл явуулах
        db.query("SELECT title FROM complaints WHERE id=?", [id], (e, rows) => {
            if (!e && rows.length > 0) {
                const msg = `Танд "${rows[0].title}" гомдол оноогдлоо.`;
                db.query("INSERT INTO notifications (username, complaint_id, message) VALUES (?,?,?)",
                    [manager_username, id, msg]);
            }
        });

        res.json({ message: 'Амжилттай оноогдлоо' });
    });
});

// ── ҮНЭЛГЭЭ ХАДГАЛАХ (citizen) ──
app.put('/api/complaints/:id/rating', (req, res) => {
    const { id } = req.params;
    const { rating } = req.body;
    db.query("UPDATE complaints SET rating=? WHERE id=?", [rating, id], (err) => {
        if (err) return res.status(500).json({ error: 'Үнэлгээ хадгалахад алдаа гарлаа.' });
        res.json({ message: 'Үнэлгээ хадгалагдлаа' });
    });
});

// ── МЭДЭГДЭЛ ТАТАХ ──
app.get('/api/notifications', (req, res) => {
    const { username } = req.query;
    db.query("SELECT * FROM notifications WHERE username=? ORDER BY created_at DESC LIMIT 20",
        [username], (err, results) => {
            if (err) return res.status(500).json({ error: 'Мэдэгдэл уншихад алдаа.' });
            res.json(results);
        });
});


// Мэдэгдэл уншсан тэмдэглэх
app.put('/api/notifications/:id/read', (req, res) => {
    db.query("UPDATE notifications SET is_read=1 WHERE id=?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: 'Алдаа.' });
        res.json({ message: 'ok' });
    });
});

// ── ХЭРЭГЛЭГЧДИЙН ЖАГСААЛТ (admin) ──
app.get('/api/users', (req, res) => {
    db.query("SELECT id, username, role, org_id FROM users", (err, results) => {
        if (err) return res.status(500).json({ error: 'Алдаа.' });
        res.json(results);
    });
});

// Хэрэглэгчийн role өөрчлөх (admin)
app.put('/api/users/:id/role', (req, res) => {
    const { role, org_id } = req.body;
    db.query("UPDATE users SET role=?, org_id=? WHERE id=?",
        [role, org_id || null, req.params.id], (err) => {
            if (err) return res.status(500).json({ error: 'Алдаа.' });
            res.json({ message: 'Амжилттай шинэчлэгдлээ' });
        });
});

// ── KPI СТАТИСТИК (city, manager) ──
app.get('/api/stats', (req, res) => {
    const { org_id } = req.query;
    let where = org_id ? "WHERE org_id = ?" : "";
    let params = org_id ? [org_id] : [];

    db.query(`SELECT
        COUNT(*) as total,
        SUM(status='pending') as pending,
        SUM(status='inprogress') as inprogress,
        SUM(status='done') as done,
        SUM(status='rejected') as rejected,
        AVG(rating) as avg_rating,
        category_id,
        priority
      FROM complaints ${where}
      GROUP BY category_id, priority`, params, (err, results) => {
        if (err) return res.status(500).json({ error: 'Алдаа.' });
        res.json(results);
    });
});

// ── ОФИЦЕРИЙН ЖАГСААЛТ (manager-т ажил оноохын тулд) ──
app.get('/api/officers', (req, res) => {
    const { org_id } = req.query;
    let sql = "SELECT id, username FROM users WHERE role='officer'";
    let params = [];
    if (org_id) { sql += " AND org_id=?"; params.push(org_id); }
    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ error: 'Алдаа.' });
        res.json(results);
    });
});


app.get('/api/managers', (req, res) => {
    db.query("SELECT id, username, org_id FROM users WHERE role='manager'", (err, results) => {
        if (err) return res.status(500).json({ error: 'Алдаа.' });
        res.json(results);
    });
});
const PORT = 5000;
app.listen(PORT, () => console.log(`Сервер ${PORT} порт дээр ажиллаж эхэллээ.`));
