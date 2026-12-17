<?php
include '../includes/auth.php';
requireAdminLogin();
include '../config/db.php';

if (isset($_GET['id'])) {
    $anime_id = intval($_GET['id']);

    $delete_query = "DELETE FROM anime WHERE id = ?";
    $stmt = mysqli_prepare($conn, $delete_query);
    mysqli_stmt_bind_param($stmt, "i", $anime_id);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
}

header("Location: add_anime.php");
exit();

mysqli_close($conn);
?>
