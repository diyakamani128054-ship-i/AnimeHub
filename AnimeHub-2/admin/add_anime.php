<?php
include '../includes/auth.php';
requireAdminLogin();
include '../config/db.php';

$pageTitle = "Add Anime";
$isAdmin = true;
$error = "";
$success = "";

if ($_SERVER['REQUEST_METHOD'] == 'POST') {

    $title = trim($_POST['title']);
    $genre = trim($_POST['genre']);
    $description = trim($_POST['description']);
    $image = trim($_POST['image']);

    if (empty($image)) {
        $image = "default.jpg";
    }

    if (empty($title) || empty($genre) || empty($description)) {
        $error = "Please fill in all required fields.";
    } else {
        $insert_query = "INSERT INTO anime (title, genre, description, image) VALUES (?, ?, ?, ?)";
        $stmt = mysqli_prepare($conn, $insert_query);
        mysqli_stmt_bind_param($stmt, "ssss", $title, $genre, $description, $image);

        if (mysqli_stmt_execute($stmt)) {
            $success = "Anime added successfully!";
            $title = $genre = $description = $image = "";
        } else {
            $error = "Failed to add anime. Please try again.";
        }
        mysqli_stmt_close($stmt);
    }
}

include '../includes/header.php';
?>

<div class="admin-bar">
    <h1>➕ Add New Anime</h1>
    <a href="dashboard.php" class="btn btn-secondary btn-small">← Back to Dashboard</a>
</div>

<?php if (!empty($success)): ?>
    <div class="alert alert-success"><?php echo $success; ?></div>
<?php endif; ?>
<?php if (!empty($error)): ?>
    <div class="alert alert-error"><?php echo $error; ?></div>
<?php endif; ?>

<div class="form-container" style="max-width: 600px;">
    <h2>Anime Details</h2>

    <form method="POST" action="add_anime.php">
        <div class="form-group">
            <label for="title">Anime Title *</label>
            <input type="text" id="title" name="title" placeholder="e.g. Naruto" required
                   value="<?php echo isset($title) ? htmlspecialchars($title) : ''; ?>">
        </div>

        <div class="form-group">
            <label for="genre">Genre *</label>
            <input type="text" id="genre" name="genre" placeholder="e.g. Action, Adventure" required
                   value="<?php echo isset($genre) ? htmlspecialchars($genre) : ''; ?>">
        </div>

        <div class="form-group">
            <label for="description">Description *</label>
            <textarea id="description" name="description" placeholder="Write a short description of the anime" required><?php echo isset($description) ? htmlspecialchars($description) : ''; ?></textarea>
        </div>

        <div class="form-group">
            <label for="image">Image Filename (optional)</label>
            <input type="text" id="image" name="image" placeholder="e.g. naruto.jpg (default: default.jpg)"
                   value="<?php echo isset($image) ? htmlspecialchars($image) : ''; ?>">
        </div>

        <button type="submit" class="form-btn">Add Anime</button>
    </form>
</div>

<div class="section-title" style="margin-top: 40px;">
    <h2>Current Anime Entries</h2>
</div>

<?php
$anime_query = "SELECT * FROM anime ORDER BY created_at DESC";
$anime_result = mysqli_query($conn, $anime_query);
?>

<div class="table-container">
    <table class="data-table">
        <thead>
            <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Genre</th>
                <th>Added</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <?php if (mysqli_num_rows($anime_result) > 0): ?>
                <?php while ($anime = mysqli_fetch_assoc($anime_result)): ?>
                    <tr>
                        <td><?php echo $anime['id']; ?></td>
                        <td><?php echo htmlspecialchars($anime['title']); ?></td>
                        <td><?php echo htmlspecialchars($anime['genre']); ?></td>
                        <td><?php echo date('M d, Y', strtotime($anime['created_at'])); ?></td>
                        <td class="actions">
                            <a href="edit_anime.php?id=<?php echo $anime['id']; ?>" class="btn btn-primary btn-small">Edit</a>
                            <a href="delete_anime.php?id=<?php echo $anime['id']; ?>"
                               class="btn btn-danger btn-small"
                               onclick="return confirmDelete('Are you sure you want to delete this anime?')">
                                Delete
                            </a>
                        </td>
                    </tr>
                <?php endwhile; ?>
            <?php else: ?>
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px;">No anime entries yet.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php
include '../includes/footer.php';
mysqli_close($conn);
?>
