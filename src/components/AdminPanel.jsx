import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Image as ImageIcon, Trash2, ArrowUp, ArrowDown, 
  Plus, Save, RefreshCw, Eye, Download, FileUp, Sparkles, 
  Check, AlertCircle, BookOpen, Layers, Lock, KeyRound, Server,
  CheckCircle2, XCircle, Pause, Play, AlertTriangle
} from 'lucide-react';
import { uploadImageToServer, savePhotos, resetPhotos, clearAllPhotos } from '../utils/storage';

export default function AdminPanel({ photos, setPhotos, onClose, onPreviewBook }) {
  // Admin PIN Protection (Default PIN: 1234)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('admin_authenticated') === 'true';
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Upload configuration
  const [replaceOldPhotos, setReplaceOldPhotos] = useState(true); // Default to replacing old photos!

  // Upload Progress State (Supports 300+ photos!)
  const [uploadProgress, setUploadProgress] = useState({
    active: false,
    current: 0,
    total: 0,
    percent: 0,
    successCount: 0,
    failCount: 0,
    currentFileName: '',
    cancelled: false
  });

  const [newCaption, setNewCaption] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'add_url' | 'backup'
  const [serverOnline, setServerOnline] = useState(null);

  const fileInputRef = useRef(null);
  const backupInputRef = useRef(null);
  const cancelUploadRef = useRef(false);

  // Check InfinityFree PHP API connectivity
  useEffect(() => {
    fetch('api/photos.php', { cache: 'no-store' })
      .then((res) => {
        setServerOnline(res.ok);
      })
      .catch(() => {
        setServerOnline(false);
      });
  }, []);

  // Handle PIN unlock
  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === '1234' || pinInput.trim() === 'amina' || pinInput.trim() === '2024') {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_authenticated', 'true');
      setPinError('');
    } else {
      setPinError('رمز الدخول غير صحيح (الرمز الافتراضي: 1234)');
    }
  };

  // High Performance Batch Uploader (Engineered for 300+ photos with live progress counter)
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    cancelUploadRef.current = false;

    // Reset progress
    setUploadProgress({
      active: true,
      current: 0,
      total: files.length,
      percent: 0,
      successCount: 0,
      failCount: 0,
      currentFileName: files[0]?.name || '',
      cancelled: false
    });

    // Start with empty array if replaceOldPhotos is checked, otherwise keep existing
    let currentCollection = replaceOldPhotos ? [] : [...photos];
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < files.length; i++) {
      if (cancelUploadRef.current) {
        break;
      }

      const file = files[i];
      const currentNum = i + 1;
      const percent = Math.round((currentNum / files.length) * 100);

      setUploadProgress(prev => ({
        ...prev,
        current: currentNum,
        percent: percent,
        currentFileName: file.name
      }));

      try {
        // Upload single compressed image to InfinityFree server
        const serverUrl = await uploadImageToServer(file);

        currentCollection.push({
          id: `memory_${Date.now()}_${i}`,
          url: serverUrl,
          caption: `ذكرى غالية #${currentCollection.length + 1}`,
          date: 'لحظات لا تُنسى',
        });

        successCount++;
        setUploadProgress(prev => ({ ...prev, successCount }));

        // Periodically save every 5 photos or at the very end
        if (currentNum % 5 === 0 || currentNum === files.length) {
          setPhotos([...currentCollection]);
          await savePhotos(currentCollection);
        }
      } catch (err) {
        console.warn(`Failed uploading file ${file.name}:`, err);
        failCount++;
        setUploadProgress(prev => ({ ...prev, failCount }));
      }
    }

    // Final save of all photos
    setPhotos([...currentCollection]);
    await savePhotos(currentCollection);
    triggerSaveNotice();

    // Finish progress after short delay
    setTimeout(() => {
      setUploadProgress(prev => ({ ...prev, active: false }));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 1500);
  };

  const handleCancelUpload = () => {
    if (window.confirm('هل تريد إيقاف عملية الرفع الآن؟ سيتم الاحتفاظ بالصور التي تم رفعها بالفعل.')) {
      cancelUploadRef.current = true;
      setUploadProgress(prev => ({ ...prev, cancelled: true, active: false }));
    }
  };

  // Wipe all photos completely
  const handleClearAll = async () => {
    if (window.confirm('⚠️ هل أنت متأكد من مسح جميع الصور الحالية في الألبوم والبدء من جديد؟')) {
      const empty = await clearAllPhotos();
      setPhotos(empty);
      triggerSaveNotice();
    }
  };

  // Add photo via direct URL
  const handleAddUrl = async (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;

    const newPhoto = {
      id: `url_${Date.now()}`,
      url: newUrl.trim(),
      caption: newCaption.trim() || `ذكرى رقم ${photos.length + 1}`,
      date: newDate.trim() || 'لحظة لا تُنسى',
    };

    const updated = replaceOldPhotos ? [newPhoto] : [...photos, newPhoto];
    setPhotos(updated);
    await savePhotos(updated);
    setNewUrl('');
    setNewCaption('');
    setNewDate('');
    triggerSaveNotice();
    setActiveTab('list');
  };

  // Delete single photo
  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الصورة؟')) {
      const updated = photos.filter((p) => p.id !== id);
      setPhotos(updated);
      await savePhotos(updated);
      triggerSaveNotice();
    }
  };

  // Move photo up
  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const updated = [...photos];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    setPhotos(updated);
    await savePhotos(updated);
  };

  // Move photo down
  const handleMoveDown = async (index) => {
    if (index === photos.length - 1) return;
    const updated = [...photos];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    setPhotos(updated);
    await savePhotos(updated);
  };

  // Update caption
  const handleUpdateCaption = async (id, caption) => {
    const updated = photos.map((p) => (p.id === id ? { ...p, caption } : p));
    setPhotos(updated);
    await savePhotos(updated);
  };

  // Update date
  const handleUpdateDate = async (id, date) => {
    const updated = photos.map((p) => (p.id === id ? { ...p, date } : p));
    setPhotos(updated);
    await savePhotos(updated);
  };

  // Reset to default
  const handleReset = async () => {
    if (window.confirm('هل ترغب في استعادة الصور الافتراضية التجريبية الأصلية؟')) {
      const def = await resetPhotos();
      setPhotos(def);
      triggerSaveNotice();
    }
  };

  // Download Backup JSON
  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(photos, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `memories_album_backup_${Date.now()}.json`);
    dlAnchorElem.click();
  };

  // Import Backup JSON
  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed)) {
          setPhotos(parsed);
          await savePhotos(parsed);
          alert('تم استيراد نسخة الألبوم وحفظها على السيرفر بنجاح!');
          triggerSaveNotice();
        } else {
          alert('ملف النسخة الاحتياطية غير صالح.');
        }
      } catch (err) {
        alert('حدث خطأ أثناء قراءة الملف.');
      }
    };
    reader.readAsText(file);
  };

  const triggerSaveNotice = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  // If not authenticated, show PIN Screen
  if (!isAuthenticated) {
    return (
      <div className="relative z-30 w-full max-w-md mx-auto px-4 py-12">
        <div className="p-8 rounded-3xl bg-stone-900/90 border border-amber-500/40 shadow-2xl backdrop-blur-md text-center">
          <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mx-auto mb-4 text-amber-300">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="font-amiri text-2xl font-bold gold-text mb-1">
            لوحة إدارة ورفع الصور
          </h2>
          <p className="font-cairo text-xs text-stone-400 mb-6">
            هذه الصفحة مخصصة لك فقط لرفع صور الألبوم وإدارتها بأمان.
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-right text-xs text-amber-200/80 mb-1 font-semibold">
                أدخل رمز المرور السري:
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="رمز PIN (الافتراضي: 1234)"
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-stone-700 text-center text-lg tracking-widest text-white focus:border-amber-400 focus:outline-none"
                  autoFocus
                />
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
              </div>
            </div>

            {pinError && (
              <p className="text-xs text-rose-400 font-medium">{pinError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 text-white font-cairo font-bold text-sm hover:brightness-110 shadow-lg cursor-pointer"
            >
              دخول لوحة التحكم
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs text-stone-400 hover:text-stone-200"
            >
              الرجوع إلى كتاب الذكريات
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(photos.length / 3);

  return (
    <div className="relative z-30 w-full max-w-5xl mx-auto px-4 py-8">
      {/* Real-time Upload Progress Modal (For 300+ photos) */}
      {uploadProgress.active && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-stone-900 border-2 border-amber-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center mx-auto text-amber-300">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>

            <div>
              <h3 className="font-amiri text-2xl font-bold gold-text">
                جاري رفع الصور إلى السيرفر...
              </h3>
              <p className="font-cairo text-sm text-stone-300 mt-1">
                جاري معالجة وحفظ الصور (3 صور لكل صفحة)
              </p>
            </div>

            {/* Counter Badge */}
            <div className="p-4 rounded-2xl bg-black/60 border border-stone-800 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="text-amber-300">
                  صورة رقم {uploadProgress.current} من أصل {uploadProgress.total}
                </span>
                <span className="text-rose-400 font-mono text-base">
                  {uploadProgress.percent}%
                </span>
              </div>

              {/* Animated Progress Bar */}
              <div className="w-full h-3.5 bg-stone-800 rounded-full overflow-hidden p-0.5 border border-stone-700">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-amber-400 rounded-full transition-all duration-200"
                  style={{ width: `${uploadProgress.percent}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-stone-800/80">
                <div className="text-emerald-400 font-semibold">
                  ✓ تم بنجاح: {uploadProgress.successCount}
                </div>
                <div className="text-stone-400">
                  المتبقي: {Math.max(0, uploadProgress.total - uploadProgress.current)}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-stone-400">
              ⚠️ يرجى عدم إغلاق هذه الصفحة حتى يكتمل الرفع بالكامل.
            </p>

            <button
              onClick={handleCancelUpload}
              className="px-5 py-2 rounded-xl bg-stone-800 hover:bg-rose-950 text-stone-300 hover:text-rose-200 text-xs border border-stone-700 transition-colors"
            >
              إلغاء المتبقي والاحتفاظ بما تم رفعه
            </button>
          </div>
        </div>
      )}

      {/* Main Header Container */}
      <div className="rounded-2xl bg-stone-900/90 border border-amber-500/40 p-5 sm:p-7 shadow-2xl backdrop-blur-md mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
                📸
              </span>
              <h2 className="font-amiri text-2xl sm:text-3xl font-bold gold-text">
                موقع رفع الصور المباشر (يدعم حتى 500+ صورة)
              </h2>
            </div>
            <p className="font-cairo text-xs sm:text-sm text-stone-400 mt-1">
              ارفع صوركِ دفعة واحدة وسيتم إظهار عداد الرفع المباشر وتقسيمها تلقائياً (3 صور في كل صفحة).
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onPreviewBook}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-cairo font-bold text-xs sm:text-sm hover:brightness-110 shadow-lg cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>معاينة الكتاب كما تراه أمينة</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 font-cairo text-xs sm:text-sm hover:bg-stone-700 cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>

        {/* Server Status & Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
          <div className="p-3 rounded-xl bg-black/40 border border-stone-800 text-center">
            <span className="block text-2xl font-bold text-amber-400">{photos.length}</span>
            <span className="text-xs text-stone-400 font-cairo">إجمالي الصور الحالية</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-stone-800 text-center">
            <span className="block text-2xl font-bold text-rose-400">{totalPages}</span>
            <span className="text-xs text-stone-400 font-cairo">عدد صفحات الكتاب</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-stone-800 text-center">
            <span className="block text-xl font-bold text-emerald-400">3 صور</span>
            <span className="text-xs text-stone-400 font-cairo">في كل صفحة تلقائياً</span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-stone-800 text-center">
            <span className="flex items-center justify-center gap-1.5 text-xs font-bold mt-1">
              <span className={`w-2.5 h-2.5 rounded-full ${serverOnline ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
              <span className={serverOnline ? 'text-emerald-400' : 'text-amber-400'}>
                {serverOnline ? 'متصل بالسيرفر' : 'محلي (IndexedDB)'}
              </span>
            </span>
            <span className="text-[11px] text-stone-400 font-cairo mt-1 block">حالة التخزين</span>
          </div>
        </div>

        {/* Upload Mode Selector (Replace Old Photos vs Append) */}
        <div className="my-4 p-4 rounded-xl bg-black/40 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={replaceOldPhotos}
              onChange={(e) => setReplaceOldPhotos(e.target.checked)}
              className="w-5 h-5 accent-rose-600 rounded cursor-pointer"
            />
            <div>
              <span className="font-cairo font-bold text-sm text-amber-200">
                استبدال الألبوم بالكامل (مسح الصور القديمة واعتماد الصور الجديدة فقط)
              </span>
              <p className="text-[11px] text-stone-400">
                {replaceOldPhotos
                  ? '✓ مفعّل: الصور الجديدة التي سترفعها ستكون هي الوحيدة الموجودة في الكتاب.'
                  : 'غير مفعّل: سيتم إضافة الصور الجديدة إلى نهاية الصور القديمة.'}
              </p>
            </div>
          </label>

          {/* Quick Clear Button */}
          {photos.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3.5 py-2 rounded-xl bg-rose-950/70 border border-rose-700/50 hover:bg-rose-900 text-rose-200 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح كل الصور القديمة الآن</span>
            </button>
          )}
        </div>

        {/* Quick Uploader Dropzone */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-950/30 via-black/40 to-amber-950/20 border-2 border-dashed border-amber-500/50 hover:border-amber-400 text-center transition-all">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            multiple
            accept="image/*"
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Upload className="w-8 h-8 animate-bounce" />
            </div>

            <div>
              <h3 className="font-cairo text-base sm:text-lg font-bold text-rose-100">
                اضغط هنا لاختيار الصور من هاتفكِ أو جهازكِ (يدعم حتى 300+ صورة دفعة واحدة)
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                سيظهر لك عداد حي يوضح رقم الصورة التي يتم رفعها والنسبة المئوية بدقة
              </p>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadProgress.active}
              className="mt-2 flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-600 via-rose-600 to-amber-600 text-white font-cairo font-bold text-base hover:brightness-110 shadow-xl cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>اختيار ورفع الصور الآن</span>
            </button>
          </div>
        </div>

        {/* Save confirmation toast */}
        {saveSuccess && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-sm flex items-center justify-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>تم حفظ التعديلات على السيرفر بنجاح!</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'list'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-stone-900/60 text-stone-400 hover:text-stone-200'
          }`}
        >
          ترتيب وتعديل الصور في الألبوم ({photos.length})
        </button>
        <button
          onClick={() => setActiveTab('add_url')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'add_url'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-stone-900/60 text-stone-400 hover:text-stone-200'
          }`}
        >
          إضافة صورة برابط مباشر (URL)
        </button>
        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'backup'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-stone-900/60 text-stone-400 hover:text-stone-200'
          }`}
        >
          نسخ احتياطي واستعادة
        </button>
      </div>

      {/* Tab 1: Manage & Reorder Photos */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          {photos.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-stone-900/60 border border-stone-800">
              <ImageIcon className="w-12 h-12 text-stone-600 mx-auto mb-3" />
              <p className="font-cairo text-stone-300 font-semibold text-base">الألبوم فارغ حالياً.</p>
              <p className="font-cairo text-xs text-stone-500 mt-1">اضغط على زر الرفع أعلاه لرفع صوركِ الخاصة الجديدة لتظهر وحدها في الكتاب.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {photos.map((photo, index) => {
                const pageNumber = Math.floor(index / 3) + 1;
                const posInPage = (index % 3) + 1;

                return (
                  <div
                    key={photo.id || index}
                    className="p-3.5 rounded-2xl bg-stone-900/80 border border-stone-800 hover:border-amber-500/40 transition-all flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2.5 py-1 rounded-md bg-stone-800 text-amber-300 font-semibold">
                        صفحة {pageNumber} (صورة {posInPage} من 3)
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          title="تقديم لأعلى"
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-30 text-stone-300"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveDown(index)}
                          disabled={index === photos.length - 1}
                          title="تأخير لأسفل"
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-30 text-stone-300"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(photo.id)}
                          title="حذف الصورة"
                          className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {/* Thumbnail */}
                      <div className="w-24 h-24 rounded-xl overflow-hidden bg-black shrink-0 border border-stone-700">
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      {/* Details Edit */}
                      <div className="flex-1 space-y-2">
                        <div>
                          <label className="block text-[11px] text-stone-400 mb-0.5">
                            العبارة المكتوبة أسفل الصورة:
                          </label>
                          <input
                            type="text"
                            value={photo.caption || ''}
                            onChange={(e) => handleUpdateCaption(photo.id, e.target.value)}
                            placeholder="اكتب تعليقاً جميلاً..."
                            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-stone-700 text-xs text-rose-100 focus:border-amber-400 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-stone-400 mb-0.5">
                            التاريخ أو التاج (مثال: عيد ميلادكِ، أجمل يوم):
                          </label>
                          <input
                            type="text"
                            value={photo.date || ''}
                            onChange={(e) => handleUpdateDate(photo.id, e.target.value)}
                            placeholder="لحظات خاصة..."
                            className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-stone-700 text-xs text-rose-100 focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Add via URL */}
      {activeTab === 'add_url' && (
        <form onSubmit={handleAddUrl} className="p-6 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-4 max-w-xl mx-auto">
          <h3 className="font-cairo text-base font-bold text-amber-300">
            إضافة صورة من رابط إنترنت مباشر
          </h3>

          <div>
            <label className="block text-xs text-stone-300 mb-1">رابط الصورة المباشر (URL):</label>
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-stone-700 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-stone-300 mb-1">التعليق أسفل الصورة:</label>
            <input
              type="text"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="مثال: ضحكتكِ اللي بتنور حياتي"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-stone-700 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-stone-300 mb-1">المناسبة أو التاريخ:</label>
            <input
              type="text"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              placeholder="مثال: نوفمبر 2024"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-stone-700 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 text-white font-cairo font-bold text-sm hover:brightness-110 shadow-lg cursor-pointer"
          >
            إضافة الصورة وحفظها على السيرفر
          </button>
        </form>
      )}

      {/* Tab 3: Backup & Reset */}
      {activeTab === 'backup' && (
        <div className="p-6 rounded-2xl bg-stone-900/80 border border-stone-800 space-y-5 max-w-xl mx-auto">
          <div>
            <h3 className="font-cairo text-base font-bold text-amber-300 mb-1">
              النسخ الاحتياطي ونقل الألبوم
            </h3>
            <p className="text-xs text-stone-400">
              يمكنكِ تنزيل ملف يحتوي على كل صوركِ وتعليقاتكِ لنقلها أو الاحتفاظ بها.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleExportBackup}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 hover:bg-stone-700 text-stone-200 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              <span>تنزيل نسخة احتياطية (JSON)</span>
            </button>

            <button
              onClick={() => backupInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 hover:bg-stone-700 text-stone-200 text-xs font-semibold cursor-pointer"
            >
              <FileUp className="w-4 h-4 text-emerald-300" />
              <span>استيراد نسخة سابقة</span>
            </button>
            <input
              type="file"
              ref={backupInputRef}
              onChange={handleImportBackup}
              accept=".json"
              className="hidden"
            />
          </div>

          <div className="pt-4 border-t border-stone-800">
            <button
              onClick={handleReset}
              className="w-full py-2.5 rounded-xl bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-900 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>استعادة الصور الافتراضية التجريبية (إعادة الضبط)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
