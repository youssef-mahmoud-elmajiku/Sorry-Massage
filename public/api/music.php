<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$musicFile = $uploadDir . 'background_song.mp3';

// GET: Check if custom song exists
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($musicFile)) {
        echo json_encode([
            'exists' => true,
            'url' => 'uploads/background_song.mp3'
        ]);
    } else {
        echo json_encode([
            'exists' => false,
            'url' => null
        ]);
    }
    exit();
}

// POST: Upload custom MP3 song
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!empty($_FILES['music'])) {
        $file = $_FILES['music'];
        if ($file['error'] === UPLOAD_ERR_OK) {
            if (move_uploaded_file($file['tmp_name'], $musicFile)) {
                echo json_encode([
                    'success' => true,
                    'url' => 'uploads/background_song.mp3'
                ]);
                exit();
            }
        }
    }

    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Music upload failed']);
    exit();
}
?>

