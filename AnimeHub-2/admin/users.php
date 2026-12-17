<?php
include '../includes/auth.php';
requireAdminLogin();
include '../config/db.php';

$pageTitle = "Manage Users";
$isAdmin = true;
$success = "";
$error = "";

if (isset($_GET['delete'])) {
    $delete_id = intval($_GET['delete']);

    $delete_query = "DELETE FROM users WHERE id = ?";
    $stmt = mysqli_prepare($conn, $delete_query);
    mysqli_stmt_bind_param($stmt, "i", $delete_id);

    if (mysqli_stmt_execute($stmt)) {
        $success = "User deleted successfully.";
    } else {
        $error = "Failed to delete user.";
    }
    mysqli_stmt_close($stmt);
}

$query = "SELECT * FROM users ORDER BY created_at DESC";
$result = mysqli_query($conn, $query);

include '../includes/header.php';
?>

<div class="admin-bar">
    <h1>👥 Manage Users</h1>
    <a href="dashboard.php" class="btn btn-secondary btn-small">← Back to Dashboard</a>
</div>

<?php if (!empty($success)): ?>
    <div class="alert alert-success"><?php echo $success; ?></div>
<?php endif; ?>
<?php if (!empty($error)): ?>
    <div class="alert alert-error"><?php echo $error; ?></div>
<?php endif; ?>

<div class="table-container">
    <table class="data-table">
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            <?php if (mysqli_num_rows($result) > 0): ?>
                <?php while ($user = mysqli_fetch_assoc($result)): ?>
                    <tr>
                        <td><?php echo $user['id']; ?></td>
                        <td><?php echo htmlspecialchars($user['name']); ?></td>
                        <td><?php echo htmlspecialchars($user['email']); ?></td>
                        <td><?php echo date('M d, Y', strtotime($user['created_at'])); ?></td>
                        <td>
                            <a href="users.php?delete=<?php echo $user['id']; ?>"
                               class="btn btn-danger btn-small"
                               onclick="return confirmDelete('Are you sure you want to delete this user?')">
                                Delete
                            </a>
                        </td>
                    </tr>
                <?php endwhile; ?>
            <?php else: ?>
                <tr>
                    <td colspan="5" style="text-align: center; padding: 30px;">No users registered yet.</td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
</div>

<?php
include '../includes/footer.php';
mysqli_close($conn);
?>
