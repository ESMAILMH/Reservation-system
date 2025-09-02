<?php
header('Content-Type: application/json');

// اتصال بقاعدة البيانات
$conn = new mysqli('localhost','root','ames2000','booking_app');
if($conn->connect_error){
    echo json_encode(['status'=>'error','message'=>$conn->connect_error]);
    exit;
}

// جلب التاريخ من POST
$date = $_POST['date'] ?? '';
if(!$date){
    echo json_encode(['status'=>'error','message'=>'التاريخ مطلوب']);
    exit;
}

// حذف الحجز
$stmt = $conn->prepare("DELETE FROM bookings WHERE booking_date=?");
$stmt->bind_param("s", $date);

if($stmt->execute()){
    echo json_encode(['status'=>'success']);
} else {
    echo json_encode(['status'=>'error','message'=>$stmt->error]);
}

$stmt->close();
$conn->close();
?>
