<?php
include 'config/db.php';

$pageTitle = "Home";

$query = "SELECT * FROM anime ORDER BY created_at DESC LIMIT 3";
$result = mysqli_query($conn, $query);

include 'includes/header.php';
?>

<section class="hero">
    <h1>Welcome to AnimeHub 🎌</h1>
    <p>Your one-stop destination to discover and explore amazing anime. Browse our collection and find your next favorite show!</p>
    <div class="hero-buttons">
        <a href="anime.php" class="btn btn-primary">Browse Anime</a>
        <a href="signup.php" class="btn btn-secondary">Join Now</a>
    </div>
</section>

<div class="section-title">
    <h2>Why AnimeHub?</h2>
    <p>Discover what makes us special</p>
</div>

<section class="features">
    <div class="feature-card">
        <div class="icon">📚</div>
        <h3>Anime Library</h3>
        <p>Browse through our growing collection of anime titles with descriptions and genres.</p>
    </div>
    <div class="feature-card">
        <div class="icon">👤</div>
        <h3>User Accounts</h3>
        <p>Create your account to get a personalized dashboard and track your favorite anime.</p>
    </div>
    <div class="feature-card">
        <div class="icon">⚡</div>
        <h3>Simple & Fast</h3>
        <p>Clean and easy-to-use interface. Find what you're looking for in seconds.</p>
    </div>
</section>

<div class="section-title">
    <h2>Latest Anime</h2>
    <p>Check out our newest additions</p>
</div>

<section class="anime-grid">
    <?php while ($anime = mysqli_fetch_assoc($result)): ?>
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
</section>

<?php
include 'includes/footer.php';
mysqli_close($conn);
?>
