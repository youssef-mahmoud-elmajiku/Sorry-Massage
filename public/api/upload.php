<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// 1. Multipart form file upload
if (!empty($_FILES['photo'])) {
    $file = $_FILES['photo'];
    if ($file['error'] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (!in_array($ext, $allowed)) {
            $ext = 'jpg';
        }
        $filename = 'memory_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
        $target = $uploadDir . $filename;

        if (move_uploaded_file($file['tmp_name'], $target)) {
            echo json_encode([
                'success' => true,
                'url' => 'uploads/' . $filename
            ]);
            exit();
        }
    }
}

// 2. Base64 JSON upload
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);

if ($input && !empty($input['image'])) {
    $imageData = $input['image'];
    $ext = 'jpg';

    if (preg_match('/^data:image\/(\w+);base64,/', $imageData, $type)) {
        $ext = strtolower($type[1]);
        if ($ext === 'jpeg') $ext = 'jpg';
        $imageData = substr($imageData, strpos($imageData, ',') + 1);
    }

    $decoded = base64_decode($imageData);
    if ($decoded !== false) {
        $filename = 'memory_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
        $target = $uploadDir . $filename;

        if (file_put_contents($target, $decoded) !== false) {
            echo json_encode([
                'success' => true,
                'url' => 'uploads/' . $filename
            ]);
            exit();
        }
    }
}

http_response_code(400);
echo json_encode([
    'success' => false,
    'error' => 'No valid image received or upload failed'
]);
?>

