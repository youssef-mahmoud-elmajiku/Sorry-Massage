import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Sparkles, Heart, Maximize2, X, Image as ImageIcon, ChevronsRight, ChevronsLeft } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function PhotoAlbum({ pages, onFinish, onBackToApology }) {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [jumpInput, setJumpInput] = useState('');
  const [showJumpModal, setShowJumpModal] = useState(false);

  const totalPages = pages.length;
  const currentPhotos = pages[currentPage] || [];

  const handleNextPage = () => {
    sounds.playPageTurn();
    if (currentPage < totalPages - 1) {
      setDirection(1);
      setCurrentPage((prev) => prev + 1);
    } else {
      onFinish();
    }
  };

  const handlePrevPage = () => {
    sounds.playPageTurn();
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((prev) => prev - 1);
    } else {
      onBackToApology();
    }
  };

  const goToPage = (pageIdx) => {
    if (pageIdx >= 0 && pageIdx < totalPages) {
      sounds.playPageTurn();
      setDirection(pageIdx > currentPage ? 1 : -1);
      setCurrentPage(pageIdx);
      setShowJumpModal(false);
    }
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const target = parseInt(jumpInput, 10);
    if (!isNaN(target) && target >= 1 && target <= totalPages) {
      goToPage(target - 1);
      setJumpInput('');
    }
  };

  // Variants for 3D flip animation
  const pageVariants = {
    enter: (dir) => ({
      rotateY: dir > 0 ? 65 : -65,
      opacity: 0,
      scale: 0.95,
      x: dir > 0 ? 50 : -50,
    }),
    center: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      x: 0,
      transition: { duration: 0.55, ease: 'easeOut' },
    },
    exit: (dir) => ({
      rotateY: dir > 0 ? -65 : 65,
      opacity: 0,
      scale: 0.95,
      x: dir > 0 ? -50 : 50,
      transition: { duration: 0.45, ease: 'easeIn' },
    }),
  };

  // If no pages / empty album
  if (totalPages === 0) {
    return (
      <div className="relative z-10 w-full max-w-xl mx-auto px-4 py-12 text-center">
        <div className="p-8 rounded-3xl parchment-texture border-2 border-amber-500/40 shadow-2xl">
          <ImageIcon className="w-16 h-16 text-rose-400 mx-auto mb-4" />
          <h3 className="font-amiri text-2xl font-bold gold-text">الألبوم في انتظار ذكرياتكم الجميلة</h3>
          <p className="font-cairo text-sm text-rose-200/80 mt-2">
            تم مسح الصور السابقة. يمكنك رفع صورك الجديدة من زر رفع الصور بأعلى الشاشة.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={onBackToApology}
              className="px-5 py-2.5 rounded-full bg-stone-800 text-stone-200 text-xs font-semibold"
            >
              الرجوع لرسالة الاعتذار
            </button>
            <button
              onClick={onFinish}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-bold"
            >
              الرسالة الختامية
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 flex flex-col items-center">
      {/* Album Header / Navigation Bar */}
      <div className="w-full flex items-center justify-between mb-4 px-2 gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePrevPage}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-black/40 border border-rose-900/50 text-rose-200 hover:bg-rose-950/60 transition-all text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>{currentPage === 0 ? 'رسالة الاعتذار' : 'الصفحة السابقة'}</span>
          </button>

          {totalPages > 5 && currentPage > 0 && (
            <button
              onClick={() => goToPage(0)}
              title="الانتقال للصفحة الأولى"
              className="hidden sm:flex items-center p-2 rounded-full bg-black/40 border border-rose-900/50 text-rose-200 hover:bg-rose-950 text-xs"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Page counter badge (Clickable to jump to any page!) */}
        <button
          onClick={() => setShowJumpModal(true)}
          title="اضغط للانتقال إلى أي صفحة مباشرة"
          className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-950/70 border border-amber-500/50 text-amber-200 text-xs sm:text-sm font-semibold shadow-inner hover:border-amber-400 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>صفحة {currentPage + 1} من {totalPages}</span>
          <span className="text-[10px] text-amber-400/80 bg-black/40 px-1.5 py-0.5 rounded-full">تخطي</span>
        </button>

        <div className="flex items-center gap-1.5">
          {totalPages > 5 && currentPage < totalPages - 1 && (
            <button
              onClick={() => goToPage(totalPages - 1)}
              title="الانتقال للصفحة الأخيرة"
              className="hidden sm:flex items-center p-2 rounded-full bg-black/40 border border-rose-900/50 text-rose-200 hover:bg-rose-950 text-xs"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleNextPage}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-rose-700 to-amber-700 text-white hover:brightness-110 transition-all text-xs sm:text-sm font-bold shadow-md cursor-pointer"
          >
            <span>{currentPage === totalPages - 1 ? 'الرسالة الختامية' : 'الصفحة التالية'}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Jump to Page Modal for large albums (300+ photos / 100+ pages) */}
      {showJumpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleJumpSubmit}
            className="w-full max-w-xs bg-stone-900 border border-amber-500/50 rounded-2xl p-5 text-center space-y-4 shadow-2xl"
          >
            <h4 className="font-cairo font-bold text-sm text-amber-300">
              الانتقال المباشر إلى صفحة
            </h4>
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-stone-400">صفحة:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder={`${currentPage + 1}`}
                className="w-20 px-3 py-1.5 rounded-lg bg-black/60 border border-stone-700 text-center text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                autoFocus
              />
              <span className="text-xs text-stone-400">من {totalPages}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 text-white text-xs font-bold"
              >
                انتقال
              </button>
              <button
                type="button"
                onClick={() => setShowJumpModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-800 text-stone-300 text-xs"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3D Book Page Viewport */}
      <div className="relative w-full perspective-2000 min-h-[640px] sm:min-h-[700px] flex items-center justify-center">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={currentPage}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full rounded-2xl parchment-texture border-2 border-amber-500/30 p-4 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative"
            style={{
              background: 'linear-gradient(135deg, #240d18 0%, #17060e 100%)',
            }}
          >
            {/* Book Spine Middle Shadow */}
            <div className="absolute top-0 right-1/2 w-8 h-full bg-gradient-to-r from-black/40 via-transparent to-black/40 pointer-events-none hidden md:block" />

            {/* Page Title & Theme */}
            <div className="text-center mb-6">
              <span className="font-playfair text-xs tracking-widest text-amber-400/80 uppercase">
                Chapter of Cherished Moments
              </span>
              <h3 className="font-amiri text-2xl sm:text-3xl font-bold gold-text mt-0.5">
                ذكريات محفورة في الوجدان
              </h3>
              <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent mx-auto mt-2" />
            </div>

            {/* Exactly 3 Photos Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 items-stretch">
              {/* Photo 1: Large Featured Hero Memory */}
              {currentPhotos[0] && (
                <div className="sm:col-span-2 flex justify-center">
                  <div
                    onClick={() => setSelectedPhoto(currentPhotos[0])}
                    className="group relative bg-[#fdfbf7] p-3 sm:p-4 rounded-xl shadow-2xl transition-all duration-300 hover:scale-[1.02] hover:-rotate-0.5 cursor-pointer max-w-lg w-full border border-stone-200 text-stone-900"
                    style={{ transform: 'rotate(-0.8deg)' }}
                  >
                    {/* Golden washi-tape top sticker */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/80 backdrop-blur-sm border-t border-b border-amber-400/40 shadow-sm rotate-1" />

                    <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-lg bg-stone-900">
                      <img
                        src={currentPhotos[0].url}
                        alt={currentPhotos[0].caption || 'ذكرى خاصة'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                        <span className="flex items-center gap-1.5 text-xs text-white bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-sm">
                          <Maximize2 className="w-3.5 h-3.5" /> تكبير الصورة
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 text-center px-2">
                      <p className="font-amiri text-base sm:text-lg font-bold text-stone-800 leading-snug">
                        {currentPhotos[0].caption || 'لحظة من أجمل لحظات العمر'}
                      </p>
                      {currentPhotos[0].date && (
                        <span className="inline-block mt-1 text-[11px] font-cairo text-rose-800 font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          {currentPhotos[0].date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Photo 2: Left Polaroid Card */}
              {currentPhotos[1] && (
                <div className="flex justify-center">
                  <div
                    onClick={() => setSelectedPhoto(currentPhotos[1])}
                    className="group relative bg-[#fdfbf7] p-3 rounded-xl shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer w-full max-w-xs border border-stone-200 text-stone-900"
                    style={{ transform: 'rotate(1.5deg)' }}
                  >
                    {/* Heart Pin */}
                    <div className="absolute -top-2.5 right-4 z-10">
                      <div className="w-5 h-5 rounded-full bg-rose-600 shadow-md flex items-center justify-center">
                        <Heart className="w-3 h-3 text-white fill-white" />
                      </div>
                    </div>

                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-stone-900">
                      <img
                        src={currentPhotos[1].url}
                        alt={currentPhotos[1].caption || 'ذكرى'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>

                    <div className="mt-2.5 text-center px-1">
                      <p className="font-amiri text-sm sm:text-base font-bold text-stone-800 leading-snug">
                        {currentPhotos[1].caption || 'ضحكة وروح حلوة ما تتكررش'}
                      </p>
                      {currentPhotos[1].date && (
                        <span className="inline-block mt-1 text-[10px] font-cairo text-rose-800 font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          {currentPhotos[1].date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Photo 3: Right Polaroid Card */}
              {currentPhotos[2] && (
                <div className="flex justify-center">
                  <div
                    onClick={() => setSelectedPhoto(currentPhotos[2])}
                    className="group relative bg-[#fdfbf7] p-3 rounded-xl shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer w-full max-w-xs border border-stone-200 text-stone-900"
                    style={{ transform: 'rotate(-1.8deg)' }}
                  >
                    {/* Golden Pin */}
                    <div className="absolute -top-2.5 left-4 z-10">
                      <div className="w-5 h-5 rounded-full bg-amber-500 shadow-md flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-amber-950" />
                      </div>
                    </div>

                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-stone-900">
                      <img
                        src={currentPhotos[2].url}
                        alt={currentPhotos[2].caption || 'ذكرى'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>

                    <div className="mt-2.5 text-center px-1">
                      <p className="font-amiri text-sm sm:text-base font-bold text-stone-800 leading-snug">
                        {currentPhotos[2].caption || 'أجمل أوقاتي لما بكون معاكي'}
                      </p>
                      {currentPhotos[2].date && (
                        <span className="inline-block mt-1 text-[10px] font-cairo text-rose-800 font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          {currentPhotos[2].date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Page Number in Book */}
            <div className="mt-8 pt-4 border-t border-rose-950/60 text-center flex items-center justify-center gap-2">
              <span className="text-xs font-amiri text-rose-300/60 font-semibold">
                — {currentPage + 1} —
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Action Button for Next Page on Mobile */}
      <div className="w-full max-w-md mt-6 flex items-center justify-center gap-3">
        <button
          onClick={handleNextPage}
          className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600 text-white font-cairo font-bold text-sm sm:text-base shadow-[0_0_25px_rgba(225,29,72,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.6)] hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{currentPage === totalPages - 1 ? 'الوصول إلى نهاية الكتاب والرسالة الأخيرة' : 'اقلب الصفحة للتالية ❯'}</span>
        </button>
      </div>

      {/* Lightbox / Fullscreen Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-stone-900 border border-amber-500/40 rounded-2xl overflow-hidden shadow-2xl p-2 sm:p-4 text-center"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center hover:bg-rose-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="max-h-[75vh] flex items-center justify-center overflow-hidden rounded-xl bg-black">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption}
                  className="max-h-[75vh] max-w-full object-contain"
                />
              </div>

              <div className="mt-4 px-2 pb-2">
                <h4 className="font-amiri text-xl font-bold text-rose-100">
                  {selectedPhoto.caption}
                </h4>
                {selectedPhoto.date && (
                  <p className="font-cairo text-xs text-amber-300 mt-1">
                    {selectedPhoto.date}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
