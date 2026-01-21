// pages/SignIn.tsx
import Header from "@/components/Header";
import { Link } from "wouter";
import { Mail, Lock, Shield, Key, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.get('email'),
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
      console.error('Signin error:', err);
      toast({ 
        title: "Ошибка", 
        description: "Не удалось войти", 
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
      <div className="fixed top-1/3 left-1/3 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full -z-10 animate-pulse" />
      <div className="fixed bottom-1/3 right-1/3 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full -z-10 animate-pulse delay-1000" />

      <div className="relative z-10">
        <Header scrolled={scrolled} />

        <main className="pt-48 pb-32 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
              {/* Левая часть - Информация */}
              <div className="animate-in-up">
                <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 mb-12 shadow-2xl backdrop-blur-sm">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/80">
                    ВОЗВРАЩЕНИЕ ДОМИНАНТА
                  </span>
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-[0.9] tracking-tighter uppercase mb-8">
                  Войди в<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/10 italic">
                    СИСТЕМУ
                  </span>
                </h1>

                <p className="text-white/40 text-lg font-medium mb-12 leading-relaxed max-w-xl">
                  Получи доступ к своему аккаунту Reverse DLC. Обновления, лицензия и эксклюзивные 
                  функции ждут тебя. Продолжи доминировать на серверах.
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                      <Key className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1 uppercase tracking-tight">Единый доступ</h4>
                      <p className="text-white/40 text-sm font-medium">Один аккаунт для всех продуктов Reverse DLC и обновлений</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1 uppercase tracking-tight">Защита сессии</h4>
                      <p className="text-white/40 text-sm font-medium">Все подключения защищены двухфакторной аутентификацией</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Правая часть - Форма */}
              <div className="relative animate-in-up delay-100">
                <div className="absolute -inset-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 blur-2xl rounded-[4rem] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                <div className="relative glass-panel p-8 md:p-12 border border-white/10 shadow-2xl">
                  <div className="text-center mb-10">
                    <h2 className="text-3xl font-black uppercase tracking-tighter mb-3">
                      АВТОРИЗАЦИЯ
                    </h2>
                    <p className="text-white/30 text-sm font-medium uppercase tracking-widest">
                      ВОЙДИ В СВОЙ АККАУНТ
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 ml-4">
                        ИМЯ ПОЛЬЗОВАТЕЛЯ
                      </label>
                      <div className="relative group">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white transition-colors z-10" />
                        <input 
                          type="text" 
                          name="email" 
                          placeholder="Введи имя пользователя" 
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
                          placeholder="Введи пароль" 
                          className="glass-input pl-14 !py-4" 
                          required 
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link href="/forgot-password">
                        <a className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors">
                          ЗАБЫЛИ ПАРОЛЬ?
                        </a>
                      </Link>
                    </div>

                    <div className="pt-6">
                      <button 
                        disabled={loading} 
                        className="glass-button-primary w-full justify-center !text-base !py-5 !rounded-2xl !font-black !tracking-widest"
                      >
                        {loading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          'ВОЙТИ В СИСТЕМУ'
                        )}
                      </button>
                    </div>
                  </form>

                  <p className="text-center mt-10 text-white/40 text-sm font-medium">
                    Нет аккаунта?{' '}
                    <Link href="/signup">
                      <a className="text-white hover:underline font-bold ml-2">
                        ЗАРЕГИСТРИРОВАТЬСЯ
                      </a>
                    </Link>
                  </p>

                  <div className="mt-8 pt-8 border-t border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 text-center">
                      СЕССИЯ БУДЕТ АКТИВНА 30 ДНЕЙ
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