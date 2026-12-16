# Customer Feedback App

A full-stack web application built with **React** and **Java Spring Boot** that allows users to submit, view, and manage customer feedback.

## 🛠️ Tech Stack

**Frontend:**
* React
* Axios / Fetch API
* CSS / Tailwind CSS (or Bootstrap)

**Backend:**
* Java 17+
* Spring Boot (Spring Web, Spring Data JPA)
* MySQL / PostgreSQL (or H2 for local testing)
* Maven

---

## ✨ Features

* Submit customer feedback with ratings and comments
* View a list of all submitted feedback
* Update or delete existing feedback entries
* RESTful API integration between React and Spring Boot

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+) and npm
* Java JDK (17+)
* Maven
* MySQL / PostgreSQL (if not using an in-memory database)

---

### 1. Backend Setup (Spring Boot)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Configure your database connection in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/feedback_db
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   spring.jpa.hibernate.ddl-auto=update
   ```

3. Run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend server will start at `http://localhost:8080`.

---

### 2. Frontend Setup (React)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install the required dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   The application will open at `http://localhost:3000`.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/feedback` | Retrieve all feedback |
| `POST` | `/api/feedback` | Submit new feedback |
| `PUT` | `/api/feedback/{id}` | Update feedback by ID |
| `DELETE` | `/api/feedback/{id}` | Delete feedback by ID |

---

## 📁 Project Structure

```text
customer-feedback-app/
├── backend/                # Spring Boot application
│   ├── src/
│   └── pom.xml
├── frontend/               # React application
│   ├── public/
│   ├── src/
│   └── package.json
└── README.md
```

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
