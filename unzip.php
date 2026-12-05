<?php
/**
 * سكربت فك الضغط التلقائي الذكي لسيرفرات InfinityFree
 * Handles both Windows '\' and Linux '/' path formats
 */
header('Content-Type: text/html; charset=utf-8');

$zipFile = __DIR__ . '/infinityfree-htdocs.zip';

if (!file_exists($zipFile)) {
    $foundZips = glob(__DIR__ . '/*.zip');
    if (!empty($foundZips)) {
        $zipFile = $foundZips[0];
    }
}

$extracted = false;
$error = '';
$fileList = [];
$selfDeleted = false;

if (isset($_POST['action'])) {
    if ($_POST['action'] === 'extract') {
        if (!class_exists('ZipArchive')) {
            $error = 'مكتبة ZipArchive غير مفعلة على السيرفر.';
        } elseif (!file_exists($zipFile)) {
            $error = 'لم يتم العثور على الملف المضغوط: ' . basename($zipFile);
        } else {
            $zip = new ZipArchive();
            if ($zip->open($zipFile) === TRUE) {
                // Extract file by file and ensure Unix paths
                for ($i = 0; $i < $zip->numFiles; $i++) {
                    $rawName = $zip->getNameIndex($i);
                    // Convert any Windows '\' to Unix '/'
                    $cleanName = str_replace('\\', '/', $rawName);
                    $targetPath = __DIR__ . '/' . $cleanName;
                    
                    if (substr($cleanName, -1) === '/') {
                        // Directory
                        if (!is_dir($targetPath)) {
                            @mkdir($targetPath, 0755, true);
                        }
                    } else {
                        // File
                        $dir = dirname($targetPath);
                        if (!is_dir($dir)) {
                            @mkdir($dir, 0755, true);
                        }
                        $content = $zip->getFromIndex($i);
                        file_put_contents($targetPath, $content);
                    }
                    $fileList[] = $cleanName;
                }
                $zip->close();
                $extracted = true;

                // Ensure data and uploads directories exist with proper permissions
                if (!is_dir(__DIR__ . '/uploads')) {
                    @mkdir(__DIR__ . '/uploads', 0755, true);
                }
                if (!is_dir(__DIR__ . '/data')) {
                    @mkdir(__DIR__ . '/data', 0755, true);
                }

                // Delete any old broken flat files with '\' in their names
                foreach (scandir(__DIR__) as $oldFile) {
                    if (strpos($oldFile, '\\') !== false) {
                        @unlink(__DIR__ . '/' . $oldFile);
                    }
                }
            } else {
                $error = 'تعذر فتح وقراءة الملف المضغوط.';
            }
        }
    } elseif ($_POST['action'] === 'cleanup') {
        if (file_exists($zipFile)) {
            @unlink($zipFile);
        }
        @unlink(__FILE__);
        $selfDeleted = true;
    }
}
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>فك ضغط ملفات الموقع | InfinityFree Unzip</title>
    <style>
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Cairo", sans-serif; }
        body {
            background: #0f050b;
            color: #fdf2f8;
            margin: 0;
            padding: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .card {
            background: #1b0a14;
            border: 2px solid rgba(245, 158, 11, 0.4);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.8), 0 0 30px rgba(225, 29, 72, 0.2);
            border-radius: 24px;
            max-width: 550px;
            width: 100%;
            padding: 32px;
            text-align: center;
        }
        .icon { font-size: 48px; margin-bottom: 12px; display: inline-block; }
        h1 { color: #fce7f3; margin: 0 0 8px 0; font-size: 24px; }
        p { color: #fbcfe8; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0; }
        .btn {
            display: inline-block;
            width: 100%;
            padding: 14px 20px;
            border-radius: 14px;
            border: none;
            background: linear-gradient(135deg, #e11d48, #d97706);
            color: white;
            font-weight: bold;
            font-size: 15px;
            cursor: pointer;
            transition: all 0.3s;
            text-decoration: none;
            margin-bottom: 10px;
        }
        .btn:hover { filter: brightness(1.15); transform: translateY(-2px); }
        .btn-outline { background: transparent; border: 1px solid rgba(244, 63, 94, 0.4); color: #f43f5e; }
        .btn-outline:hover { background: rgba(244, 63, 94, 0.1); color: #fda4af; }
        .alert-success { background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; color: #6ee7b7; padding: 14px; border-radius: 12px; margin-bottom: 20px; font-size: 14px; }
        .alert-error { background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #fca5a5; padding: 14px; border-radius: 12px; margin-bottom: 20px; font-size: 14px; }
        .files-box { background: #000; border: 1px solid #333; border-radius: 12px; max-height: 160px; overflow-y: auto; text-align: left; direction: ltr; padding: 10px; font-size: 11px; font-family: monospace; color: #a7f3d0; margin-bottom: 20px; }
    </style>
</head>
<body>

<div class="card">
    <div class="icon">📦</div>
    <div style="display:inline-block; background:rgba(245,158,11,0.2); color:#fbbf24; border:1px solid rgba(245,158,11,0.4); padding:4px 10px; border-radius:20px; font-size:12px; margin-bottom:15px;">Smart Unix Extractor</div>
    <h1>أداة فك ضغط ملفات الموقع</h1>
    
    <?php if ($selfDeleted): ?>
        <div class="alert-success">
            ✅ تم تنظيف وحذف ملف فك الضغط والملف المضغوط بنجاح.
        </div>
        <a href="index.html" class="btn">الانتقال إلى كتاب الذكريات ❯</a>
    <?php elseif ($extracted): ?>
        <div class="alert-success">
            🎉 <strong>تم فك ضغط جميع الملفات وإنشاء المجلدات بنجاح!</strong><br>
            الموقع الآن جاهز وشغال بالكامل على استضافتك.
        </div>

        <?php if (!empty($fileList)): ?>
            <p style="text-align: right; font-size: 12px; margin-bottom: 5px;">تم استخراج المجلدات والملفات الآتية بشكل سليم:</p>
            <div class="files-box">
                <?php foreach ($fileList as $f): ?>
                    <div>✓ <?php echo htmlspecialchars($f); ?></div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <a href="index.html" class="btn">فتح كتاب الذكريات الآن 💖</a>

        <form method="POST">
            <input type="hidden" name="action" value="cleanup">
            <button type="submit" class="btn btn-outline">حذف ملف الـ ZIP وملف unzip.php تلقائياً</button>
        </form>
    <?php else: ?>
        <?php if ($error): ?>
            <div class="alert-error">
                ❌ <?php echo htmlspecialchars($error); ?>
            </div>
        <?php endif; ?>

        <p>
            الملف المستهدف: <br>
            <strong style="color: #fbbf24;"><?php echo file_exists($zipFile) ? basename($zipFile) . ' (' . round(filesize($zipFile)/1024, 1) . ' KB)' : 'الملف غير موجود!'; ?></strong>
        </p>

        <?php if (file_exists($zipFile)): ?>
            <form method="POST">
                <input type="hidden" name="action" value="extract">
                <button type="submit" class="btn">بدء فك الضغط وإنشاء المجلدات الآن 🚀</button>
            </form>
        <?php else: ?>
            <div class="alert-error">
                يرجى التأكد من رفع ملف <code>infinityfree-htdocs.zip</code> بجوار هذا الملف داخل مجلد <code>htdocs</code>.
            </div>
        <?php endif; ?>
    <?php endif; ?>
</div>

</body>
</html>
