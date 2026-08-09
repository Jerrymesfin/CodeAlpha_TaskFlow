\# TaskFlow



TaskFlow is a full-stack project and task management platform designed to help teams organize projects, assign tasks, track progress, and communicate through comments.



\## Features



\* 🔐 User registration and login

\* 📁 Create and manage projects

\* 👥 Assign tasks to users

\* 📋 Project task boards

\* 🔄 Task status tracking

\* 💬 Comments and communication

\* 💾 Persistent data storage

\* 📱 Clean and responsive interface



\## Technologies Used



\### Frontend



\* HTML5

\* CSS3

\* JavaScript



\### Backend



\* Node.js

\* Express.js



\### Database



\* MySQL



\## Project Structure



```text

TaskFlow/

├── client/

│   ├── dashboard.html

│   ├── login.html

│   ├── project.html

│   ├── register.html

│   ├── script.js

│   └── style.css

│

├── server/

│   ├── package.json

│   ├── package-lock.json

│   └── server.js

│

├── .gitignore

└── README.md

```



\## How to Run



\### 1. Clone the repository



```bash

git clone https://github.com/Jerrymesfin/CodeAlpha\_TaskFlow.git

cd CodeAlpha\_TaskFlow

```



\### 2. Install backend dependencies



```bash

cd server

npm install

```



\### 3. Configure the database



Create the required MySQL database and configure the database connection using environment variables.



Keep sensitive credentials in a `.env` file and do not commit them to GitHub.



\### 4. Start the server



```bash

node server.js

```



\### 5. Open the frontend



Open the appropriate HTML page from the `client` folder in your browser.



\## Project Purpose



TaskFlow was developed as part of the CodeAlpha internship to demonstrate full-stack web development skills, including authentication, project management, task assignment, task tracking, database integration, and team communication.



\## Future Improvements



\* Real-time communication using WebSockets

\* Notifications

\* Advanced task filtering and searching

\* Improved user profiles

\* Drag-and-drop task management

\* Deployment to a production server



\## Author



\*\*Jerry / Eyerusalem Mesfin\*\*



Software Engineering Student



\## License



This project was developed for educational and internship purposes.



