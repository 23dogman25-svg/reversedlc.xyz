import Header from "@/components/Header";
import { ChevronDown, Shield, Zap, Info, HelpCircle, Terminal, Download } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqData = [
  {
    category: "Запуск",
    icon: Download,
    questions: [
      { q: "Как правильно запустить софт?", a: "Скачайте лоадер, распакуйте в отдельную папку, запустите от имени администратора и введите ваш лицензионный ключ." },
      { q: "Нужна ли флешка для запуска?", a: "Нет, наш софт использует виртуальную файловую систему, флешка не требуется." }
    ]
  },
  {
    category: "Безопасность",
    icon: Shield,
    questions: [
      { q: "Есть ли риск бана?", a: "Любой софт — это риск. Однако наши методы обхода Kernel-уровня сводят риск детекта к минимуму." },
      { q: "Что такое Stream Proof?", a: "Это технология, которая полностью скрывает меню и визуалы чита на видео или стриме в Discord/OBS." }
    ]
  },
  {
    category: "Оплата",
    icon: Zap,
    questions: [
      { q: "Как активировать подписку?", a: "После оплаты вы получите ключ. Введите его во вкладке 'Profile' на сайте или прямо в лоадере." },
      { q: "Можно ли заморозить время?", a: "Заморозка доступна только для Lifetime и 180-дневных подписок один раз в месяц." }
    ]
  }
];

export default function FAQ() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      <Header />

      {/* Эффект свечения на фоне */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-blue-600/5 blur-[120px] pointer-events-none" />

      <main className="relative z-10 pt-44 pb-20 px-6 max-w-6xl mx-auto">
        <div className="mb-20 text-center">
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter italic mb-4">
            REVERSE <span className="text-blue-500">FAQ</span>
          </h1>
          <p className="text-white/20 font-bold tracking-[0.4em] text-[10px] uppercase">
            Technical Support Knowledge Base
          </p>
        </div>

        {/* Сетка категорий */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {faqData.map((cat, idx) => (
            <div 
              key={idx}
              className={`p-8 rounded-[2.5rem] border transition-all cursor-pointer ${activeTab === idx ? 'bg-white/5 border-blue-500/50 shadow-2xl' : 'bg-white/[0.02] border-white/5 hover:border-white/10'}`}
              onClick={() => setActiveTab(idx)}
            >
              <cat.icon className={`w-10 h-10 mb-6 ${activeTab === idx ? 'text-blue-500' : 'text-white/20'}`} />
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">{cat.category}</h3>
              <p className="text-white/20 text-xs mt-2 uppercase font-bold tracking-widest">{cat.questions.length} вопросов</p>
            </div>
          ))}
        </div>

        {/* Выбранные вопросы */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="grid gap-4"
            >
              {faqData[activeTab].questions.map((item, i) => (
                <AccordionItem key={i} title={item.q} content={item.a} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function AccordionItem({ title, content }: { title: string, content: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={`rounded-3xl border transition-all ${isOpen ? 'bg-white/[0.04] border-white/10' : 'bg-transparent border-white/5'}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-8 flex items-center justify-between text-left"
      >
        <span className="text-lg font-bold text-white/80">{title}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180 text-blue-500' : 'text-white/10'}`} />
      </button>
      {isOpen && (
        <div className="px-8 pb-8 text-white/40 font-medium italic animate-in-down">
          <div className="h-[1px] w-full bg-white/5 mb-6" />
          {content}
        </div>
      )}
    </div>
  );
}