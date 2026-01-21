// pages/SignUp.tsx
import Header from "@/components/Header";
import { Link } from "wouter";
import { User, Mail, Lock, Shield, Zap, CheckCircle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.get('username'),
          email: formData.get('email'),
          password: formData.get('password'),
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ 
          title: "Ошибка", 
          description: error.error, 
          variant: "destructive" 
        });
        setLoading(false);
        return;
      }

      const data = await response.json();
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      window.location.href = '/profile';
    } catch (err) {
      console.error('Signup error:', err);
      toast({ 
        title: "Ошибка", 
        description: "Не удалось создать аккаунт", 
        variant: "destructive" 
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#030303] text-white selection:bg-white selection:text-black font-sans overflow-x-hidden">
      {/* Фоновый слой */}
      <div 
        className="fixed inset-0 z-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: "url('/img/background.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'contrast(1.2) brightness(0.5)'
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-b from-black/0 via-[#030303]/90 to-[#030303] z-0" />

      {/* Анимированные элементы фона */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full -z-10 animate-pulse" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full -z-10 animate-pulse delay-1000" />

      <div className="relative z-10">
        <Header scrolled={scrolled} />

        <main className="pt-48 pb-32 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
              {/* Левая часть - Информация */}
              <div className="animate-in-up">
                <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 mb-12 shadow-2xl backdrop-blur-sm">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/80">
                    ПРИСОЕДИНИСЬ К ЭЛИТЕ
                  </span>
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-[0.9] tracking-tighter uppercase mb-8">
                  Создай<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/10 italic">
                    АККАУНТ
                  </span>
                </h1>

                <p className="text-white/40 text-lg font-medium mb-12 leading-relaxed max-w-xl">
                  Получи доступ к самым продвинутым обходам защиты на ReallyWorld и HolyWorld. 
                  Наша экосистема разработана для тех, кто стремится к доминированию.
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1 uppercase tracking-tight">Безопасность Elite Grade</h4>
                      <p className="text-white/40 text-sm font-medium">Все данные защищены облачным шифрованием и системой Anti-Leak</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1 uppercase tracking-tight">Мгновенный доступ</h4>
                      <p className="text-white/40 text-sm font-medium">После регистрации сразу получите лицензию и возможность скачивания</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1 uppercase tracking-tight">Приоритетная поддержка</h4>
                      <p className="text-white/40 text-sm font-medium">24/7 доступ к эксклюзивным каналам поддержки и обновлениям</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Правая часть - Форма */}
              <div className="relative animate-in-up delay-100">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-2xl rounded-[4rem] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <div className="relative glass-panel p-8 md:p-12 border border-white/10 shadow-2xl">
                  <div className="text-center mb-10">
                    <h2 className="text-3xl font-black uppercase tracking-tighter mb-3">
                      РЕГИСТРАЦИЯ
                    </h2>
                    <p className="text-white/30 text-sm font-medium uppercase tracking-widest">
                      СТАНЬ ЧАСТЬЮ REVERSE DLC
                    </p>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 ml-4">
                        ИМЯ ПОЛЬЗОВАТЕЛЯ
                      </label>
                      <div className="relative group">
                        <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white transition-colors z-10" />
                        <input 
                          type="text" 
                          name="username" 
                          placeholder="Введи имя пользователя" 
                          className="glass-input pl-14 !py-4" 
                          required 
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 ml-4">
                        EMAIL
                      </label>
                      <div className="relative group">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white transition-colors z-10" />
                        <input 
                          type="email" 
                          name="email" 
                          placeholder="Введи email" 
                          className="glass-input pl-14 !py-4" 
                          required 
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 ml-4">
                        ПАРОЛЬ
                      </label>
                      <div className="relative group">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white transition-colors z-10" />
                        <input 
                          type="password" 
                          name="password" 
                          placeholder="Создай пароль" 
                          className="glass-input pl-14 !py-4" 
                          required 
                        />
                      </div>
                    </div>

                    <div className="pt-6">
                      <button 
                        disabled={loading} 
                        className="glass-button-primary w-full justify-center !text-base !py-5 !rounded-2xl !font-black !tracking-widest"
                      >
                        {loading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          'СОЗДАТЬ АККАУНТ'
                        )}
                      </button>
                    </div>
                  </form>

                  <p className="text-center mt-10 text-white/40 text-sm font-medium">
                    Уже есть аккаунт?{' '}
                    <Link href="/signin">
                      <a className="text-white hover:underline font-bold ml-2">
                        ВОЙТИ
                      </a>
                    </Link>
                  </p>

                  <div className="mt-8 pt-8 border-t border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 text-center">
                      ВСЕ ДАННЫЕ ЗАЩИЩЕНЫ END-TO-END ШИФРОВАНИЕМ
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}