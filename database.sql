-- Create database (optional, depending on user setup)
-- CREATE DATABASE IF NOT EXISTS queue_system;
-- USE queue_system;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` enum('admin', 'user') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS `services` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `avg_wait_time` int(11) DEFAULT 10, -- in minutes
  PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS `tokens` (
  `token_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `service_id` int(11) DEFAULT NULL,
  `status` enum('Pending', 'Serving', 'Completed', 'Cancelled', 'Skipped') NOT NULL DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`token_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- Insert default admin user (password is 'admin123')
INSERT INTO `users` (`name`, `email`, `password`, `role`)
VALUES (
    'admin',
    'admin@gmail.com',
    '$2y$10$9G9.P7L5w/iG0lq2Tq/B5.t7jF/B11vL700O0Q/56qB0hY1j/00K2',
    'admin'
  ) ON DUPLICATE KEY
UPDATE `password` = VALUES(`password`), `name` = VALUES(`name`);

-- Insert some default services
INSERT INTO `services` (`name`, `description`, `avg_wait_time`) VALUES
('General Inquiry', 'Basic questions and general assistance', 5),
('Technical Support', 'Help with technical issues', 15),
('Account Billing', 'Billing and payment related queries', 10);