<?php
include 'includes/auth.php';
requireUserLogin();
include 'config/db.php';

$pageTitle = "Dashboard";

$anime_query = "SELECT COUNT(*) as total FROM anime";
$anime_result = mysqli_query($conn, $anime_query);
$anime_count = mysqli_fetch_assoc($anime_result)['total'];

$users_query = "SELECT COUNT(*) as total FROM users";
$users_result = mysqli_query($conn, $users_query);
$users_count = mysqli_fetch_assoc($users_result)['total'];

$latest_query = "SELECT * FROM anime ORDER BY created_at DESC LIMIT 6";
$latest_result = mysqli_query($conn, $latest_query);

include 'includes/header.php';
?>

<div class="dashboard-header">
    <h1>Welcome, <?php echo htmlspecialchars($_SESSION['user_name']); ?>! 👋</h1>
    <p>Here's what's happening on AnimeHub today.</p>
</div>

<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-number"><?php echo $anime_count; ?></div>
        <div class="stat-label">Total Anime</div>
    </div>
    <div class="stat-card">
        <div class="stat-number"><?php echo $users_count; ?></div>
        <div class="stat-label">Registered Users</div>
    </div>
    <div class="stat-card">
        <div class="stat-number">🎌</div>
        <div class="stat-label">Your Dashboard</div>
    </div>
</div>

<div class="section-title">
    <h2>Anime Collection</h2>
    <p>Browse through the available anime</p>
</div>

<section class="anime-grid">
    <?php if (mysqli_num_rows($latest_result) > 0): ?>
        <?php while ($anime = mysqli_fetch_assoc($latest_result)): ?>
            <div class="anime-card">
                <div class="anime-card-image">
                    🎬
                </div>
                <div class="anime-card-body">
                    <h3><?php echo htmlspecialchars($anime['title']); ?></h3>
                    <span class="genre"><?php echo htmlspecialchars($anime['genre']); ?></span>
                    <p><?php echo htmlspecialchars(substr($anime['description'], 0, 100)) . '...'; ?></p>
                </div>
            </div>
        <?php endwhile; ?>
    <?php else: ?>
        <div class="empty-state">
            <div class="icon">📭</div>
            <p>No anime added yet. Check back soon!</p>
        </div>
    <?php endif; ?>
</section>

<?php
include 'includes/footer.php';
mysqli_close($conn);
?>
