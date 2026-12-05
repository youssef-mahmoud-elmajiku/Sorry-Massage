<?php
/**
 * أداة تصحيح مسارات المجلدات التلقائية لسيرفر InfinityFree
 * Fixes Windows backslash '\' filenames to real Linux directories '/'
 */
header('Content-Type: text/html; charset=utf-8');

$dir = __DIR__;
$files = scandir($dir);
$fixed = [];
$errors = [];

// 1. Check for files with backslashes and fix them
foreach ($files as $file) {
    if (strpos($file, '\\') !== false) {
        $cleanPath = str_replace('\\', '/', $file);
        $targetDir = dirname($dir . '/' . $cleanPath);
        
        if (!is_dir($targetDir)) {
            mkdir($targetDir, 0755, true);
        }
        
        $oldPath = $dir . '/' . $file;
        $newPath = $dir . '/' . $cleanPath;
        
        if (rename($oldPath, $newPath)) {
            $fixed[] = "تم تحويل: <code>$file</code> إلى مجلد حقيقي: <code>$cleanPath</code>";
        } else {
            $errors[] = "تعذر تعديل: $file";
        }
    }
}

// 2. Ensure essential directories exist
$requiredDirs = ['api', 'assets', 'data', 'uploads'];
foreach ($requiredDirs as $d) {
    if (!is_dir($dir . '/' . $d)) {
        mkdir($dir . '/' . $d, 0755, true);
        $fixed[] = "تم إنشاء المجلد المطلوب: <code>$d/</code>";
    }
}

// Check if cleanup requested
if (isset($_GET['cleanup'])) {
    @unlink(__FILE__);
    header('Location: index.html');
    exit();
}
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>إصلاح مسارات الملفات | Fix File Paths</title>
    <style>
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Cairo", sans-serif; }
        body {
            background: #0d040a;
            color: #fdf2f8;
            margin: 0;
            padding: 25px;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .card {
            background: #1c0a15;
            border: 2px solid rgba(245, 158, 11, 0.5);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.9);
            border-radius: 24px;
            max-width: 580px;
            width: 100%;
            padding: 32px;
            text-align: center;
        }
        h1 { color: #fce7f3; font-size: 24px; margin-bottom: 12px; }
        p { color: #fbcfe8; font-size: 14px; line-height: 1.6; }
        .list {
            background: #000;
            border: 1px solid #333;
            border-radius: 14px;
            padding: 15px;
            text-align: right;
            max-height: 220px;
            overflow-y: auto;
            font-size: 13px;
            margin: 20px 0;
            color: #a7f3d0;
            direction: ltr;
        }
        .list code { color: #fbbf24; font-weight: bold; }
        .btn {
            display: inline-block;
            width: 100%;
            padding: 14px 20px;
            border-radius: 14px;
            background: linear-gradient(135deg, #e11d48, #d97706);
            color: white;
            font-weight: bold;
            font-size: 15px;
            text-decoration: none;
            margin-top: 10px;
            transition: all 0.3s;
        }
        .btn:hover { filter: brightness(1.15); transform: translateY(-2px); }
        .success-badge {
            display: inline-block;
            background: rgba(16, 185, 129, 0.2);
            color: #34d399;
            border: 1px solid #10b981;
            padding: 5px 14px;
            border-radius: 20px;
            font-size: 13px;
            margin-bottom: 15px;
        }
    </style>
</head>
<body>

<div class="card">
    <div style="font-size: 48px; margin-bottom: 10px;">🛠️</div>
    <div class="success-badge">تم فحص وتصحيح المجلدات</div>
    <h1>تم تصحيح المسارات وإنشاء المجلدات بنجاح!</h1>
    <p>
        تم تحويل جميع الملفات التي كانت تحتوي على شرطة مائلة معكوسة (<code>\</code>) إلى مجلدات حقيقية يفهمها سيرفر لينكس (<code>/</code>).
    </p>

    <?php if (!empty($fixed)): ?>
        <div class="list">
            <?php foreach ($fixed as $item): ?>
                <div>✓ <?php echo $item; ?></div>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <div class="list" style="text-align: center; color: #fbbf24;">
            جميع الملفات والمجلدات سليمة ومضبوطة بالفعل ولا يوجد أخطاء مسارات!
        </div>
    <?php endif; ?>

    <a href="index.html" class="btn">فتح موقع كتاب الذكريات الآن 💖</a>
    <a href="?cleanup=1" class="btn" style="background: transparent; border: 1px solid #e11d48; color: #fda4af;">حذف أداة fix.php والانتقال للموقع</a>
</div>

</body>
</html>

