const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '1234', // IMPORTANT: Change this to your actual password
    database: 'quiz_app_db'
};

// Reusable function to get a database connection
async function getConnection() {
    return await mysql.createConnection(dbConfig);
}

app.post('/api/register', async (req, res) => {
    let connection;
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        connection = await getConnection();
        await connection.execute('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
        res.status(201).json({ message: 'Account created successfully! Please log in.' });
    } catch (error) {
        console.error("REGISTER ERROR:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'This username is already taken.' });
        }
        res.status(500).json({ message: 'Server error during registration.' });
    } finally {
        if (connection) await connection.end();
    }
});

app.post('/api/login', async (req, res) => {
    let connection;
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required.' });
        }
        connection = await getConnection();
        const [rows] = await connection.execute('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }
        const user = rows[0];
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (isPasswordCorrect) {
            res.status(200).json({ message: 'Login successful!', user: { id: user.id, username: user.username } });
        } else {
            res.status(401).json({ message: 'Invalid username or password.' });
        }
    } catch (error) {
        console.error("LOGIN ERROR:", error);
        res.status(500).json({ message: 'Server error during login.' });
    } finally {
        if (connection) await connection.end();
    }
});

app.get('/api/categories', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const [categories] = await connection.execute('SELECT id, name FROM categories ORDER BY name');
        res.status(200).json(categories);
    } catch (error) {
        console.error("FETCH CATEGORIES ERROR:", error);
        res.status(500).json({ message: 'Could not fetch categories.' });
    } finally {
        if (connection) await connection.end();
    }
});

app.get('/api/questions/:categoryId', async (req, res) => {
    let connection;
    try {
        const { categoryId } = req.params;
        connection = await getConnection();
        const [questions] = await connection.execute(
            'SELECT id, question_text FROM questions WHERE category_id = ? ORDER BY RAND() LIMIT 10',
            [categoryId]
        );

        for (const question of questions) {
            const [options] = await connection.execute(
                'SELECT id, option_text, is_correct FROM options WHERE question_id = ? ORDER BY RAND()',
                [question.id]
            );
            question.options = options.map(opt => ({ ...opt, is_correct: !!opt.is_correct }));
        }
        res.status(200).json(questions);
    } catch (error) {
        console.error("FETCH QUESTIONS ERROR:", error);
        res.status(500).json({ message: 'Could not fetch questions.' });
    } finally {
        if (connection) await connection.end();
    }
});

// --- THIS IS THE CORRECTED ENDPOINT ---
app.post('/api/scores', async (req, res) => {
    let connection;
    try {
        const { userId, categoryId, score } = req.body;
        connection = await getConnection();
        
        // FIX 1: Add the `completed_at` column to your INSERT statement.
        // The database likely needs this, as suggested by your leaderboard query.
        const sql = 'INSERT INTO scores (user_id, category_id, score, completed_at) VALUES (?, ?, ?, ?)';
        
        // FIX 2: Pass the current timestamp as a value for the new column.
        const values = [userId, categoryId, score, new Date()];
        
        await connection.execute(sql, values);
        
        res.status(201).json({ message: 'Score saved successfully!' });
    } catch (error) {
        // FIX 3: Log the *specific* database error to the server console.
        // This helps you debug much faster in the future.
        console.error('DATABASE ERROR SAVING SCORE:', error); 
        res.status(500).json({ message: 'Could not save score.' });
    } finally {
        if (connection) await connection.end();
    }
});


app.get('/api/leaderboard/:categoryId', async (req, res) => {
    let connection;
    try {
        const { categoryId } = req.params;
        connection = await getConnection();
        const [leaderboard] = await connection.execute(
            `SELECT u.username, s.score 
             FROM scores s
             JOIN users u ON s.user_id = u.id
             WHERE s.category_id = ?
             ORDER BY s.score DESC, s.completed_at ASC
             LIMIT 10`,
            [categoryId]
        );
        res.status(200).json(leaderboard);
    } catch (error) {
        console.error("FETCH LEADERBOARD ERROR:", error);
        res.status(500).json({ message: 'Could not fetch leaderboard.' });
    } finally {
        if (connection) await connection.end();
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});