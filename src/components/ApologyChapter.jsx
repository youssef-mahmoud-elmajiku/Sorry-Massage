import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, ChevronLeft, BookOpen, Volume2 } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function ApologyChapter({ userName, onNext }) {
  const [isReadingVoice, setIsReadingVoice] = useState(false);

  const apologyParagraphs = [
    {
      text: "يا أمينة، أنا عارف إنك زعلانة مني، وعارف إن اللي حصل وجعك، وصدقيني أنا زعلان من نفسي إني خليتك تعيطي في يوم زي ده.",
      emphasis: true,
    },
    {
      text: "والله العظيم ما كان نسياني ليوم ميلادك معناه إنك مش مهمة عندي، ولا إن اليوم ده عادي بالنسبة لي. أنا امبارح كنت تعبان جدًا لدرجة إني مقدرتش أقعد، ونمت من غير ما أقولك، ومع ضغط امتحانات الميدتيرم كل حاجة اتلخبطت مني، ونسيت خالص إن الساعة هتدخل على يوم ميلادك.",
      emphasis: false,
    },
    {
      text: "أنا مش بقولك الكلام ده علشان أبرر لنفسي أو أقلل من زعلك، أنا بس عايزك تعرفي إن مفيش أي تعمد إني أوجعك أو أنسى يوم يخصك.",
      emphasis: false,
    },
    {
      text: "كل سنة وإنتِ طيبة يا أمينة، كل سنة وإنتِ بخير وراحة بال، ويا رب سنتك الجديدة تكون مليانة فرحة ونجاح وتحقيق لكل اللي نفسك فيه. أتمنى أشوفك دايمًا مبسوطة، وأكون سبب في ضحكتك مش في دموعك.",
      emphasis: true,
    },
    {
      text: "أنا آسف إني قصّرت معاكي في يوم كنتِ مستنية مني فيه اهتمام، وحقك تزعلي، بس أتمنى متحكميش على مكانتك عندي من غلطة حصلت وأنا في أسوأ حالاتي الصحية.",
      emphasis: true,
    },
  ];

  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) {
      alert('ميزة القراءة الصوتية غير مدعومة في هذا المتصفح');
      return;
    }

    if (isReadingVoice) {
      window.speechSynthesis.cancel();
      setIsReadingVoice(false);
      return;
    }

    const fullText = apologyParagraphs.map(p => p.text).join(' ');
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.9;
    utterance.onend = () => setIsReadingVoice(false);
    utterance.onerror = () => setIsReadingVoice(false);

    window.speechSynthesis.speak(utterance);
    setIsReadingVoice(true);
  };

  const handleProceed = () => {
    sounds.playPageTurn();
    if (isReadingVoice) {
      window.speechSynthesis.cancel();
    }
    onNext();
  };

  return (
    <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8">
      {/* 3D Open Letter Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, rotateX: 12 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative rounded-2xl p-6 sm:p-10 parchment-texture border-2 border-amber-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
        style={{
          boxShadow: '0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(212,175,55,0.25)',
        }}
      >
        {/* Golden Ornamental Corner accents */}
        <div className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 border-amber-400/80 rounded-tl-sm pointer-events-none" />
        <div className="absolute top-4 right-4 w-10 h-10 border-t-2 border-r-2 border-amber-400/80 rounded-tr-sm pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-10 h-10 border-b-2 border-l-2 border-amber-400/80 rounded-bl-sm pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 border-amber-400/80 rounded-br-sm pointer-events-none" />

        {/* Vintage Royal Wax Seal */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-600 via-rose-800 to-rose-950 border-2 border-amber-300 shadow-xl flex items-center justify-center">
            <Heart className="w-7 h-7 text-amber-200 fill-rose-600 animate-pulse" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mt-5 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>رسالة اعتذار من أعماق القلب</span>
          </div>

          <h2 className="font-amiri text-3xl sm:text-4xl font-bold gold-text drop-shadow-sm mt-1">
            إلى أميرة قلبي، {userName || 'أمينة'}
          </h2>
          <p className="font-cairo text-xs sm:text-sm text-rose-300/80 mt-1">
            كلمات صادقة كُتبت بوجع وندم وحب كبير
          </p>

          <div className="w-36 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent mx-auto my-3" />
        </div>

        {/* Voice Reader Toggle */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleReadAloud}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              isReadingVoice
                ? 'bg-rose-900/60 border-rose-500 text-rose-100 animate-pulse'
                : 'bg-black/30 border-rose-900/40 text-rose-300 hover:bg-rose-950/50'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isReadingVoice ? 'إيقاف القراءة' : 'استماع للرسالة بصوت'}</span>
          </button>
        </div>

        {/* Apology Letter Content */}
        <div className="space-y-5 text-right font-amiri text-lg sm:text-xl leading-relaxed sm:leading-loose text-rose-100/95">
          {apologyParagraphs.map((para, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * idx, duration: 0.5 }}
              className={`p-3.5 rounded-xl transition-all duration-300 ${
                para.emphasis
                  ? 'bg-gradient-to-l from-rose-950/40 to-black/20 border-r-4 border-amber-400/80 shadow-sm'
                  : 'bg-black/15'
              }`}
            >
              {para.text}
            </motion.p>
          ))}
        </div>

        {/* Signature */}
        <div className="mt-8 pt-6 border-t border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-right">
            <span className="block font-cairo text-xs text-rose-300/70">بكل ما في القلب من حُب وأسف:</span>
            <span className="font-script text-2xl text-amber-300 tracking-wide">Forever With You</span>
          </div>

          {/* Next Button */}
          <button
            onClick={handleProceed}
            className="group relative flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-rose-700 via-rose-600 to-amber-600 text-white font-cairo font-bold text-base shadow-[0_0_25px_rgba(225,29,72,0.5)] hover:shadow-[0_0_35px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <BookOpen className="w-5 h-5 text-amber-200" />
            <span>التالي: تصفّح ألبوم الذكريات</span>
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

