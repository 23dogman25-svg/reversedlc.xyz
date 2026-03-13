import React, { useState, useEffect, useRef } from "react";
import Header from "@/components/Header";
import { Link } from "wouter";
import {
  Shield,
  Music,
  ChevronDown,
  Play,
  SkipForward,
  SkipBack,
  Pause,
  Monitor,
  Lock,
  Eye,
  ZapOff,
  Activity,
  Download,
  MessageSquare,
  Volume2,
  Globe,
  Server,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Cloud,
} from "lucide-react";

// --- Вспомогательные компоненты ---

const FeatureRow = ({ title, desc, icon: Icon, delay }: any) => (
  <div
    className={`flex gap-6 p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all group animate-in-up ${delay}`}
  >
    <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
      <Icon className="w-7 h-7 text-white" />
    </div>
    <div>
      <h4 className="text-xl font-bold mb-2 uppercase tracking-tight">
        {title}
      </h4>
      <p className="text-white/40 leading-relaxed text-sm font-medium">
        {desc}
      </p>
    </div>
  </div>
);

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);

  // --- Состояние плеера ---
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);

  // --- Refs для курсора (Оптимизация: отказ от State для движения мыши) ---
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Скролл и Курсор
    const handleScroll = () => setScrolled(window.scrollY > 50);
    
    // Оптимизация: Используем requestAnimationFrame или прямой доступ к DOM
    const moveCursor = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX - 12}px, ${e.clientY - 12}px, 0)`;
      }
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${e.clientX - 2}px, ${e.clientY - 2}px, 0)`;
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("mousemove", moveCursor);

    // 2. ЖОСТКАЯ ЗАЩИТА (Блокировка DevTools и Контекстного меню)
    const preventDevTools = (e: KeyboardEvent) => {
      if (
        e.key === "F12" ||
        (e.ctrlKey &&
          e.shiftKey &&
          (e.key === "I" || e.key === "J" || e.key === "C")) ||
        (e.ctrlKey && e.key === "u")
      ) {
        e.preventDefault();
        return false;
      }
    };
    const preventContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("keydown", preventDevTools);
    window.addEventListener("contextmenu", preventContextMenu);

    // 3. АНТИ-ДЕБАГГЕР УДАЛЕН ДЛЯ ОПТИМИЗАЦИИ
    // Агрессивные циклы debugger вызывают сильные лаги UI.

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("keydown", preventDevTools);
      window.removeEventListener("contextmenu", preventContextMenu);
    };
  }, []);

  // --- Логика плеера ---
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => setAudioError(true));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  // Данные для статусов
  const statuses = [
    {
      name: "Polar",
      status: "Undetected",
      color: "text-green-500",
      icon: CheckCircle2,
    },
    {
      name: "Grim NEW",
      status: "Undetected",
      color: "text-green-500",
      icon: CheckCircle2,
    },
    {
      name: "Vulcan",
      status: "Bypassed",
      color: "text-blue-500",
      icon: ZapOff,
    },
    {
      name: "AAC",
      status: "Undetected",
      color: "text-green-500",
      icon: CheckCircle2,
    },
    {
      name: "PookyTime",
      status: "Undetected",
      color: "text-green-500",
      icon: CheckCircle2,
    },
    {
      name: "HolyWork",
      status: "Undetected",
      color: "text-green-500",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#030303] text-white selection:bg-white selection:text-black font-sans overflow-x-hidden relative select-none">
      {/* ПРИЦЕЛ КУРСОР */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 w-6 h-6 border border-white/30 rounded-full pointer-events-none z-[9999] transition-transform duration-75 ease-out mix-blend-difference hidden md:block will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }} // Спрятать до первого движения
      />
      <div
        ref={cursorDotRef}
        className="fixed top-0 left-0 w-1 h-1 bg-blue-500 rounded-full pointer-events-none z-[9999] hidden md:block shadow-[0_0_10px_#3b82f6] will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />

      <audio
        ref={audioRef}
        src="/audio/Reverse-trek.wav"
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* ФОН */}
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-[url('/img/background.png')] bg-cover bg-center" />
      <div className="fixed inset-0 bg-gradient-to-b from-transparent via-[#030303]/80 to-[#030303] z-0" />

      <div className="relative z-10 flex flex-col w-full">
        <Header />

        {/* 1. HERO SECTION */}
        <section className="relative pt-44 pb-32 px-6 flex flex-col items-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-blue-600/10 blur-[160px] rounded-full -z-10" />

          <div className="max-w-6xl mx-auto text-center">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 mb-12 animate-in shadow-2xl backdrop-blur-md">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/80">
                Reverse DLC: В РАЗРАБОТКЕ
              </span>
            </div>

            <h1 className="text-7xl md:text-[11rem] font-black leading-[0.75] tracking-[-0.05em] uppercase mb-12 animate-in-up">
              REVERSE
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20 italic">
                DLC
              </span>
            </h1>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 mt-16">
              <Link href="/purchase">
                <div className="group relative px-14 py-7 bg-white text-black font-black uppercase tracking-widest text-sm rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-[0_20px_40px_rgba(255,255,255,0.1)]">
                  Начать доминировать
                </div>
              </Link>
              <a
                href="https://discord.gg/EfN3eydXBR"
                target="_blank"
                className="px-14 py-7 bg-white/5 border border-white/10 font-black uppercase tracking-widest text-sm rounded-2xl hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                Discord Server
              </a>
            </div>
          </div>
        </section>

        {/* 2. STATS */}
        <section className="py-24 px-6 border-y border-white/5 bg-white/[0.01]">
          <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-16 text-center">
            {[
              { val: "1.2K+", lab: "Пользователей" },
              { val: "65K", lab: "Инжектов" },
              { val: "99.9%", lab: "Uptime" },
              { val: "24/7", lab: "Поддержка" },
            ].map((s, i) => (
              <div key={i} className="group">
                <div className="text-6xl font-black tracking-tighter italic mb-2 group-hover:text-blue-500 transition-colors">
                  {s.val}
                </div>
                <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">
                  {s.lab}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. АНТИЧИТ СТАТУС */}
        <section className="py-40 px-6 max-w-7xl mx-auto w-full">
          <div className="text-center mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/40 mb-6">
              <Server className="w-3 h-3" /> Live Status
            </div>
            <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter mb-6">
              Система
              <br />
              <span className="text-white/20">Обходов</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {statuses.map((ac) => (
              <div
                key={ac.name}
                className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-center gap-5">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center bg-white/5 border border-white/10`}
                  >
                    <ac.icon className={`w-6 h-6 ${ac.color}`} />
                  </div>
                  <span className="text-xl font-bold uppercase tracking-tight">
                    {ac.name}
                  </span>
                </div>
                <div
                  className={`text-[10px] font-black uppercase tracking-widest ${ac.color}`}
                >
                  {ac.status}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. PLAYER SECTION */}
        <section className="py-40 px-6 bg-white/[0.01] overflow-hidden">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-32 items-center">
            <div className="relative">
              <div
                className={`absolute -inset-10 bg-orange-500/20 blur-[100px] transition-opacity duration-1000 ${isPlaying ? "opacity-100" : "opacity-0"}`}
              />
              <div className="relative glass-panel p-12 bg-black/80 border-white/10 rounded-[4rem] shadow-2xl">
                <div className="flex gap-10 mb-12">
                  <div
                    className={`w-40 h-40 rounded-3xl overflow-hidden border border-white/10 transition-transform duration-700 ${isPlaying ? "scale-105 rotate-3" : ""}`}
                  >
                    <img
                      src="/img/Reverse-music.png"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <h3 className="text-4xl font-black uppercase italic tracking-tighter mb-2">
                      REVERSE:Лучший чит
                    </h3>
                    <p className="text-white/30 font-bold uppercase text-xs tracking-[0.4em]">
                      Огиринальный трек
                    </p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white transition-all"
                      style={{
                        width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-center items-center gap-12">
                    <SkipBack className="w-8 h-8 text-white/20 hover:text-white transition-all cursor-pointer" />
                    <div
                      onClick={togglePlay}
                      className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-black hover:scale-110 active:scale-95 transition-all cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-8 h-8 fill-black" />
                      ) : (
                        <Play className="w-8 h-8 fill-black ml-1" />
                      )}
                    </div>
                    <SkipForward className="w-8 h-8 text-white/20 hover:text-white transition-all cursor-pointer" />
                  </div>
                </div>
              </div>
            </div>

            <div className="relative group">
              {/* ЭФФЕКТ ЗАТМЕНИЯ (Оранжевое свечение сзади) */}
              <div className="absolute top-1/2 left-12 -translate-y-1/2 w-32 h-32 bg-blue-600/60 blur-[60px] rounded-full group-hover:bg-blue-500/80 group-hover:scale-150 transition-all duration-1000" />

              <h2 className="text-7xl font-black uppercase tracking-tighter leading-none mb-8 relative z-10">
                Атмосфера
                <br />
                <span className="text-white/20">Победы</span>
              </h2>

              <p className="text-white/40 text-xl leading-relaxed mb-10 relative z-10">
                Погрузись в вайб лучшего софта под эксклюзивный саундтрек. Мы
                создаем не просто чит, а культуру.
              </p>

              {/* КАРТОЧКА-ЗАТМЕНИЕ */}
              <div className="relative z-10 overflow-hidden p-8 rounded-3xl bg-black/40 border border-white/5 flex items-center gap-6 backdrop-blur-xl hover:border-blue-500/30 transition-colors duration-500">
                {/* Внутренний оранжевый блик по краю (Inner Glow) */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent opacity-30" />

                <div className="relative flex items-center justify-center">
                  {/* Пульсирующий оранжевый круг за иконкой */}
                  <div className="absolute w-full h-full bg-blue-500/20 blur-xl animate-pulse" />
                  <Activity className="text-blue-500 w-10 h-10 animate-pulse relative z-10" />
                </div>

                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-widest text-blue-400 block mb-1">
                    Активный аудиовизуализатор
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20">
                    Внутриигровая системанная музыка
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. SECURITY & ANTI-LEAK SECTION */}
        <section className="py-40 px-6 max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-500/10 border border-red-500/20 text-[10px] font-black uppercase tracking-widest text-red-500 mb-8 italic">
                <Lock className="w-3 h-3" /> Secure Connection Established
              </div>
              <h2 className="text-6xl font-black uppercase tracking-tighter mb-8">
                Anti-Leak
                <br />
                <span className="text-white/20">Encryption</span>
              </h2>
              <p className="text-white/40 text-xl leading-relaxed mb-10">
                Мы используем кастомный полиморфный протектор. Твой HWID
                зашифрован по стандарту AES-256, что исключает возможность кражи
                аккаунта или детекта через анализ файлов.
              </p>
              <div className="space-y-4">
                {[
                  {
                    t: "Polymorphic Code",
                    d: "Каждый билд уникален для пользователя",
                  },
                  {
                    t: "Kernel Protection",
                    d: "Работа на уровне ядра системы",
                  },
                  {
                    t: "Virtual Machine",
                    d: "Выполнение критических функций в VM",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-red-500/20 transition-colors group"
                  >
                    <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_red]" />
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-white">
                        {item.t}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-widest text-white/20">
                        {item.d}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ВИЗУАЛЬНЫЙ СКАНЕР */}
            <div className="relative aspect-square rounded-[4rem] overflow-hidden border border-white/5 bg-black flex items-center justify-center group">
              {/* Сетка на фоне */}
              <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />

              {/* Сканирующая линия */}
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500/50 shadow-[0_0_20px_red] animate-[scan_3s_ease-in-out_infinite] z-20" />

              <div className="relative z-10 flex flex-col items-center">
                <Shield className="w-32 h-32 text-red-500 mb-6 group-hover:scale-110 transition-transform duration-500" />
                <div className="text-center">
                  <div className="text-2xl font-black uppercase italic tracking-tighter animate-pulse">
                    System Protected
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500/50">
                    Monitoring active...
                  </div>
                </div>
              </div>

              {/* Декоративные углы */}
              <div className="absolute top-10 left-10 w-10 h-10 border-t-2 border-l-2 border-red-500/30" />
              <div className="absolute top-10 right-10 w-10 h-10 border-t-2 border-r-2 border-red-500/30" />
              <div className="absolute bottom-10 left-10 w-10 h-10 border-b-2 border-l-2 border-red-500/30" />
              <div className="absolute bottom-10 right-10 w-10 h-10 border-b-2 border-r-2 border-red-500/30" />
            </div>
          </div>
        </section>

        {/* 6. FEATURES */}
        <section className="py-40 px-6 max-w-7xl mx-auto w-full">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureRow
              icon={Shield}
              title="Hyper Bypass"
              desc="Обход последних обновлений Matrix/Grim без единого флага."
              delay="delay-0"
            />
            <FeatureRow
              icon={Activity}
              title="God Aura"
              desc="Умная аура, которая подстраивается под пинг сервера."
              delay="delay-75"
            />
            <FeatureRow
              icon={Eye}
              title="External ESP"
              desc="Чистые визуалы, невидимые на записи (OBS Proof)."
              delay="delay-150"
            />
            <FeatureRow
              icon={ZapOff}
              title="Zero Lag"
              desc="Минимальное потребление ресурсов и высокий FPS."
              delay="delay-225"
            />
            <FeatureRow
              icon={Lock}
              title="HWID Lock"
              desc="Ваш аккаунт защищен привязкой к железу."
              delay="delay-300"
            />
            <FeatureRow
              icon={Monitor}
              title="Stream Proof"
              desc="Играй и стримь — никто не увидит меню чита."
              delay="delay-375"
            />
          </div>
        </section>

        {/* 7. FOOTER */}
        <footer className="pt-40 pb-20 px-6 border-t border-white/5 bg-[#020202]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center gap-12">
              <div className="text-4xl font-black tracking-tighter uppercase italic">
                REVERSE DLC
              </div>
              <div className="flex gap-8">
                <a
                  href="https://t.me/reversedlc"
                  className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors"
                >
                  Telegram
                </a>
                <a
                  href="#"
                  className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors"
                >
                  Support
                </a>
                <a
                  href="#"
                  className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors"
                >
                  Terms
                </a>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/10">
                © 2026 Crafted for winners.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
