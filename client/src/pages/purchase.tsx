import Header from "@/components/Header";
import { Check, Zap, Crown, ExternalLink, Ticket, ShieldCheck, CreditCard, Sparkles, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

type Currency = 'EUR' | 'RUB' | 'UAH';

const CURRENCY_DATA = {
  EUR: { symbol: '€', label: 'EUR' },
  RUB: { symbol: '₽', label: 'RUB' }, 
  UAH: { symbol: '₴', label: 'UAH' }   
};

const FUNPAY_URL = "https://funpay.com/users/17812205/";

// Твой оригинальный массив продуктов
const products = [
  { 
    id: 1, 
    name: "30 ДНЕЙ", 
    description: "Полный доступ на месяц", 
    priceBase: 1.99, // Цена в EUR (базовая)
    duration: "МЕСЯЦ", 
    features: ["Все функции", "Тех. поддержка", "Обновления"], 
    icon: Zap, 
    highlighted: false 
  },
  { 
    id: 2, 
    name: "180 ДНЕЙ", 
    description: "Оптимальный выбор для игрока", 
    priceBase: 5.99, 
    duration: "ПОЛГОДА", 
    features: ["Бета-билды", "Приоритет", "Скидка 20%"], 
    icon: Crown, 
    highlighted: true 
  },
  { 
    id: 3, 
    name: "Навсегда", 
    description: "Пожизненный доступ к софту", 
    priceBase: 9.99, 
    duration: "НАВСЕГДА", 
    features: ["Роль в Discord", "Эксклюзив", "Безлимит"], 
    icon: ShieldCheck, 
    highlighted: false 
  },
  { 
    id: 4, 
    name: "HWID RESET", 
    description: "Сброс привязки вашего ПК", 
    priceBase: 0.99, 
    duration: "РАЗОВО", 
    features: ["Мгновенно", "Автоматически", "24/7"], 
    icon: CreditCard, 
    highlighted: false 
  }
];

export default function Purchase() {
  const [currency, setCurrency] = useState<Currency>('RUB');
  const [rates, setRates] = useState({ RUB: 95, UAH: 45 });
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0); // Скидка в долях (0.05 = 5%)
  const [loadingPromo, setLoadingPromo] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    // Обновление курсов валют
    fetch('https://open.er-api.com/v6/latest/EUR')
      .then(res => res.json())
      .then(data => data.rates && setRates({ RUB: data.rates.RUB, UAH: data.rates.UAH }))
      .catch(() => console.log("Курсы валют не загружены, используем дефолт"));
  }, []);

  // ЛОГИКА ПРОВЕРКИ ПРОМОКОДА
  useEffect(() => {
    const checkPromo = async () => {
      const cleanPromo = promo.trim().toUpperCase();
      if (cleanPromo.length < 3) {
        setDiscount(0);
        return;
      }
      setLoadingPromo(true);
      try {
        const res = await fetch(`/api/promo/check?code=${cleanPromo}`);
        if (res.ok) {
          const data = await res.json();
          // Если в базе лежит "5", устанавливаем 0.05
          setDiscount(Number(data.discount) / 100);
        } else {
          setDiscount(0);
        }
      } catch (e) {
        setDiscount(0);
      }
      setLoadingPromo(false);
    };

    const timer = setTimeout(checkPromo, 600);
    return () => clearTimeout(timer);
  }, [promo]);

  // ФУНКЦИЯ ПОКУПКИ С ТРЕКИНГОМ
  const handleBuy = async (productName: string) => {
    const userJson = localStorage.getItem('currentUser');
    if (!userJson) {
      toast({ title: "Ошибка", description: "Войдите в систему", variant: "destructive" });
      return;
    }

    if (discount > 0 && promo) {
      try {
        await fetch('/api/promo/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: promo.toUpperCase() })
        });
      } catch (e) {
        console.error("Ошибка записи статистики");
      }
    }
    window.open(FUNPAY_URL, '_blank');
  };

  // ФУНКЦИЯ РАСЧЕТА ЦЕНЫ (Главное исправление)
  const getFormattedPrice = (priceBase: number) => {
    const rate = currency === 'EUR' ? 1 : rates[currency as 'RUB' | 'UAH'];
    // Считаем: (Базовая цена * Курс) * (1 - Скидка)
    const finalPrice = (priceBase * rate) * (1 - discount);

    return `${CURRENCY_DATA[currency].symbol}${finalPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen w-full bg-[#030303] text-white selection:bg-white selection:text-black font-sans overflow-x-hidden">
      <div className="fixed inset-0 z-0 opacity-30 pointer-events-none" style={{ backgroundImage: "url('/img/background.png')", backgroundSize: 'cover' }} />
      <div className="fixed inset-0 bg-gradient-to-b from-black/0 via-[#030303]/90 to-[#030303] z-0" />

      <div className="relative z-10 flex flex-col w-full">
        <Header />

        <main className="pt-44 pb-32 px-6">
          <div className="max-w-7xl mx-auto">

            {/* Заголовок */}
            <div className="text-center mb-24 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                <span className="text-[10px] font-black tracking-[0.3em] uppercase opacity-50">Лицензионные ключи</span>
              </div>
              <h1 className="text-6xl md:text-9xl font-black tracking-[-0.05em] uppercase italic mb-6 leading-none">
                ТАРИФЫ <span className="text-white/20">DLC</span>
              </h1>
            </div>

            {/* Панель управления (Валюты + Промокод) */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-20">
              <div className="p-1 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex items-center">
                {(Object.keys(CURRENCY_DATA) as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    onClick={() => setCurrency(cur)}
                    className={`px-8 py-3.5 rounded-xl text-[10px] font-black tracking-widest transition-all duration-300 ${
                      currency === cur ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'text-white/30 hover:text-white'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>

              <div className="relative group">
                <div className={`absolute inset-0 bg-white/10 blur-xl rounded-2xl transition-opacity duration-500 ${discount > 0 ? 'opacity-20' : 'opacity-0'}`} />
                <input
                  type="text"
                  placeholder="ПРОМОКОД"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value.toUpperCase())}
                  className={`relative bg-white/5 border rounded-2xl px-12 py-4 text-[11px] font-black uppercase tracking-[0.2em] focus:outline-none transition-all duration-500 w-[280px] ${
                    discount > 0 ? 'border-green-500/50 text-green-500 bg-green-500/5' : 'border-white/10 focus:border-white/30'
                  }`}
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  {loadingPromo ? <Loader2 className="w-4 h-4 animate-spin opacity-30" /> : <Ticket className={`w-4 h-4 ${discount > 0 ? 'text-green-500' : 'opacity-20'}`} />}
                </div>
                {discount > 0 && (
                  <div className="absolute -top-3 -right-3 bg-green-500 text-black text-[9px] font-black px-2 py-1 rounded-lg animate-bounce">
                    -{discount * 100}%
                  </div>
                )}
              </div>
            </div>

            {/* Сетка товаров */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24">
              {products.map((product) => (
                <div
                  key={product.id}
                  className={`relative group p-10 rounded-[3rem] transition-all duration-700 ${
                    product.highlighted 
                      ? 'bg-white text-black scale-105 shadow-[0_40px_80px_rgba(255,255,255,0.1)]' 
                      : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-12">
                    <div className={`p-4 rounded-2xl transition-transform duration-500 group-hover:scale-110 ${product.highlighted ? 'bg-black/5' : 'bg-white/5'}`}>
                      <product.icon className={`w-6 h-6 ${product.highlighted ? 'text-black' : 'text-white'}`} />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest opacity-40`}>{product.duration}</span>
                  </div>

                  <div className="space-y-2 mb-8">
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-tight">{product.name}</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-wide opacity-40`}>{product.description}</p>
                  </div>

                  <div className="mb-12">
                    <div className="text-5xl font-black italic tracking-tighter flex items-center gap-2">
                      {getFormattedPrice(product.priceBase)}
                      {discount > 0 && <Sparkles className="w-5 h-5 text-green-500 animate-pulse" />}
                    </div>
                  </div>

                  <div className="space-y-4 mb-12">
                    {product.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full ${product.highlighted ? 'bg-black/20' : 'bg-white/20'}`} />
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => handleBuy(product.name)}
                    className={`w-full py-6 rounded-[1.5rem] flex items-center justify-center gap-3 font-black text-[10px] tracking-[0.2em] transition-all duration-300 active:scale-95 ${
                      product.highlighted 
                        ? 'bg-black text-white hover:bg-neutral-800' 
                        : 'bg-white text-black hover:shadow-[0_20px_40px_rgba(255,255,255,0.1)]'
                    }`}
                  >
                    КУПИТЬ <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}