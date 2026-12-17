CREATE DATABASE IF NOT EXISTS `animehub_db`;
USE `animehub_db`;

CREATE TABLE `users` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `admin` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `anime` (
    `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `genre` VARCHAR(100) NOT NULL,
    `description` TEXT NOT NULL,
    `image` VARCHAR(255) DEFAULT 'default.jpg',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `admin` (`username`, `password`) VALUES
('1234', '1234');

INSERT INTO `anime` (`title`, `genre`, `description`, `image`) VALUES
('Naruto', 'Action, Adventure', 'Naruto Uzumaki, a young ninja who seeks recognition from his peers and dreams of becoming the Hokage, the leader of his village.', 'default.jpg'),
('Attack on Titan', 'Action, Dark Fantasy', 'In a world where humanity lives inside cities surrounded by enormous walls due to the Titans, gigantic humanoid creatures, a young boy vows to destroy them all.', 'default.jpg'),
('Death Note', 'Thriller, Supernatural', 'A high school student discovers a supernatural notebook that allows him to kill anyone by writing their name in it while picturing their face.', 'default.jpg'),
('My Hero Academia', 'Action, Superhero', 'A boy born without superpowers in a world where they are the norm dreams of becoming the greatest hero. He is scouted by the world''s best hero who shares his powers with him.', 'default.jpg'),
('Demon Slayer', 'Action, Supernatural', 'A young boy becomes a demon slayer after his family is slaughtered and his younger sister is turned into a demon. He sets out to find a cure for her.', 'default.jpg'),
('One Piece', 'Action, Adventure', 'Monkey D. Luffy sets out on a journey to find the legendary treasure One Piece and become the King of the Pirates.', 'default.jpg');

INSERT INTO `users` (`name`, `email`, `password`) VALUES
('Test User', 'test@example.com', 'test123');
