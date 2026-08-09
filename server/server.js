const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const app = express();

app.use(cors());
app.use(express.json());

// ===============================
// DATABASE CONNECTION
// ===============================

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "123123EE",
    database: "taskflow_db"
});

db.connect((err) => {
    if (err) {
        console.error("MySQL connection failed:", err);
        return;
    }

    console.log("MySQL connected successfully!");
});

// ===============================
// TEST ROUTE
// ===============================

app.get("/", (req, res) => {
    res.send("TaskFlow Server Running...");
});
// ===============================
// REGISTER USER
// ===============================

app.post("/api/register", async (req, res) => {

    const { name, email, password } = req.body;

    // Check required fields
    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email, and password are required"
        });
    }

    try {

        // Check if email already exists
        db.query(
            "SELECT id FROM users WHERE email = ?",
            [email],
            async (err, results) => {

                if (err) {
                    console.error("REGISTER CHECK ERROR:", err);

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                if (results.length > 0) {
                    return res.status(409).json({
                        message: "Email already registered"
                    });
                }

                // Hash password
                const hashedPassword = await bcrypt.hash(password, 10);

                // Insert user
                db.query(
                    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                    [name, email, hashedPassword],
                    (err, result) => {

                        if (err) {
                            console.error("REGISTER ERROR:", err);

                            return res.status(500).json({
                                message: "Could not register user"
                            });
                        }

                        res.status(201).json({
                            message: "User registered successfully",
                            userId: result.insertId
                        });
                    }
                );
            }
        );

    } catch (error) {

        console.error("REGISTER SERVER ERROR:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
});
// ===============================
// LOGIN USER
// ===============================

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    // Find user by email
    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                console.error("LOGIN ERROR:", err);

                return res.status(500).json({
                    message: "Database error"
                });
            }

            // User not found
            if (results.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = results[0];

            // Compare password
            const passwordMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            // Login successful
            res.json({
                message: "Login successful",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
});
// ===============================
// CREATE PROJECT
// ===============================

app.post("/api/projects", (req, res) => {

    const { name, description, owner_id } = req.body;

    if (!name || !owner_id) {
        return res.status(400).json({
            message: "Project name and owner are required"
        });
    }

    const sql = `
        INSERT INTO projects (name, description, owner_id)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [name, description || "", owner_id],
        (err, result) => {

            if (err) {
                console.error("CREATE PROJECT ERROR:", err);

                return res.status(500).json({
                    message: "Could not create project"
                });
            }

            res.status(201).json({
                message: "Project created successfully",
                projectId: result.insertId
            });
        }
    );
});
// ===============================
// GET USER PROJECTS
// ===============================

app.get("/api/projects/:userId", (req, res) => {

    const { userId } = req.params;

    const sql = `
        SELECT 
            projects.id,
            projects.name,
            projects.description,
            projects.owner_id,
            projects.created_at,
            users.name AS owner_name
        FROM projects
        JOIN users ON projects.owner_id = users.id
        WHERE projects.owner_id = ?
        ORDER BY projects.created_at DESC
    `;

    db.query(
        sql,
        [userId],
        (err, results) => {

            if (err) {
                console.error("GET PROJECTS ERROR:", err);

                return res.status(500).json({
                    message: "Could not load projects"
                });
            }

            res.json(results);
        }
    );
});
// ===============================
// GET ALL USERS
// ===============================

app.get("/api/users", (req, res) => {

    const sql = `
        SELECT id, name, email
        FROM users
        ORDER BY name ASC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("GET USERS ERROR:", err);

            return res.status(500).json({
                message: "Could not load users"
            });
        }

        res.json(results);
    });
});
 // ===============================
// CREATE TASK
// ===============================

app.post("/api/tasks", (req, res) => {

    const {
        project_id,
        title,
        description,
        assigned_to,
        status
    } = req.body;

    if (!project_id || !title) {
        return res.status(400).json({
            message: "Project and task title are required"
        });
    }

    const sql = `
        INSERT INTO tasks
        (project_id, title, description, assigned_to, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            project_id,
            title,
            description || "",
            assigned_to || null,
            status || "To Do"
        ],
        (err, result) => {

            if (err) {
                console.error("CREATE TASK ERROR:", err);

                return res.status(500).json({
                    message: "Could not create task"
                });
            }

            res.status(201).json({
                message: "Task created successfully",
                taskId: result.insertId
            });
        }
    );
});
// ===============================
// GET PROJECT TASKS
// ===============================

app.get("/api/projects/:projectId/tasks", (req, res) => {

    const { projectId } = req.params;

    const sql = `
        SELECT
            tasks.id,
            tasks.project_id,
            tasks.title,
            tasks.description,
            tasks.assigned_to,
            tasks.status,
            tasks.created_at,
            users.name AS assigned_user
        FROM tasks
        LEFT JOIN users
            ON tasks.assigned_to = users.id
        WHERE tasks.project_id = ?
        ORDER BY tasks.created_at DESC
    `;

    db.query(
        sql,
        [projectId],
        (err, results) => {

            if (err) {
                console.error("GET TASKS ERROR:", err);

                return res.status(500).json({
                    message: "Could not load tasks"
                });
            }

            res.json(results);
        }
    );
});


// ===============================
// UPDATE TASK STATUS
// ===============================

app.put("/api/tasks/:taskId/status", (req, res) => {

    const { taskId } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
        "To Do",
        "In Progress",
        "Done"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid task status"
        });
    }

    const sql = `
        UPDATE tasks
        SET status = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [status, taskId],
        (err, result) => {

            if (err) {
                console.error("UPDATE STATUS ERROR:", err);

                return res.status(500).json({
                    message: "Could not update task status"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Task not found"
                });
            }

            res.json({
                message: "Task status updated successfully"
            });
        }
    );
});
// ===============================
// ADD COMMENT TO TASK
// ===============================

app.post("/api/tasks/:taskId/comments", (req, res) => {

    const { taskId } = req.params;
    const { user_id, content } = req.body;

    if (!user_id || !content) {
        return res.status(400).json({
            message: "User and comment content are required"
        });
    }

    const sql = `
        INSERT INTO comments
        (task_id, user_id, content)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [taskId, user_id, content],
        (err, result) => {

            if (err) {
                console.error("ADD COMMENT ERROR:", err);

                return res.status(500).json({
                    message: "Could not add comment"
                });
            }

            res.status(201).json({
                message: "Comment added successfully",
                commentId: result.insertId
            });
        }
    );
});


// ===============================
// GET TASK COMMENTS
// ===============================

app.get("/api/tasks/:taskId/comments", (req, res) => {

    const { taskId } = req.params;

    const sql = `
        SELECT
            comments.id,
            comments.task_id,
            comments.user_id,
            comments.content,
            comments.created_at,
            users.name AS user_name
        FROM comments
        JOIN users
            ON comments.user_id = users.id
        WHERE comments.task_id = ?
        ORDER BY comments.created_at ASC
    `;

    db.query(
        sql,
        [taskId],
        (err, results) => {

            if (err) {
                console.error("GET COMMENTS ERROR:", err);

                return res.status(500).json({
                    message: "Could not load comments"
                });
            }

            res.json(results);
        }
    );
});
// ===============================
// SERVER
// ===============================

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});