import Header from "@/components/Header";
import { ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

const faqs = [
  {
    question: "Как запустить клиент?",
    answer: "Скачайте лоадер, запустите его, нажмите Запуск. Клиент автоматически загрузится и запустится. Требуется Java 21.0.9+10."
  },
  {
    question: "Как активировать ключ?",
    answer: "В профиле нажмите кнопку 'Activate Key' и введите лицензионный ключ. Система автоматически проверит ключ и активирует вашу подписку. Ключ будет привязан к вашему аккаунту."
  },
  {
    question: "Безопасно ли это использовать?",
    answer: "Reverse DLC разработан с использованием самых современных технологий защиты. Мы гарантируем приватность ваших данных, но как всегда, используйте на свой риск. Рекомендуем использовать твинк аккаунт."
  },
  {
    question: "Какова длительность подписки?",
    answer: "Мы предлагаем подписки на 30 дней, 180 дней и пожизненный доступ. Все актуальные цены в локальной валюте вы можете найти на странице магазина."
  },
  {
    question: "Как загрузить конфиг?",
    answer: "После первого запуска клиента перейдите в папку Reverse DLC/configs и скопируйте туда ваши конфиг-файлы (.cfg). Они будут автоматически загружены в клиент."
  },
  {
    question: "Поддерживается ли обновление?",
    answer: "Да! Все обновления загружаются автоматически. Вы всегда получаете последнюю версию клиента с новыми функциями и улучшениями безопасности."
  },
  {
    question: "Как обратиться в поддержку?",
    answer: "Присоединитесь к нашему Discord серверу и создайте тикет в канале #support. Наша команда ответит вам в течение 24 часов. Также можно написать в Telegram."
  },
  {
    question: "Можно ли вернуть деньги?",
    answer: "Да, мы предоставляем гарантию возврата денег в течение 7 дней, если вы не довольны. Свяжитесь со службой поддержки в Discord, и мы обработаем ваш возврат."
  }
];

export default function FAQ() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    // Используем тот же фон и параметры, что на главной
    <div 
      className="min-h-screen w-full flex flex-col text-white relative"
      style={{
        backgroundImage: "url('/img/background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Затемняющий слой (Overlay) */}
      <div className="absolute inset-0 bg-black/70 z-0" />

      {/* Контент поверх фона */}
      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <Header />

        <main className="flex-1 pt-32 pb-20 px-6 md:px-12">
          <div className="max-w-3xl mx-auto">

            {/* Заголовок */}
            <div className="text-center mb-16 animate-in-up">
              <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tighter">ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ</h1>
              <p className="text-lg text-white/50">Найдите ответы на все ваши вопросы о Reverse DLC</p>
            </div>

            {/* Список вопросов */}
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <FAQItem
                  key={idx}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={expandedIndex === idx}
                  onToggle={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                  delay={`delay-${(idx % 3 + 1) * 100}`}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function FAQItem({ question, answer, isOpen, onToggle, delay }: any) {
  return (
    <div 
      className={`glass-panel glow-hover p-0 overflow-hidden ${delay} animate-in-up 
      bg-black/30 backdrop-blur-md border border-white/10 rounded-2xl transition-all duration-300
      ${isOpen ? 'ring-1 ring-white/20 bg-black/50' : ''}`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 transition-colors group"
      >
        <h3 className={`text-lg font-semibold text-left transition-colors ${isOpen ? 'text-white' : 'text-white/80 group-hover:text-white'}`}>
          {question}
        </h3>
        <ChevronDown
          className={`w-5 h-5 text-white/50 transition-transform duration-300 ${isOpen ? 'rotate-180 text-white' : ''}`}
        />
      </button>

      {/* Анимация раскрытия */}
      <div 
        className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="px-6 pb-6 border-t border-white/10 pt-4">
          <p className="text-white/60 leading-relaxed italic font-light">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}