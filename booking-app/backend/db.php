<?php
$host = "localhost";
$dbname = "home_booking";
$user = "root";
$pass = "ames2000"; // ضع هنا كلمة المرور الخاصة بك

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>
