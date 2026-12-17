<?php
include 'config/db.php';

$pageTitle = "Anime List";

$query = "SELECT * FROM anime ORDER BY created_at DESC";
$result = mysqli_query($conn, $query);

include 'includes/header.php';
?>

<div class="page-header">
    <h1>Anime Collection 🎬</h1>
    <p>Browse our complete list of anime titles</p>
</div>

<section class="anime-grid">
    <?php if (mysqli_num_rows($result) > 0): ?>
        <?php while ($anime = mysqli_fetch_assoc($result)): ?>
            <div class="anime-card">
                <div class="anime-card-image">
                    🎬
                </div>
                <div class="anime-card-body">
                    <h3><?php echo htmlspecialchars($anime['title']); ?></h3>
                    <span class="genre"><?php echo htmlspecialchars($anime['genre']); ?></span>
                    <p><?php echo htmlspecialchars($anime['description']); ?></p>
                    <p style="color: #666; font-size: 0.8rem; margin-top: 10px;">
                        Added: <?php echo date('M d, Y', strtotime($anime['created_at'])); ?>
                    </p>
                </div>
            </div>
        <?php endwhile; ?>
    <?php else: ?>
        <div class="empty-state">
            <div class="icon">📭</div>
            <p>No anime entries yet. Check back soon!</p>
        </div>
    <?php endif; ?>
</section>

<?php
include 'includes/footer.php';
mysqli_close($conn);
?>
