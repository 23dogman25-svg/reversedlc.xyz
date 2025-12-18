import Header from "@/components/Header";
import { Check, Zap, Crown } from "lucide-react";
import { useState } from "react";

const products = [
  {
    id: 1,
    name: "30-дневная подписка",
    description: "Полный доступ на месяц с поддержкой и обновлениями",
    price: 7.99,
    duration: "30 дней",
    features: ["Полный доступ", "Обновления", "Поддержка", "Облачные конфиги"],
    icon: Zap,
    highlighted: false
  },
  {
    id: 2,
    name: "180-дневная подписка",
    description: "Оптимальное соотношение цены и срока действия",
    price: 34.99,
    duration: "180 дней",
    features: ["Полный доступ", "Приоритетная поддержка", "Облачные конфиги", "Ранний доступ к обновлениям"],
    icon: Crown,
    highlighted: true
  },
  {
    id: 3,
    name: "Пожизненный доступ",
    description: "Один раз купить - навсегда пользоваться",
    price: 89.99,
    duration: "Навсегда",
    features: ["Пожизненный доступ", "VIP поддержка 24/7", "Облачные конфиги", "Эксклюзивные функции"],
    icon: Crown,
    highlighted: false
  },
  {
    id: 4,
    name: "Сброс HWID",
    description: "Переопределите вашу информацию железа",
    price: 4.99,
    duration: "Одноразово",
    features: ["Полный сброс HWID", "Мгновенная активация", "Поддержка"],
    icon: Zap,
    highlighted: false
  }
];

export default function Purchase() {
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("card");
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const [loading, setLoading] = useState(false);

  const handleBuy = (productId: number) => {
    if (!isLoggedIn) {
      window.location.href = '/signin';
      return;
    }
    setSelectedProduct(productId);
  };

  const handleCheckout = () => {
    setLoading(true);
    setTimeout(() => {
      alert('✅ Покупка успешна! Проверьте ваш профиль.');
      setSelectedProduct(null);
      setLoading(false);
    }, 1500);
  };

  const selectedProductData = products.find(p => p.id === selectedProduct);

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-20 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16 animate-in-up">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">Магазин</h1>
            <p className="text-lg text-white/50">Выберите подписку, которая подходит вам</p>
          </div>

          {/* Products Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {products.map((product, idx) => {
              const Icon = product.icon;
              return (
                <div
                  key={product.id}
                  className={`glass-panel glow-hover p-6 relative overflow-hidden ${delay(idx)} animate-in-up
                    ${product.highlighted ? 'ring-2 ring-white/30 bg-white/[0.08]' : ''}
                  `}
                >
                  {product.highlighted && (
                    <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-bold text-white">
                      ПОПУЛЯРНО
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex-1">{product.name}</h3>
                    <Icon className="w-6 h-6 text-white/40" />
                  </div>

                  <p className="text-sm text-white/50 mb-6 h-10">{product.description}</p>

                  <div className="mb-6 pb-6 border-b border-white/10">
                    <span className="text-4xl font-bold text-white">€{product.price.toFixed(2)}</span>
                    <span className="text-white/50 ml-2 text-sm">{product.duration}</span>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {product.features.slice(0, 3).map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <Check className="w-4 h-4 text-green-400/70 flex-shrink-0" />
                        <span className="text-white/70">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleBuy(product.id)}
                    className={`w-full glass-button justify-center ${
                      product.highlighted ? '!bg-white/20 !text-white' : ''
                    }`}
                  >
                    Купить сейчас
                  </button>
                </div>
              );
            })}
          </div>

          {/* Payment Modal */}
          {selectedProduct && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="glass-panel w-full max-w-md p-8 animate-in-up">
                <h2 className="text-2xl font-bold mb-2">{selectedProductData?.name}</h2>
                <p className="text-white/50 mb-6">€{selectedProductData?.price.toFixed(2)}</p>

                <div className="space-y-4 mb-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Способ оплаты</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="glass-input w-full"
                    >
                      <option value="card">Банковская карта</option>
                      <option value="crypto">Криптовалюта</option>
                      <option value="paypal">PayPal</option>
                      <option value="other">Другое</option>
                    </select>
                  </div>

                  {paymentMethod === 'card' && (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">Номер карты</label>
                        <input type="text" placeholder="4532 1488 0343 6467" className="glass-input w-full" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-white/80">MM/YY</label>
                          <input type="text" placeholder="12/25" className="glass-input w-full" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-white/80">CVC</label>
                          <input type="text" placeholder="123" className="glass-input w-full" />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="flex-1 px-4 py-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleCheckout}
                    disabled={loading}
                    className="flex-1 glass-button justify-center disabled:opacity-50"
                  >
                    {loading ? '⏳ Обработка...' : `Оплатить €${selectedProductData?.price.toFixed(2)}`}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function delay(idx: number) {
  const delays = ['delay-100', 'delay-200', 'delay-300', 'delay-100'];
  return delays[idx % 4];
}
