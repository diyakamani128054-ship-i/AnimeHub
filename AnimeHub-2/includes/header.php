<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="AnimeHub - Your one-stop destination for anime information">
    <title>AnimeHub - <?php echo isset($pageTitle) ? $pageTitle : 'Home'; ?></title>
    <link rel="stylesheet" href="<?php echo isset($isAdmin) ? '../assets/css/style.css' : 'assets/css/style.css'; ?>">
</head>
<body>

<nav class="navbar">
    <div class="nav-container">
        <a href="<?php echo isset($isAdmin) ? '../index.php' : 'index.php'; ?>" class="nav-logo">
            🎌 AnimeHub
        </a>

        <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation">
            ☰
        </button>

        <ul class="nav-links" id="navLinks">
            <?php if (isset($isAdmin) && $isAdmin): ?>
                <li><a href="dashboard.php">Dashboard</a></li>
                <li><a href="users.php">Users</a></li>
                <li><a href="add_anime.php">Add Anime</a></li>
                <li><a href="logout.php" class="btn-nav">Logout</a></li>
            <?php else: ?>
                <li><a href="index.php">Home</a></li>
                <li><a href="about.php">About</a></li>
                <li><a href="anime.php">Anime List</a></li>
                <?php if (isset($_SESSION['user_id'])): ?>
                    <li><a href="dashboard.php">Dashboard</a></li>
                    <li><a href="logout.php" class="btn-nav">Logout</a></li>
                <?php else: ?>
                    <li><a href="login.php" class="btn-nav">Login</a></li>
                    <li><a href="signup.php" class="btn-nav btn-signup">Sign Up</a></li>
                <?php endif; ?>
            <?php endif; ?>
        </ul>
    </div>
</nav>

<main class="main-content">
