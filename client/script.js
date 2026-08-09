const API = "http://localhost:5000/api";

// ==========================================
// GET LOGGED-IN USER
// ==========================================

function getLoggedInUser() {
    const user = localStorage.getItem("taskflowUser");

    if (!user) return null;

    try {
        return JSON.parse(user);
    } catch (error) {
        return null;
    }
}


// ==========================================
// LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch(`${API}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message || "Login failed.";
                return;
            }

            localStorage.setItem(
                "taskflowUser",
                JSON.stringify(data.user)
            );

            message.textContent = "Login successful!";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);

        } catch (error) {
            console.error("LOGIN ERROR:", error);

            message.textContent =
                "Cannot connect to the server. Make sure the server is running.";
        }
    });
}


// ==========================================
// REGISTER
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name =
            document.getElementById("registerName").value.trim();

        const email =
            document.getElementById("registerEmail").value.trim();

        const password =
            document.getElementById("registerPassword").value;

        const message =
            document.getElementById("registerMessage");

        try {
            const response = await fetch(`${API}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || "Registration failed.";
                return;
            }

            message.textContent =
                "Account created successfully!";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);

        } catch (error) {
            console.error("REGISTER ERROR:", error);

            message.textContent =
                "Cannot connect to the server. Make sure the server is running.";
        }
    });
}


// ==========================================
// DASHBOARD
// ==========================================

const projectsContainer =
    document.getElementById("projectsContainer");

if (projectsContainer) {

    const user = getLoggedInUser();

    if (!user) {
        window.location.href = "login.html";
    } else {

        const welcomeUser =
            document.getElementById("welcomeUser");

        if (welcomeUser) {
            welcomeUser.textContent =
                `Welcome, ${user.name}`;
        }

        loadProjects(user.id);
    }
}


// ==========================================
// SHOW PROJECT FORM
// ==========================================

const showProjectFormBtn =
    document.getElementById("showProjectFormBtn");

const projectFormSection =
    document.getElementById("projectFormSection");

if (showProjectFormBtn) {

    showProjectFormBtn.addEventListener("click", () => {

        projectFormSection.classList.remove("hidden");

        document
            .getElementById("projectName")
            .focus();
    });
}


// ==========================================
// CANCEL PROJECT FORM
// ==========================================

const cancelProjectBtn =
    document.getElementById("cancelProjectBtn");

if (cancelProjectBtn) {

    cancelProjectBtn.addEventListener("click", () => {

        projectFormSection.classList.add("hidden");

        document
            .getElementById("projectForm")
            .reset();
    });
}


// ==========================================
// CREATE PROJECT
// ==========================================

const projectForm =
    document.getElementById("projectForm");

if (projectForm) {

    projectForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const user = getLoggedInUser();

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        const name =
            document.getElementById("projectName").value.trim();

        const description =
            document
                .getElementById("projectDescription")
                .value.trim();

        const message =
            document.getElementById("projectMessage");

        try {

            const response = await fetch(`${API}/projects`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    description,
                    owner_id: user.id
                })
            });

            const data = await response.json();

            if (!response.ok) {

                message.textContent =
                    data.message || "Could not create project.";

                return;
            }

            message.textContent =
                "Project created successfully!";

            projectForm.reset();

            projectFormSection.classList.add("hidden");

            loadProjects(user.id);

        } catch (error) {

            console.error("CREATE PROJECT ERROR:", error);

            message.textContent =
                "Cannot connect to the server.";
        }
    });
}


// ==========================================
// LOAD PROJECTS
// ==========================================

async function loadProjects(userId) {

    const message =
        document.getElementById("projectsMessage");

    try {

        const response =
            await fetch(`${API}/projects/${userId}`);

        const projects =
            await response.json();

        if (!response.ok) {
            throw new Error("Could not load projects");
        }

        projectsContainer.innerHTML = "";

        if (projects.length === 0) {

            message.textContent =
                "You don't have any projects yet.";

            return;
        }

        message.textContent = "";

        projects.forEach(project => {

            const card =
                document.createElement("div");

            card.className = "project-card";

            card.innerHTML = `
                <h3>${escapeHtml(project.name)}</h3>

                <p>
                    ${escapeHtml(
                        project.description || "No description"
                    )}
                </p>

                <button onclick="openProject(${project.id})">
                    Open Project
                </button>
            `;

            projectsContainer.appendChild(card);
        });

    } catch (error) {

        console.error("LOAD PROJECTS ERROR:", error);

        if (message) {
            message.textContent =
                "Could not load projects.";
        }
    }
}


// ==========================================
// OPEN PROJECT
// ==========================================

function openProject(projectId) {

    localStorage.setItem(
        "taskflowProjectId",
        projectId
    );

    window.location.href = "project.html";
}


// ==========================================
// PROJECT PAGE
// ==========================================

const taskBoard =
    document.querySelector(".task-board");

if (taskBoard) {

    const user = getLoggedInUser();

    const projectId =
        localStorage.getItem("taskflowProjectId");

    if (!user) {

        window.location.href = "login.html";

    } else if (!projectId) {

        window.location.href = "dashboard.html";

    } else {

        const welcomeUser =
            document.getElementById("welcomeUser");

        if (welcomeUser) {
            welcomeUser.textContent =
                `Welcome, ${user.name}`;
        }

        loadProjectTasks(projectId);
        loadUsers();
        loadProjectInfo(projectId);
    }
}


// ==========================================
// LOAD PROJECT INFO
// ==========================================

async function loadProjectInfo(projectId) {

    try {

        const response =
            await fetch(`${API}/project/${projectId}`);

        if (!response.ok) return;

        const project =
            await response.json();

        const projectName =
            document.getElementById("projectName");

        const projectDescription =
            document.getElementById("projectDescription");

        const projectTitle =
            document.getElementById("projectTitle");

        if (projectName) {
            projectName.textContent = project.name;
        }

        if (projectDescription) {
            projectDescription.textContent =
                project.description || "No description";
        }

        if (projectTitle) {
            projectTitle.textContent = project.name;
        }

    } catch (error) {
        console.log("Could not load project information.");
    }
}


// ==========================================
// LOAD USERS
// ==========================================

async function loadUsers() {

    const select =
        document.getElementById("taskAssignee");

    if (!select) return;

    try {

        const response =
            await fetch(`${API}/users`);

        if (!response.ok) return;

        const users =
            await response.json();

        users.forEach(user => {

            const option =
                document.createElement("option");

            option.value = user.id;

            option.textContent =
                `${user.name} (${user.email})`;

            select.appendChild(option);
        });

    } catch (error) {

        console.log("Could not load users.");
    }
}


// ==========================================
// CREATE TASK
// ==========================================

const taskForm =
    document.getElementById("taskForm");

if (taskForm) {

    taskForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const projectId =
            localStorage.getItem("taskflowProjectId");

        const title =
            document.getElementById("taskTitle").value.trim();

        const description =
            document
                .getElementById("taskDescription")
                .value.trim();

        const assignedTo =
            document.getElementById("taskAssignee").value;

        const message =
            document.getElementById("taskMessage");

        try {

            const response = await fetch(`${API}/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    project_id: Number(projectId),
                    title,
                    description,
                    assigned_to:
                        assignedTo
                            ? Number(assignedTo)
                            : null,
                    status: "To Do"
                })
            });

            const data =
                await response.json();

            if (!response.ok) {

                message.textContent =
                    data.message || "Could not create task.";

                return;
            }

            message.textContent =
                "Task created successfully!";

            taskForm.reset();

            loadProjectTasks(projectId);

        } catch (error) {

            console.error("CREATE TASK ERROR:", error);

            message.textContent =
                "Cannot connect to the server.";
        }
    });
}


// ==========================================
// LOAD TASKS
// ==========================================

async function loadProjectTasks(projectId) {

    try {

        const response =
            await fetch(
                `${API}/projects/${projectId}/tasks`
            );

        const tasks =
            await response.json();

        if (!response.ok) {
            throw new Error("Could not load tasks");
        }

        const todo =
            document.getElementById("todoTasks");

        const progress =
            document.getElementById("progressTasks");

        const done =
            document.getElementById("doneTasks");

        todo.innerHTML = "";
        progress.innerHTML = "";
        done.innerHTML = "";

        tasks.forEach(task => {

            const card =
                document.createElement("div");

            card.className = "task-card";

            card.innerHTML = `
                <h4>${escapeHtml(task.title)}</h4>

                <p>
                    ${escapeHtml(
                        task.description || "No description"
                    )}
                </p>

                <div class="task-assignee">
                    Assigned to:
                    ${escapeHtml(
                        task.assigned_user || "Unassigned"
                    )}
                </div>
            `;

            card.addEventListener("click", () => {
                openTaskDetails(task);
            });

            if (task.status === "To Do") {
                todo.appendChild(card);
            }

            else if (task.status === "In Progress") {
                progress.appendChild(card);
            }

            else if (task.status === "Done") {
                done.appendChild(card);
            }

        });

    } catch (error) {

        console.error("LOAD TASKS ERROR:", error);
    }
}


// ==========================================
// TASK DETAILS
// ==========================================

let selectedTaskId = null;

function openTaskDetails(task) {

    selectedTaskId = task.id;

    const details =
        document.getElementById("taskDetails");

    details.classList.remove("hidden");

    document.getElementById(
        "selectedTaskTitle"
    ).textContent = task.title;

    document.getElementById(
        "selectedTaskDescription"
    ).textContent =
        task.description || "No description";

    document.getElementById(
        "taskStatus"
    ).value = task.status;

    loadComments(task.id);

    details.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// CLOSE TASK DETAILS
// ==========================================

const closeTaskDetailsBtn =
    document.getElementById("closeTaskDetailsBtn");

if (closeTaskDetailsBtn) {

    closeTaskDetailsBtn.addEventListener("click", () => {

        document
            .getElementById("taskDetails")
            .classList.add("hidden");

        selectedTaskId = null;
    });
}


// ==========================================
// CHANGE TASK STATUS
// ==========================================

const taskStatus =
    document.getElementById("taskStatus");

if (taskStatus) {

    taskStatus.addEventListener("change", async () => {

        if (!selectedTaskId) return;

        const projectId =
            localStorage.getItem("taskflowProjectId");

        try {

            const response = await fetch(
                `${API}/tasks/${selectedTaskId}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: taskStatus.value
                    })
                }
            );

            const data =
                await response.json();

            if (!response.ok) {

                alert(
                    data.message ||
                    "Could not update task status."
                );

                return;
            }

            loadProjectTasks(projectId);

        } catch (error) {

            console.error(
                "STATUS UPDATE ERROR:",
                error
            );

            alert("Cannot connect to the server.");
        }
    });
}


// ==========================================
// LOAD COMMENTS
// ==========================================

async function loadComments(taskId) {

    const container =
        document.getElementById("commentsContainer");

    if (!container) return;

    try {

        const response =
            await fetch(
                `${API}/tasks/${taskId}/comments`
            );

        const comments =
            await response.json();

        if (!response.ok) {
            throw new Error("Could not load comments");
        }

        container.innerHTML = "";

        if (comments.length === 0) {

            container.innerHTML =
                "<p>No comments yet.</p>";

            return;
        }

        comments.forEach(comment => {

            const div =
                document.createElement("div");

            div.className = "comment";

            div.innerHTML = `
                <strong>
                    ${escapeHtml(
                        comment.user_name || "User"
                    )}
                </strong>

                <p>
                    ${escapeHtml(comment.content)}
                </p>

                <small>
                    ${new Date(
                        comment.created_at
                    ).toLocaleString()}
                </small>
            `;

            container.appendChild(div);
        });

    } catch (error) {

        console.error(
            "LOAD COMMENTS ERROR:",
            error
        );
    }
}


// ==========================================
// ADD COMMENT
// ==========================================

const commentForm =
    document.getElementById("commentForm");

if (commentForm) {

    commentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const user =
            getLoggedInUser();

        if (!user || !selectedTaskId) return;

        const content =
            document
                .getElementById("commentContent")
                .value.trim();

        const message =
            document.getElementById("commentMessage");

        try {

            const response = await fetch(
                `${API}/tasks/${selectedTaskId}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        user_id: user.id,
                        content
                    })
                }
            );

            const data =
                await response.json();

            if (!response.ok) {

                message.textContent =
                    data.message ||
                    "Could not add comment.";

                return;
            }

            message.textContent =
                "Comment added successfully!";

            document
                .getElementById("commentContent")
                .value = "";

            loadComments(selectedTaskId);

        } catch (error) {

            console.error("COMMENT ERROR:", error);

            message.textContent =
                "Cannot connect to the server.";
        }
    });
}


// ==========================================
// DASHBOARD BUTTON
// ==========================================

const backToDashboardBtn =
    document.getElementById("backToDashboardBtn");

if (backToDashboardBtn) {

    backToDashboardBtn.addEventListener("click", () => {
        window.location.href = "dashboard.html";
    });
}


// ==========================================
// LOGOUT
// ==========================================

const logoutBtn =
    document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("taskflowUser");
        localStorage.removeItem("taskflowProjectId");

        window.location.href = "login.html";
    });
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}