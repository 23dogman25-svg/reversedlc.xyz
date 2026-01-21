        import Header from "@/components/Header";
        import { useEffect, useState } from "react";
        import { useLocation } from "wouter";
        import { 
          User, Mail, Calendar, Shield, LogOut, 
          Youtube, ChevronRight, Zap, Crown, Clock
        } from "lucide-react";
        import { useToast } from "@/hooks/use-toast";

        export default function Profile() {
          const [user, setUser] = useState<any>(null);
          const [loading, setLoading] = useState(true);
          const [, setLocation] = useLocation();
          const { toast } = useToast();

          useEffect(() => {
            const userData = localStorage.getItem('currentUser');
            if (!userData) {
              setLocation('/signin');
              return;
            }
            setUser(JSON.parse(userData));
            setLoading(false);
          }, [setLocation]);

          const handleLogout = () => {
            localStorage.removeItem('currentUser');
            toast({ title: "Выход выполнен", description: "До встречи!" });
            setLocation('/signin');
          };

          if (loading) return null;

          return (
            <div className="min-h-screen w-full flex flex-col bg-black text-white font-sans">
              {/* Фоновый градиент */}
              <div className="fixed inset-0 bg-[url('/img/background.png')] bg-cover opacity-10 pointer-events-none" />
              <div className="fixed inset-0 bg-gradient-to-b from-red-600/5 via-transparent to-transparent pointer-events-none" />

              <Header />

              <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full pt-32 p-6 pb-20 animate-in-up">

                {/* ХЕДЕР ПРОФИЛЯ */}
                <div className="flex flex-col md:flex-row items-center gap-8 mb-16">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-tr from-red-600 to-orange-500 p-1 shadow-[0_0_50px_rgba(220,38,38,0.2)]">
                      <div className="w-full h-full rounded-[2.3rem] bg-black flex items-center justify-center overflow-hidden">
                        <User size={60} className="text-white/20 group-hover:text-white/40 transition-colors" />
                      </div>
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-red-600 p-2 rounded-xl shadow-lg">
                      <Crown size={16} className="text-white" />
                    </div>
                  </div>

                  <div className="text-center md:text-left flex-1">
                    <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
                      <h1 className="text-5xl font-black uppercase italic tracking-tighter">{user?.username}</h1>
                      <span className="px-4 py-1 bg-red-600/10 border border-red-600/20 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest w-fit mx-auto md:mx-0">
                        {user?.role}
                      </span>
                    </div>
                    <p className="text-white/40 font-medium flex items-center justify-center md:justify-start gap-2 italic">
                      <Mail size={14} /> {user?.email}
                    </p>
                  </div>

                  <button 
                    onClick={handleLogout}
                    className="group flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-red-600/10 border border-white/5 hover:border-red-600/20 rounded-2xl transition-all"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-red-600">Выйти</span>
                    <LogOut size={18} className="text-white/20 group-hover:text-red-600" />
                  </button>
                </div>

                {/* ГРИД С КАРТОЧКАМИ */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                  {/* СТАТУС ПОДПИСКИ */}
                  <div className="md:col-span-4 p-8 rounded-[2.5rem] bg-[#080808] border border-white/5 relative overflow-hidden group">
                    <Zap className="absolute -right-6 -bottom-6 w-32 h-32 text-white/[0.02] group-hover:scale-110 transition-transform duration-700" />
                    <div className="relative z-10">
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-8">Текущий план</p>
                      <h3 className="text-4xl font-black italic uppercase mb-2">{user?.subscription || "Free"}</h3>
                      <div className="flex items-center gap-2 text-green-500 text-xs font-bold uppercase tracking-widest">
                        <Clock size={14} /> Активен до {user?.subscriptionEnd?.split(' ')[0]}
                      </div>
                    </div>
                  </div>

                  {/* YOUTUBE PARTNER CARD (ИСПРАВЛЕННАЯ) */}
                  <div className="md:col-span-8 p-1 rounded-[2.5rem] bg-gradient-to-br from-red-600/20 to-transparent">
                    <div className="h-full bg-[#050505] rounded-[2.4rem] p-10 flex flex-col justify-between group relative overflow-hidden">
                      <Youtube className="absolute -right-10 -top-10 w-64 h-64 text-red-600/[0.03] group-hover:scale-110 transition-transform duration-1000" />

                      <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="p-4 rounded-2xl bg-red-600/10 text-red-600 border border-red-600/20">
                            <Youtube size={32} />
                          </div>
                          <div>
                            <h2 className="text-3xl font-black italic uppercase tracking-tighter">Media Dashboard</h2>
                            <p className="text-red-600/50 text-[9px] font-black uppercase tracking-[0.3em]">Partner Program</p>
                          </div>
                        </div>
                        <p className="text-white/30 text-[11px] font-bold uppercase tracking-[0.2em] max-w-md leading-relaxed">
                          Управляйте партнерскими промокодами, отслеживайте статистику продаж и получайте бонусы за медиа-активность в REVERSE DLC.
                        </p>
                      </div>

                      <button 
                        onClick={() => setLocation('/youtube')}
                        className="relative z-10 mt-10 w-full py-5 bg-white text-black hover:bg-red-600 hover:text-white font-black uppercase text-[10px] tracking-[0.3em] rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                      >
                        Открыть панель управления <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* ДОПОЛНИТЕЛЬНАЯ ИНФА */}
                  <div className="md:col-span-12 p-10 rounded-[2.5rem] bg-white/[0.01] border border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex gap-12">
                       <div>
                         <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">HWID Status</p>
                         <div className="flex items-center gap-2 text-sm font-bold uppercase">
                            <Shield size={14} className="text-blue-500" /> Привязан
                         </div>
                       </div>
                       <div>
                         <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">Регистрация</p>
                         <div className="flex items-center gap-2 text-sm font-bold uppercase">
                            <Calendar size={14} className="text-white/40" /> {user?.createdAt?.split(' ')[0]}
                         </div>
                       </div>
                    </div>

                    <div className="px-6 py-3 bg-white/5 rounded-xl border border-white/5 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                      ID: {user?.id?.split('-')[0]}
                    </div>
                  </div>

                </div>
              </main>
            </div>
          );
        }