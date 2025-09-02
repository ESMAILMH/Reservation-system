<?php
header('Content-Type: application/json');

$conn = new mysqli('localhost','root','ames2000','booking_app');
if($conn->connect_error){ echo json_encode([]); exit; }

$result = $conn->query("SELECT * FROM bookings");
$bookings = [];
while($row = $result->fetch_assoc()){
    $bookings[$row['booking_date']] = $row;
}

echo json_encode($bookings);
$conn->close();
?>
