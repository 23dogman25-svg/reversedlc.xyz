import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { 
  Users, Wallet, TrendingUp, Star, ShieldCheck, Zap, 
  Gift, Copy, Trash2, ArrowLeft, Loader2, MessageSquare 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function YoutubeCabinet() {
  const [promo, setPromo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [promoName, setPromoName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData) { setLocation('/signin'); return; }
    const parsed = JSON.parse(userData);
    if (parsed.role !== 'youtuber' && parsed.role !== 'admin') {
      setLocation('/profile');
      return;
    }
    fetchMyPromo();
  }, [setLocation]);

  const fetchMyPromo = async () => {
    try {
      const res = await fetch('/api/promo/my');
      if (res.ok) {
        const data = await res.json();
        if (data.promo) setPromo(data.promo);
      }
    } catch (e) { console.error("Ошибка загрузки"); }
    setLoading(false);
  };

  const createPromo = async () => {
    if (promoName.length < 3) return toast({ title: "Ошибка", description: "Минимум 3 символа", variant: "destructive" });
    setIsCreating(true);
    try {
      const res = await fetch('/api/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoName.toUpperCase(), discount: 5 })
      });
      if (res.ok) {
        toast({ title: "Успех", description: "Промокод создан!" });
        fetchMyPromo();
      }
    } catch (e) { toast({ title: "Ошибка сервера" }); }
    setIsCreating(false);
  };

  const deletePromo = async () => {
    if (!confirm('Удалить промокод?')) return;
    try {
      const res = await fetch(`/api/promo/${promo.id}`, { method: 'DELETE' });
      if (res.ok) { setPromo(null); toast({ title: "Удалено" }); }
    } catch (e) { console.error(e); }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen w-full bg-[#020202] text-white selection:bg-red-600/30">
      <Header />
      <main className="max-w-6xl mx-auto pt-36 p-6 pb-24 animate-in fade-in duration-1000">

        <button onClick={() => setLocation('/profile')} className="flex items-center gap-2 text-white/20 hover:text-white mb-12 uppercase text-[9px] font-black tracking-[0.4em] transition-all">
          <ArrowLeft size={14} /> Назад
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Слева: статус */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-10 rounded-[3rem] bg-gradient-to-b from-red-600/10 to-transparent border border-red-600/20 relative overflow-hidden">
              <Star className="absolute -right-6 -top-6 w-32 h-32 text-red-600/5" />
              <div className="relative z-10">
                <div className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-4">Partner</div>
                <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-8 leading-none">Media<br/>Cabinet</h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-3"><ShieldCheck size={16} className="text-red-600" /> <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Верифицирован</span></div>
                  <div className="flex items-center gap-3"><Zap size={16} className="text-red-600" /> <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Бонус 10%</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Справа: Промокод и Статистика */}
          <div className="lg:col-span-8">
            {!promo ? (
              <div className="h-full p-20 rounded-[3.5rem] bg-[#050505] border border-white/5 text-center">
                <Gift className="w-12 h-12 text-red-600 mx-auto mb-8" />
                <h2 className="text-4xl font-black uppercase italic mb-8">Новый промокод</h2>
                <input type="text" value={promoName} onChange={(e) => setPromoName(e.target.value.toUpperCase())} placeholder="НИКНЕЙМ" 
                  className="w-full bg-black border-2 border-white/5 rounded-3xl py-6 px-8 text-center text-3xl font-black uppercase outline-none focus:border-red-600/50 mb-6 transition-all" />
                <button onClick={createPromo} disabled={isCreating} className="w-full py-6 bg-white text-black hover:bg-red-600 hover:text-white font-black uppercase text-[11px] tracking-widest rounded-3xl transition-all">
                  {isCreating ? <Loader2 className="animate-spin mx-auto" /> : "Создать"}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="p-12 rounded-[4rem] bg-white text-black flex flex-col md:flex-row justify-between items-center gap-8">
                  <div>
                    <span className="text-[10px] font-black text-black/20 uppercase tracking-[0.4em] mb-2 block">Ваш активный код</span>
                    <div className="text-7xl md:text-8xl font-black uppercase italic tracking-tighter leading-none">{promo.code}</div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => { navigator.clipboard.writeText(promo.code); toast({title: "Скопировано"}); }} className="p-6 bg-black text-white rounded-3xl hover:scale-105 transition-all"><Copy /></button>
                    <button onClick={deletePromo} className="p-6 bg-red-600 text-white rounded-3xl hover:scale-105 transition-all"><Trash2 /></button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatItem label="Использований" value={promo.activations} icon={<Users className="text-red-600" />} />
                  <StatItem label="Переходов" value={promo.successfulPurchases} icon={<Wallet className="text-red-600" />} />
                  <StatItem label="Профит (EST)" value={`${(promo.successfulPurchases * 50)}₽`} icon={<TrendingUp className="text-red-600" />} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatItem({ label, value, icon }: any) {
  return (
    <div className="p-10 rounded-[3rem] bg-[#050505] border border-white/5">
      <div className="flex items-center gap-3 mb-6">
        {icon} <span className="text-[10px] font-black uppercase tracking-widest text-white/20">{label}</span>
      </div>
      <div className="text-5xl font-black italic tracking-tighter">{value || 0}</div>
    </div>
  );
}