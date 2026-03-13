import Header from "@/components/Header";
import { useState, useEffect } from "react";
import { User, Key, Shield, HardDrive, LogOut, Clock, Snowflake, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activationKey, setActivationKey] = useState("");
  const [isActivating, setIsActivating] = useState(false);
  const [isFreezing, setIsFreezing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUserData(data.user);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleActivate = async () => {
    if (!activationKey) return;
    setIsActivating(true);
    try {
      const res = await fetch("/api/keys/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: activationKey.toUpperCase() })
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: "Успех!", description: "Подписка активирована" });
        setActivationKey("");
        loadUser();
      } else {
        toast({ title: "Ошибка", description: data.error || "Неверный ключ", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Ошибка", description: "Ошибка сервера", variant: "destructive" });
    }
    setIsActivating(false);
  };

  const handleFreeze = async (action: 'freeze' | 'unfreeze') => {
    setIsFreezing(true);
    try {
      const res = await fetch(`/api/user/${action}`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        toast({ title: "Успех!", description: data.message });
        loadUser();
      } else {
        toast({ title: "Ошибка", description: data.message || "Произошла ошибка", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Ошибка", description: "Ошибка сервера", variant: "destructive" });
    }
    setIsFreezing(false);
  };

  if (loading) return null;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#050505]">
      <Header />
      <main className="relative z-10 flex-1 p-4 pt-32 pb-20 flex flex-col items-center">
        <div className="w-full max-w-5xl space-y-10 animate-in-up">
          
          {/* USER HERO */}
          <div className="flex flex-col md:flex-row items-center gap-8 bg-white/[0.02] border border-white/5 p-10 rounded-[3rem] backdrop-blur-3xl">
            <div className="relative group cursor-pointer" onClick={() => {
              const url = prompt("Введите URL изображения для аватарки:", userData?.avatarUrl || "");
              if (url !== null) {
                fetch("/api/user/avatar", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ avatarUrl: url })
                }).then(res => {
                  if (res.ok) {
                    toast({ title: "Успех!", description: "Аватарка обновлена" });
                    loadUser();
                  }
                });
              }
            }}>
              <div className="absolute -inset-4 bg-purple-600/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="w-32 h-32 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center border-4 border-white/10 relative z-10 overflow-hidden">
                {userData?.avatarUrl ? (
                  <img src={userData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-white" />
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] font-black text-white uppercase">Изменить</span>
                </div>
              </div>
            </div>
            <div className="text-center md:text-left">
              <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                <h1 className="text-5xl font-black uppercase italic tracking-tighter text-white">
                  {userData?.username}
                </h1>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                  userData?.role === 'owner' ? 'bg-purple-600/20 text-purple-500 border-purple-500/30' :
                  userData?.role === 'deputy_owner' ? 'bg-blue-600/20 text-blue-500 border-blue-500/30' :
                  userData?.role === 'admin' ? 'bg-red-600/10 text-red-600 border-red-600/20' :
                  userData?.role === 'moderator' ? 'bg-orange-600/10 text-orange-600 border-orange-600/20' :
                  userData?.role === 'support' ? 'bg-green-600/10 text-green-600 border-green-600/20' :
                  'bg-white/5 text-white/40 border-white/10'
                }`}>
                  {userData?.role === 'owner' ? 'Владелец' : 
                   userData?.role === 'deputy_owner' ? 'Зам. Владельца' : 
                   userData?.role}
                </span>
              </div>
              <p className="text-white/30 text-xs font-medium">{userData?.email}</p>
            </div>
            
            <button 
              onClick={() => { localStorage.clear(); window.location.href = '/'; }}
              className="md:ml-auto p-4 bg-white/5 border border-white/10 rounded-2xl text-white/40 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all group"
            >
              <LogOut className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* SUBSCRIPTION STATUS */}
            <div className="lg:col-span-2 glass-panel p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                <Clock className="w-32 h-32" />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-10">
                  <div className="p-4 bg-purple-600/10 border border-purple-600/20 rounded-2xl">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-black uppercase italic tracking-tight">Подписка</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-1">
                    <p className="text-white/20 text-[10px] font-black uppercase tracking-widest">Текущий тариф</p>
                    <p className="text-3xl font-black uppercase italic text-purple-400">
                      {userData?.subscription === 'none' ? 'ОТСУТСТВУЕТ' : userData?.subscription}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-white/20 text-[10px] font-black uppercase tracking-widest">Действует до</p>
                    <p className="text-3xl font-black uppercase italic">
                      {userData?.subscriptionEnd ? new Date(userData?.subscriptionEnd).toLocaleDateString() : '--.--.----'}
                    </p>
                  </div>
                </div>

                {userData?.subscription !== 'none' && (
                  <div className="mt-10 pt-10 border-t border-white/5">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      {userData?.isFrozen ? (
                        <button 
                          onClick={() => handleFreeze('unfreeze')}
                          disabled={isFreezing}
                          className="glass-button w-full md:w-auto !bg-green-600 !text-white flex items-center justify-center gap-3 px-10 py-5 font-black text-xs group"
                        >
                          <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
                          РАЗМОРОЗИТЬ ПОДПИСКУ
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleFreeze('freeze')}
                          disabled={isFreezing}
                          className="glass-button w-full md:w-auto !bg-blue-600 !text-white flex items-center justify-center gap-3 px-10 py-5 font-black text-xs group"
                        >
                          <Snowflake className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                          ЗАМОРОЗИТЬ (1 РАЗ В МЕСЯЦ)
                        </button>
                      )}
                      <p className="text-[10px] text-white/20 font-black uppercase tracking-widest leading-relaxed text-center md:text-left max-w-xs">
                        {userData?.isFrozen 
                          ? "Ваша подписка временно остановлена. Время не расходуется."
                          : "Заморозка позволяет сохранить оставшееся время подписки, если вы не планируете играть."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ACTIVATION PANEL */}
            <div className="glass-panel p-10 border-purple-500/20 bg-purple-500/[0.02]">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-white/40">
                  <Key className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase italic tracking-tight">Активация</h3>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-white/20 ml-4">Лицензионный ключ</label>
                  <input 
                    type="text" 
                    placeholder="REV-XXXX-XXXX-XXXX"
                    value={activationKey}
                    onChange={(e) => setActivationKey(e.target.value.toUpperCase())}
                    className="glass-input !rounded-[1.5rem] !py-5 font-mono text-center tracking-widest text-lg"
                  />
                </div>
                <button 
                  onClick={handleActivate}
                  disabled={isActivating || !activationKey}
                  className="glass-button w-full !bg-white !text-black !py-5 !rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                >
                  {isActivating ? 'АКТИВАЦИЯ...' : 'АКТИВИРОВАТЬ КЛЮЧ'}
                </button>
              </div>
            </div>
          </div>

          {/* HWID PANEL */}
          <div className="glass-panel p-10 group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <HardDrive className="w-32 h-32" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                <HardDrive className="w-8 h-8 text-white/40" />
              </div>
              <div className="text-center md:text-left space-y-2">
                <h4 className="text-xl font-black uppercase italic tracking-tight">Привязка железа (HWID)</h4>
                <p className="text-white/40 text-xs font-medium max-w-xl">
                  {userData?.hwid 
                    ? `Ваш аккаунт привязан к системе: ${userData.hwid.substring(0, 16)}...`
                    : "HWID еще не привязан. Он будет зафиксирован при первом входе в лоадер."}
                </p>
              </div>
              {userData?.hwid && (
                <div className="md:ml-auto px-6 py-3 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-500 text-[10px] font-black uppercase tracking-widest">
                  АКТИВНО
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
