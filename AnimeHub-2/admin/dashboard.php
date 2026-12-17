<?php
include '../includes/auth.php';
requireAdminLogin();
include '../config/db.php';

$pageTitle = "Admin Dashboard";
$isAdmin = true;

$users_query = "SELECT COUNT(*) as total FROM users";
$users_result = mysqli_query($conn, $users_query);
$users_count = mysqli_fetch_assoc($users_result)['total'];

$anime_query = "SELECT COUNT(*) as total FROM anime";
$anime_result = mysqli_query($conn, $anime_query);
$anime_count = mysqli_fetch_assoc($anime_result)['total'];

$recent_users_query = "SELECT * FROM users ORDER BY created_at DESC LIMIT 5";
$recent_users = mysqli_query($conn, $recent_users_query);

include '../includes/header.php';
?>

<div class="dashboard-header">
    <h1>Admin Dashboard 🛠️</h1>
    <p>Welcome back, <?php echo htmlspecialchars($_SESSION['admin_username']); ?>! Manage your AnimeHub from here.</p>
</div>

<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-number"><?php echo $users_count; ?></div>
        <div class="stat-label">Total Users</div>
    </div>
    <div class="stat-card">
        <div class="stat-number"><?php echo $anime_count; ?></div>
        <div class="stat-label">Total Anime</div>
    </div>
    <div class="stat-card">
        <div class="stat-number">🔐</div>
        <div class="stat-label">Admin Panel</div>
    </div>
</div>

<div class="section-title">
    <h2>Quick Actions</h2>
</div>

<div class="features" style="margin-bottom: 30px;">
    <a href="users.php" class="feature-card" style="cursor: pointer;">
        <div class="icon">👥</div>
        <h3>Manage Users</h3>
        <p>View all registered users</p>
    </a>
    <a href="add_anime.php" class="feature-card" style="cursor: pointer;">
        <div class="icon">➕</div>
        <h3>Add Anime</h3>
        <p>Add a new anime entry</p>
    </a>
    <a href="users.php" class="feature-card" style="cursor: pointer;">
        <div class="icon">📋</div>
        <h3>View Reports</h3>
        <p>Check user statistics</p>
    </a>
</div>

<div class="section-title">
    <h2>Recent Users</h2>
    <p>Latest registered users</p>
</div>

<div class="table-container">
    <table class="data-table">
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
            </tr>
        </thead>
        <tbody>
            <?php if (mysqli_num_rows($recent_users) > 0): ?>
                <?php while ($user = mysqli_fetch_assoc($recent_users)): ?>
                    <tr>
                        <td><?php echo $user['id']; ?></td>
                        <td><?php echo htmlspecialchars($user['name']); ?></td>
                        <td><?php echo htmlspecialchars($user['email']); ?></td>
                        <td><?php echo date('M d, Y', strtotime($user['created_at'])); ?></td>
                    </tr>
                <?php endwhile; ?>
            <?php else: ?>
                <tr>
                    <td colspan="4" style="text-align: center; padding: 30px;">No users registered yet.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php
include '../includes/footer.php';
mysqli_close($conn);
?>
