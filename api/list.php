<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../includes/db.php';

$sql = "SELECT id, full_name, email, department, matric_number FROM student_records ORDER BY id DESC";
$res = $conn->query($sql);
$students = [];
if ($res) {
  while ($row = $res->fetch_assoc()) $students[] = $row;
  echo json_encode(["success"=>true, "students"=>$students]);
} else {
  http_response_code(500);
  echo json_encode(["success"=>false, "message"=>"Query failed"]);
}
$conn->close();
