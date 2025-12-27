import Header from "@/components/Header";
import { Check, Zap, Crown, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";

// Типизация для валют
type Currency = 'EUR' | 'RUB' | 'UAH';

const CURRENCY_DATA = {
  EUR: { symbol: '€', rate: 1, label: 'EUR' },
  RUB: { symbol: '₽', rate: 100, label: 'RUB' }, 
  UAH: { symbol: '₴', rate: 40, label: 'UAH' }   
};

const FUNPAY_URL = "https://funpay.com/users/17812205/";

const products = [
  {
    id: 1,
    name: "30-дневная подписка",
    description: "Полный доступ на месяц с поддержкой и обновлениями",
    priceBase: 2.99,
    duration: "30 дней",
    features: ["Полный доступ", "Обновления"],
    icon: Zap,
    highlighted: false
  },
  {
    id: 2,
    name: "180-дневная подписка",
    description: "Оптимальное соотношение цены и срока действия",
    priceBase: 5.99,
    duration: "180 дней",
    features: ["Полный доступ", "Ранний доступ к обновлениям"],
    icon: Crown,
    highlighted: true
  },
  {
    id: 3,
    name: "Пожизненный доступ",
    description: "Один раз купить - навсегда пользоваться",
    priceBase: 9.99,
    duration: "Навсегда",
    features: ["Эксклюзивные рп и кфг"],
    icon: Crown,
    highlighted: false
  },
  {
    id: 4,
    name: "Сброс HWID",
    description: "Переопределите вашу информацию железа",
    priceBase: 0.99,
    duration: "Одноразово",
    features: ["Полный сброс HWID", "Мгновенная активация", "Поддержка"],
    icon: Zap,
    highlighted: false
  }
];

export default function Purchase() {
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleBuy = () => {
    // Проверка localStorage только на клиенте
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    if (!isLoggedIn) {
      window.location.href = '/signin';
      return;
    }
    window.open(FUNPAY_URL, '_blank');
  };

  const formatPrice = (priceBase: number) => {
    const { symbol, rate } = CURRENCY_DATA[currency];
    const finalPrice = priceBase * rate;
    return `${symbol}${finalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (!mounted) return null;

  return (
    // 1. Устанавливаем твой фон background.png
    <div 
      className="min-h-screen w-full flex flex-col text-white relative"
      style={{
        backgroundImage: "url('/img/background.png')", // Путь согласно твоему скриншоту
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed', // Чтобы фон стоял на месте при скролле
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* 2. Добавляем затемнение (Overlay), чтобы текст читался */}
      <div className="absolute inset-0 bg-black/70 z-0" />

      {/* 3. Контент оборачиваем в z-10, чтобы он был НАД затемнением */}
      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <Header />

        <main className="flex-1 pt-24 pb-20 px-6 md:px-12">
          <div className="max-w-6xl mx-auto">

            {/* Заголовок и валюты */}
            <div className="text-center mb-16 animate-in-up">
              <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tighter">МАГАЗИН</h1>
              <p className="text-lg text-white/50 mb-8">Оплата производится через проверенную площадку FunPay</p>

              <div className="inline-flex p-1 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
                {(Object.keys(CURRENCY_DATA) as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    onClick={() => setCurrency(cur)}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                      currency === cur 
                      ? 'bg-white text-black shadow-lg' 
                      : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {CURRENCY_DATA[cur].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Сетка товаров */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {products.map((product, idx) => {
                const Icon = product.icon;
                return (
                  <div
                    key={product.id}
                    className={`glass-panel glow-hover p-6 relative overflow-hidden flex flex-col ${delay(idx)} animate-in-up
                      ${product.highlighted ? 'ring-2 ring-white/30 bg-white/[0.08]' : 'border border-white/10'}
                      backdrop-blur-md bg-black/20
                    `}
                  >
                    {product.highlighted && (
                      <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-[10px] font-black text-white tracking-widest">
                        TOP
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">{product.name}</h3>
                      <Icon className="w-5 h-5 text-white/40" />
                    </div>

                    <p className="text-sm text-white/40 mb-6 h-12 leading-tight">{product.description}</p>

                    <div className="mb-6 pb-6 border-b border-white/5">
                      <span className="text-3xl font-black text-white">
                        {formatPrice(product.priceBase)}
                      </span>
                      <span className="text-white/30 ml-2 text-xs uppercase">{product.duration}</span>
                    </div>

                    <ul className="space-y-3 mb-8 flex-1">
                      {product.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm">
                          <Check className="w-3.5 h-3.5 text-white/80 flex-shrink-0" />
                          <span className="text-white/60">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={handleBuy}
                      className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all uppercase text-xs tracking-widest ${
                        product.highlighted 
                        ? 'bg-white text-black hover:bg-neutral-200' 
                        : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      Купить на FunPay
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Инфо-блок */}
            <div className="glass-panel p-8 border border-white/10 text-center max-w-2xl mx-auto backdrop-blur-md bg-black/30">
              <h3 className="text-xl font-bold mb-2">Как происходит оплата?</h3>
              <p className="text-white/50 text-sm">
                После нажатия кнопки вы будете перенаправлены на наш профиль FunPay. 
                Выберите нужный товар в списке лотов, оплатите его, и мы мгновенно выдадим вам ключ и активируем подписку.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

function delay(idx: number) {
  const delays = ['delay-100', 'delay-200', 'delay-300', 'delay-400'];
  return delays[idx % 4];
}