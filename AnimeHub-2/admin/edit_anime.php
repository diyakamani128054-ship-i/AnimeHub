<?php
include '../includes/auth.php';
requireAdminLogin();
include '../config/db.php';

$pageTitle = "Edit Anime";
$isAdmin = true;
$error = "";
$success = "";

if (!isset($_GET['id'])) {
    header("Location: add_anime.php");
    exit();
}

$anime_id = intval($_GET['id']);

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
        $update_query = "UPDATE anime SET title = ?, genre = ?, description = ?, image = ? WHERE id = ?";
        $stmt = mysqli_prepare($conn, $update_query);
        mysqli_stmt_bind_param($stmt, "ssssi", $title, $genre, $description, $image, $anime_id);

        if (mysqli_stmt_execute($stmt)) {
            $success = "Anime updated successfully!";
        } else {
            $error = "Failed to update anime.";
        }
        mysqli_stmt_close($stmt);
    }
}

$query = "SELECT * FROM anime WHERE id = ?";
$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param($stmt, "i", $anime_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($result) == 0) {
    header("Location: add_anime.php");
    exit();
}

$anime = mysqli_fetch_assoc($result);
mysqli_stmt_close($stmt);

include '../includes/header.php';
?>

<div class="admin-bar">
    <h1>✏️ Edit Anime</h1>
    <a href="add_anime.php" class="btn btn-secondary btn-small">← Back to Anime List</a>
</div>

<?php if (!empty($success)): ?>
    <div class="alert alert-success"><?php echo $success; ?></div>
<?php endif; ?>
<?php if (!empty($error)): ?>
    <div class="alert alert-error"><?php echo $error; ?></div>
<?php endif; ?>

<div class="form-container" style="max-width: 600px;">
    <h2>Update Anime</h2>

    <form method="POST" action="edit_anime.php?id=<?php echo $anime_id; ?>">
        <div class="form-group">
            <label for="title">Anime Title *</label>
            <input type="text" id="title" name="title" required
                   value="<?php echo htmlspecialchars($anime['title']); ?>">
        </div>

        <div class="form-group">
            <label for="genre">Genre *</label>
            <input type="text" id="genre" name="genre" required
                   value="<?php echo htmlspecialchars($anime['genre']); ?>">
        </div>

        <div class="form-group">
            <label for="description">Description *</label>
            <textarea id="description" name="description" required><?php echo htmlspecialchars($anime['description']); ?></textarea>
        </div>

        <div class="form-group">
            <label for="image">Image Filename</label>
            <input type="text" id="image" name="image"
                   value="<?php echo htmlspecialchars($anime['image']); ?>">
        </div>

        <button type="submit" class="form-btn">Update Anime</button>
    </form>
</div>

<?php
include '../includes/footer.php';
mysqli_close($conn);
?>
