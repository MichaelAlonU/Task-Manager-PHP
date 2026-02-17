# Task Manager

Modern task management application built with PHP REST API and vanilla JavaScript.

## Features

- Create, read, update, delete tasks
- Filter by status (pending, in progress, completed)
- Filter by priority (low, medium, high)
- Search tasks
- Dark/light mode
- Responsive design

## Installation

1. **Database Setup**
```sql
CREATE DATABASE task_manager;
USE task_manager;
SOURCE database/schema.sql;
```

2. **Configure Database**
Edit `config/database.php` and set your MySQL credentials.

3. **Access Application**
```
http://localhost/task-manager/public/
```

## Tech Stack

- **Backend:** PHP 7.4+, MySQL, PDO
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **API:** RESTful JSON API

## API Endpoints

```
GET    /api/tasks.php           - List all tasks
GET    /api/tasks.php?id=1      - Get single task
POST   /api/tasks.php           - Create task
PUT    /api/tasks.php?id=1      - Update task
DELETE /api/tasks.php?id=1      - Delete task
```

## Project Preview
![Task Manager](./assets/image.png)

## License

MIT
