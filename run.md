# Quick Start / Setup Instructions

Follow these steps to configure and run the Digital Queue Management System locally on your machine.

## Prerequisites
- Download and install [XAMPP](https://www.apachefriends.org/index.html).
- A modern web browser (Chrome, Firefox, Edge).

## 1. Environment Setup
1. Launch the **XAMPP Control Panel**.
2. Start the **Apache** and **MySQL** modules.

## 2. Project Installation
1. Move the entire `Digital Queue Management System` folder into the XAMPP `htdocs` directory (typically located at `C:\xampp\htdocs\`).
   - The path should look like: `C:\xampp\htdocs\Digital Queue Management System\`

## 3. Database Configuration
1. Open your browser and navigate to `http://localhost/phpmyadmin/`.
2. Click on **New** to create a new database. Name the database `queue_db` (or whatever name is specified in your `php/db_connect.php`).
3. Select the `queue_db` database, go to the **Import** tab.
4. Choose the `database.sql` file located in the root folder of this project and click **Import**. This will create the necessary `users`, `tokens`, and `queues` tables.

## 4. Running the Application
1. Open your web browser.
2. Navigate to the project directory URL:
   `http://localhost/Digital%20Queue%20Management%20System/`
3. You should see the landing page (`index.html`).

## 5. Usage
- **For Admins:** Register an account and update the `role` column to `'admin'` directly in the database (via phpMyAdmin), or use the default admin credentials if provided. Access the Admin Dashboard to start calling tokens.
- **For Users:** Register a new account, log in, and click "Generate Token" from the User Dashboard.
