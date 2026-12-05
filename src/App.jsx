import React, { useState, useEffect } from 'react';
import FloatingPetals from './components/FloatingPetals';
import SoundBar from './components/SoundBar';
import BookCover from './components/BookCover';
import ApologyChapter from './components/ApologyChapter';
import PhotoAlbum from './components/PhotoAlbum';
import FinalMessage from './components/FinalMessage';
import AdminPanel from './components/AdminPanel';
import { getPhotos, groupPhotosIntoPages } from './utils/storage';

export default function App() {
  // Navigation states: 'COVER' | 'APOLOGY' | 'ALBUM' | 'FINAL' | 'ADMIN'
  const [currentStep, setCurrentStep] = useState('COVER');
  const [userName, setUserName] = useState('أمينة');
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load photos from IndexedDB/localStorage
  useEffect(() => {
    async function initPhotos() {
      try {
        const loaded = await getPhotos();
        setPhotos(loaded);
      } catch (err) {
        console.warn('Failed loading photos', err);
      } finally {
        setIsLoading(false);
      }
    }
    initPhotos();

    // Check if URL hash is #admin or #upload
    if (window.location.hash === '#admin' || window.location.hash === '#upload') {
      setCurrentStep('ADMIN');
    }

    const handleHashChange = () => {
      if (window.location.hash === '#admin' || window.location.hash === '#upload') {
        setCurrentStep('ADMIN');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Split photos into pages of 3
  const albumPages = groupPhotosIntoPages(photos, 3);

  // Handlers
  const handleUnlockCover = (enteredName) => {
    setUserName(enteredName);
    setCurrentStep('APOLOGY');
  };

  const handleNextToAlbum = () => {
    setCurrentStep('ALBUM');
  };

  const handleFinishAlbum = () => {
    setCurrentStep('FINAL');
  };

  const handleRestart = () => {
    setCurrentStep('COVER');
  };

  const handleOpenAdmin = () => {
    window.location.hash = '#admin';
    setCurrentStep('ADMIN');
  };

  const handleCloseAdmin = () => {
    window.location.hash = '';
    setCurrentStep('COVER');
  };

  const handlePreviewBook = () => {
    window.location.hash = '';
    setCurrentStep('ALBUM');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0d040a] flex items-center justify-center text-rose-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <span className="font-amiri text-lg">جاري تجهيز كتاب الذكريات...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0c0409] text-rose-100 flex flex-col justify-between overflow-x-hidden">
      {/* Floating Rose Petals & Ambient Background */}
      <FloatingPetals />

      {/* Persistent Audio and Navigation Bar */}
      <SoundBar onOpenAdmin={handleOpenAdmin} />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center pt-16 pb-10">
        {currentStep === 'COVER' && (
          <BookCover onUnlock={handleUnlockCover} />
        )}

        {currentStep === 'APOLOGY' && (
          <ApologyChapter
            userName={userName}
            onNext={handleNextToAlbum}
          />
        )}

        {currentStep === 'ALBUM' && (
          <PhotoAlbum
            pages={albumPages}
            onFinish={handleFinishAlbum}
            onBackToApology={() => setCurrentStep('APOLOGY')}
          />
        )}

        {currentStep === 'FINAL' && (
          <FinalMessage onRestart={handleRestart} />
        )}

        {currentStep === 'ADMIN' && (
          <AdminPanel
            photos={photos}
            setPhotos={setPhotos}
            onClose={handleCloseAdmin}
            onPreviewBook={handlePreviewBook}
          />
        )}
      </main>

      {/* Romantic Footer */}
      <footer className="relative z-10 py-3 text-center text-xs text-rose-400/40 border-t border-rose-950/30">
        <p className="font-cairo">
          Memories Never To Be Forgotten • صُنعت بكل حب واعتذار لأمينة ❤️
        </p>
      </footer>
    </div>
  );
}
