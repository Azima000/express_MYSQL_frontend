const mysql2 = require('mysql2');
const cors = require('cors');
const express = require('express');

const app = express();
const port = 3000;

// ✅ مهم جدًا (لازم يكونوا فوق)
app.use(cors());
app.use(express.json());

// 🔗 DB Connection
const db = mysql2.createConnection({
    host: '127.0.0.1',
    port: '3306',
    database: 'azima',
    user: 'root',
    password: ''
});

db.connect((error) => {
    if (error) {
        console.log("❌ DB Connection Failed", error);
    } else {
        console.log("✅ DB Connected");
    }
});


// 🔵 Test Route
app.get('/', (req, res) => {
    res.send("Server is working 🚀");
});


// 🟢 Signup
app.post("/auth/signup", (req, res) => {
    console.log("BODY:", req.body);

    const { username, email, password, DOB } = req.body;

    // check email
    const checkQuery = 'SELECT * FROM users WHERE u_email=?';

    db.execute(checkQuery, [email], (error, result) => {

        if (error) {
            console.log(error);
            return res.status(500).json({ message: "Query error" });
        }

        if (result.length > 0) {
            return res.status(409).json({ message: "Email already exists" });
        }

        // split name
        const nameParts = username.split(" ");

        if (nameParts.length < 3) {
            return res.status(400).json({ message: "Enter full name (3 parts)" });
        }

        const insertQuery = `
        INSERT INTO users 
        (u_first_name, u_middle_name, u_last_name, u_email, u_password, u_DOB)
        VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.execute(
            insertQuery,
            [...nameParts, email, password, DOB],
            (error, result) => {
                if (error) {
                    console.log(error);
                    return res.status(500).json({ message: "Insert error" });
                }

                return res.status(201).json({
                    message: "User created successfully 🎉"
                });
            }
        );
    });
});


// 🔵 Login
app.post("/auth/login", (req, res) => {
    console.log("LOGIN BODY:", req.body);

    const { email, password } = req.body;

    const query = 'SELECT * FROM users WHERE u_email=? AND u_password=?';

    db.execute(query, [email, password], (error, result) => {

        if (error) {
            console.log(error);
            return res.status(500).json({ message: "Query error" });
        }

        if (result.length === 0) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        return res.status(200).json({
            message: "Login successful ✅",
            user: result[0]
        });
    });
});


// 🔵 Profile
app.get('/user/:userId/profile', (req, res) => {

    const query = `
    SELECT CONCAT(u_first_name, ' ', u_middle_name, ' ', u_last_name) AS username 
    FROM users 
    WHERE id = ?
    `;

    db.execute(query, [req.params.userId], (error, data) => {

        if (error) {
            console.log(error);
            return res.status(500).json({ message: "Query error" });
        }

        if (!data.length) {
            return res.status(404).json({ message: "Invalid account ID" });
        }

        return res.status(200).json({
            message: "Done",
            data
        });
    });
});


app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});