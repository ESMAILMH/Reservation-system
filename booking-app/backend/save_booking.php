<?php
header('Content-Type: application/json');

$conn = new mysqli('localhost', 'root', 'ames2000', 'booking_app');
if ($conn->connect_error) {
    echo json_encode(['status' => 'error', 'message' => $conn->connect_error]);
    exit;
}

$date = $_POST['date'] ?? '';
$tenant = $_POST['name'] ?? '';
$phone = $_POST['phone'] ?? '';
$deposit = $_POST['deposit'] ?? 0;
$total = $_POST['total'] ?? 0;
$manager = $_POST['manager'] ?? 'اسماعيل';
$received = $_POST['received'] ?? 'اسماعيل';

if (!$date || !$tenant) {
    echo json_encode(['status' => 'error', 'message' => 'التاريخ واسم المستأجر مطلوب']);
    exit;
}

$check = $conn->prepare("SELECT id FROM bookings WHERE booking_date = ?");
$check->bind_param("s", $date);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    $stmt = $conn->prepare("UPDATE bookings SET tenant_name=?, phone=?, deposit=?, total=?, manager=?, received_from=? WHERE booking_date=?");
    $stmt->bind_param("ssddsss", $tenant, $phone, $deposit, $total, $manager, $received, $date);
} else {
    $stmt = $conn->prepare("INSERT INTO bookings (booking_date, tenant_name, phone, deposit, total, manager, received_from) VALUES (?,?,?,?,?,?,?)");
    $stmt->bind_param("sssddss", $date, $tenant, $phone, $deposit, $total, $manager, $received);
}

if ($stmt->execute())
    echo json_encode(['status' => 'success']);
else
    echo json_encode(['status' => 'error', 'message' => $stmt->error]);

$stmt->close();
$conn->close();
?>