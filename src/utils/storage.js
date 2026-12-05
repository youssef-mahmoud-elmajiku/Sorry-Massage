// Storage engine with Server API sync (InfinityFree PHP) + IndexedDB / LocalStorage fallback
const DB_NAME = 'MemoriesLoveDB';
const DB_VERSION = 1;
const STORE_NAME = 'photos';
const LOCAL_STORAGE_KEY = 'memories_photos_backup';

export const DEFAULT_PHOTOS = [
  // Page 1 (3 photos)
  {
    id: 'p1_1',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
    caption: 'أول باقة ورد وضحكتكِ اللي نورت حياتي',
    date: 'أجمل البدايات'
  },
  {
    id: 'p1_2',
    url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80',
    caption: 'كل تفصيلة معاكي بتفضل محفورة في قلبي',
    date: 'لحظات دافية'
  },
  {
    id: 'p1_3',
    url: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=800&q=80',
    caption: 'ضحكتكِ هي أحلى حاجة في يومي',
    date: 'صوت الفرح'
  },

  // Page 2 (3 photos)
  {
    id: 'p2_1',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
    caption: 'أيام وسهرات وليالي اتمنيت ما تخلصش',
    date: 'تحت النجوم'
  },
  {
    id: 'p2_2',
    url: 'https://images.unsplash.com/photo-1513279922550-250c2129b13a?auto=format&fit=crop&w=800&q=80',
    caption: 'فنجان قهوة وكلام من القلب مع أطيب إنسانة',
    date: 'حديث الروح'
  },
  {
    id: 'p2_3',
    url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
    caption: 'وجودكِ جنبي بيخلي أي مكان جَنة',
    date: 'أمان ومحبة'
  },

  // Page 3 (3 photos)
  {
    id: 'p3_1',
    url: 'https://images.unsplash.com/photo-1494774157365-9e04c6720e47?auto=format&fit=crop&w=800&q=80',
    caption: 'كل سنة وإنتِ طيبة وفي قلبي دايماً منورة',
    date: 'عيد ميلادكِ الغالي'
  },
  {
    id: 'p3_2',
    url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
    caption: 'وعد مني إن الجاي هيكون أحلى وأجمل بكتير',
    date: 'عهد ومحبة'
  },
  {
    id: 'p3_3',
    url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=800&q=80',
    caption: 'ضحكة من قلبكِ تسوى الدنيا وما فيها',
    date: 'ابتسامة العمر'
  }
];

// Open IndexedDB
function openDB() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = () => resolve(null);
  });
}

// Get all photos (Try InfinityFree server API first, then IndexedDB)
export async function getPhotos() {
  // 1. Try server API
  try {
    const res = await fetch('api/photos.php', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        // If data is empty array, it means user cleared it or has no photos
        if (data.length > 0) {
          saveToLocalCache(data);
          return data;
        } else if (data.length === 0) {
          // If server explicitly returned empty array, check if we have custom upload
          return [];
        }
      }
    }
  } catch (err) {
    // Server API unavailable, continue to local storage
  }

  // 2. Try IndexedDB
  try {
    const db = await openDB();
    if (db) {
      const localResult = await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });

      if (localResult && Array.isArray(localResult) && localResult.length > 0) {
        return localResult;
      }
    }
  } catch (e) {
    console.warn('IndexedDB read error:', e);
  }

  // 3. Try LocalStorage
  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {}
  }

  return DEFAULT_PHOTOS;
}

// Helper to cache in IndexedDB
async function saveToLocalCache(photos) {
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      photos.forEach((p) => store.put(p));
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(photos));
    } catch (e) {}
  } catch (e) {}
}

// Save all photos (Sync to Server API + IndexedDB)
export async function savePhotos(photos) {
  // 1. Try sending to server API (InfinityFree)
  try {
    await fetch('api/photos.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(photos),
    });
  } catch (err) {
    console.warn('Server sync failed, saved locally:', err);
  }

  // 2. Save to local IndexedDB & LocalStorage
  await saveToLocalCache(photos);
  return true;
}

// Clear all photos completely
export async function clearAllPhotos() {
  await savePhotos([]);
  return [];
}

// Upload photo to InfinityFree server with compression
export async function uploadImageToServer(file) {
  // First compress the image
  const base64 = await fileToBase64(file);

  try {
    // Try sending to PHP upload script
    const res = await fetch('api/upload.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64 }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.url) {
        return data.url; // e.g. "uploads/memory_17312345_9999.jpg"
      }
    }
  } catch (err) {
    console.warn('Server upload failed, falling back to base64:', err);
  }

  // Fallback to base64 string
  return base64;
}

// Group photos into pages of 3
export function groupPhotosIntoPages(photos, perPage = 3) {
  if (!photos || photos.length === 0) return [];
  const pages = [];
  for (let i = 0; i < photos.length; i += perPage) {
    pages.push(photos.slice(i, i + perPage));
  }
  return pages;
}

// Memory-efficient compression of image File to Base64 (max width 1200px, 80% quality)
export function fileToBase64(file, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.80);

        // Memory cleanup
        canvas.width = 0;
        canvas.height = 0;
        img.src = '';

        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

// Reset photos to default
export async function resetPhotos() {
  await savePhotos(DEFAULT_PHOTOS);
  return DEFAULT_PHOTOS;
}
