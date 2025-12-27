import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Youtube, Tag, TrendingUp, History, Trash2, Copy, Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function YoutubeCabinet() {
  const [user, setUser] = useState<any>(null);
  const [promo, setPromo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [promoName, setPromoName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
      setLocation('/signin');
      return;
    }
    const parsed = JSON.parse(userData);
    if (parsed.role !== 'youtuber' && parsed.role !== 'admin') {
      setLocation('/profile');
      return;
    }
    setUser(parsed);
    loadPromo();
  }, []);

  const loadPromo = async () => {
    try {
      const response = await fetch('/api/promo/my', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setPromo(data.promo);
      }
    } catch (err) {
      console.error('Load promo error:', err);
    }
    setLoading(false);
  };

  const createPromo = async () => {
    if (promoName.length < 3) {
      toast({ title: "Ошибка", description: "Минимум 3 символа", variant: "destructive" });
      return;
    }
    setIsCreating(true);
    try {
      const response = await fetch('/api/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code: promoName.toUpperCase(), discount: 5 }),
      });
      if (response.ok) {
        toast({ title: "Успех", description: "Промокод создан!" });
        loadPromo();
      } else {
        const err = await response.json();
        toast({ title: "Ошибка", description: err.error || "Не удалось создать", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Ошибка", description: "Ошибка сервера", variant: "destructive" });
    }
    setIsCreating(false);
  };

  const deletePromo = async () => {
    if (!confirm('Удалить промокод?')) return;
    try {
      const response = await fetch(`/api/promo/${promo.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        toast({ title: "Удалено", description: "Промокод удален" });
        setPromo(null);
      }
    } catch (err) {
      toast({ title: "Ошибка", description: "Не удалось удалить", variant: "destructive" });
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />
      
      <main className="flex-1 flex flex-col items-center p-4 pt-28 pb-20">
        <div className="w-full max-w-5xl animate-in-up">
          <button onClick={() => setLocation('/profile')} className="flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Назад в профиль
          </button>

          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
              <Youtube className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">YouTube Кабинет</h1>
              <p className="text-white/50">Управление промокодами для ваших подписчиков</p>
            </div>
          </div>

          {!promo ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 glass-panel p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Tag className="w-6 h-6 text-purple-400" />
                  <h2 className="text-xl font-bold">Создайте промокод</h2>
                </div>
                <p className="text-white/50 mb-8">Создайте промокод для предоставления скидки 5% вашим подписчикам при покупке подписки</p>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-white/50 ml-1">Название промокода (3-12 символов)</label>
                    <input 
                      type="text" 
                      placeholder="MYCODE123" 
                      className="glass-input uppercase"
                      value={promoName}
                      onChange={(e) => setPromoName(e.target.value.slice(0, 12))}
                    />
                  </div>
                  <button 
                    onClick={createPromo}
                    disabled={isCreating}
                    className="glass-button w-full justify-center !py-4 !bg-purple-500/20 hover:!bg-purple-500/30"
                  >
                    {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Создать промокод"}
                  </button>
                </div>
              </div>

              <div className="glass-panel p-8">
                <h3 className="text-lg font-bold mb-4">Параметры</h3>
                <ul className="space-y-4 text-sm text-white/60">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                    <span>Скидка: <b className="text-white">5% (фиксированная)</b></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                    <span>Максимум активаций: <b className="text-white">Без ограничений</b></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                    <span>Вы можете создать только <b className="text-white">1 промокод</b></span>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="glass-panel p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold">Ваш промокод</h2>
                  <button onClick={deletePromo} className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-2 text-sm">
                    <Trash2 className="w-4 h-4" /> Удалить
                  </button>
                </div>
                
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-6">
                    <div className="text-4xl font-black tracking-widest text-purple-400">{promo.code}</div>
                    <div className="h-10 w-px bg-white/10 hidden md:block" />
                    <div className="text-center md:text-left">
                      <div className="text-sm text-white/50 mb-1">Скидка</div>
                      <div className="text-xl font-bold">{promo.discount}%</div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(promo.code);
                      toast({ title: "Скопировано", description: "Промокод в буфере обмена" });
                    }}
                    className="glass-button !bg-white/10"
                  >
                    <Copy className="w-4 h-4" /> Copy
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-8">
                  <div className="text-white/50 text-sm mb-2">Всего активаций</div>
                  <div className="text-4xl font-bold">{promo.activations || 0}</div>
                </div>
                <div className="glass-panel p-8">
                  <div className="text-white/50 text-sm mb-2">Успешных покупок</div>
                  <div className="text-4xl font-bold text-green-400">{promo.successfulPurchases || 0}</div>
                </div>
                <div className="glass-panel p-8">
                  <div className="text-white/50 text-sm mb-2">Общая скидка</div>
                  <div className="text-4xl font-bold text-purple-400">{promo.totalSavings || 0}₽</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}