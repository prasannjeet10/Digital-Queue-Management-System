# Digital Queue Management System (DQMS)

A modern, responsive, and real-time Digital Queue Management System built with HTML, CSS, JavaScript, PHP, and MySQL. This application eliminates the need for physical queues by providing a virtual token generation and tracking platform.

## Key Features

- **Virtual Token Generation:** Users can generate queue tokens digitally from their devices.
- **Real-Time Status Tracking:** AJAX polling ensures that users see live updates of the ongoing token without refreshing the page.
- **Role-Based Access Control:** Separate dashboards and functionalities for Administrators and Users.
- **Admin Management:** Administrators can easily increment the queue, view waitlists, and reset the queue sequence daily.
- **Responsive Design:** A beautiful, modern, card-based user interface that works seamlessly on desktop and mobile.

## Technology Stack

- **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (AJAX)
- **Backend:** PHP
- **Database:** MySQL
- **Environment:** XAMPP (Apache + MySQL)

## Project Structure

- `index.html`: Landing page with login/registration links.
- `user-dashboard.html`: The user portal for generating and tracking tokens.
- `admin-dashboard.html`: The administrative control panel for managing the queue.
- `database.sql`: The complete database schema for initializing the MySQL database.
- `php/`: Contains all backend processing logic (authentication, token generation, queue management, status polling).
- `css/` & `js/`: Asset folders containing stylesheets and client-side logic.
