<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../includes/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? intval($input['id']) : 0;
if ($id <= 0) {
  http_response_code(400);
  echo json_encode(["success"=>false,"message"=>"Invalid ID"]);
  exit;
}

$stmt = $conn->prepare("DELETE FROM student_records WHERE id = ?");
$stmt->bind_param("i", $id);
$ok = $stmt->execute();
if ($ok && $stmt->affected_rows > 0) {
  echo json_encode(["success"=>true]);
} else {
  http_response_code(404);
  echo json_encode(["success"=>false,"message"=>"Record not found"]);
}
$stmt->close();
$conn->close();
