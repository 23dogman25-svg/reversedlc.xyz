import Header from "@/components/Header";
import { Link } from "wouter";
import { ArrowRight, Zap, Shield, Globe, Cpu, Download } from "lucide-react";

export default function Landing() {
  return (
    // 1. Основной контейнер с фоновой картинкой
    <div 
      className="min-h-screen w-full text-white relative"
      style={{
        backgroundImage: "url('/img/background.png')", // Тот же путь к файлу
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* 2. Затемняющий слой (Overlay) - 70% черного */}
      <div className="absolute inset-0 bg-black/70 z-0" />

      {/* 3. Весь контент оборачиваем в z-10, чтобы он был НАД затемнением */}
      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <Header />

        {/* Hero Section */}
        <main className="pt-32 pb-20 px-6 md:px-12 flex flex-col items-center justify-center min-h-screen text-center relative overflow-hidden">

          {/* Decorative Glow (Свечение теперь тоже поверх затемнения, выглядит эффектно) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/5 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="relative z-10 max-w-5xl mx-auto">
            <div className="animate-in-up delay-100 flex justify-center mb-6">
               <div className="glass-panel px-6 py-2 rounded-full flex items-center gap-2 backdrop-blur-md bg-white/5 border border-white/10">
                 <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                 <span className="text-sm font-medium tracking-wide text-white/90">Статус: В разработке</span>
               </div>
            </div>

            <h1 className="animate-in-up delay-200 text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8 leading-[1.1]">
              <span className="block text-white/40 text-4xl md:text-5xl mb-2 font-medium">Добро пожаловать в</span>
              <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/40 drop-shadow-2xl">
                Reverse DLC
              </span>
            </h1>

            <p className="animate-in-up delay-300 text-lg md:text-2xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed">
              Премиум чит-клиент с лучшими обходами на 2025 и 2026 год.
              Лучший клиент для VonTam PookyTime ReallyWork HolyPime.
            </p>

            <div className="animate-in-up delay-300 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/purchase">
                <a className="glass-button !text-lg !px-10 !py-4 w-full sm:w-auto group flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-sm rounded-xl transition-all">
                  Приобрести
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
                </a>
              </Link>
              <a href="https://discord.gg/EfN3eydXBR" target="_blank" rel="noopener noreferrer" className="px-10 py-4 rounded-xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 transition-all w-full sm:w-auto backdrop-blur-sm">
                Discord
              </a>
            </div>
          </div>

          {/* Feature Grid */}
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mt-32 w-full px-4">
            <FeatureCard 
              icon={<Cpu className="w-8 h-8 text-white" />}
              title="Высокая производительность"
              description="Оптимизирован для минимального влияния на ресурсы системы при максимальной мощности."
              delay="delay-100"
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8 text-white" />}
              title="Безопасность"
              description="Продвинутые системы защиты обеспечивают безопасность вашего аккаунта."
              delay="delay-200"
            />
            <FeatureCard 
              icon={<Globe className="w-8 h-8 text-white" />}
              title="Лучшие обходы"
              description="Обходит все античиты популярных серверов."
              delay="delay-300"
            />
          </div>

          {/* Stats Section */}
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mt-20 w-full px-4">
            <StatCard number="2K+" label="Активных пользователей" />
            <StatCard number="98%" label="Обход античитов" />
            <StatCard number="24/7" label="Поддержка" />
          </div>
        </main>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }: { icon: any, title: string, description: string, delay: string }) {
  return (
    <div className={`glass-panel glow-hover p-8 text-left ${delay} animate-in-up bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl`}>
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/5">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-3">{title}</h3>
      <p className="text-white/50 leading-relaxed">{description}</p>
    </div>
  )
}

function StatCard({ number, label }: { number: string, label: string }) {
  return (
    <div className={`glass-panel glow-hover p-8 text-center bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl`}>
      <div className="text-4xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">{number}</div>
      <p className="text-white/50">{label}</p>
    </div>
  )
}