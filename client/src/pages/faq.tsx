import Header from "@/components/Header";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "Как запустить клиент?",
    answer: "Скачайте загрузчик со страницы Store, запустите его, выберите объем оперативной памяти (не более 8 ГБ) и нажмите Start. Клиент автоматически загрузится и запустится. Требуется Java 8 или выше."
  },
  {
    question: "Как активировать ключ?",
    answer: "В профиле нажмите кнопку 'Activate Key' и введите лицензионный ключ. Система автоматически проверит ключ и активирует вашу подписку. Ключ будет привязан к вашему аккаунту."
  },
  {
    question: "Безопасно ли это использовать?",
    answer: "Reverse DLC разработан с использованием самых современных технологий защиты. Мы гарантируем приватность ваших данных, но как всегда, используйте на свой риск. Рекомендуем использовать выделенный аккаунт."
  },
  {
    question: "Какова длительность подписки?",
    answer: "Мы предлагаем подписки на 30 дней (€7.99), 180 дней (€34.99) и пожизненный доступ (€89.99). Подписка автоматически активируется после активации ключа."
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
    answer: "Да, мы предоставляем гарантию возврата денег в течение 7 дней, если вы не довольны. Свяжитесь со службой поддержки, и мы обработаем ваш возврат."
  }
];

export default function FAQ() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-20 px-6 md:px-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-16 animate-in-up">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white">Часто Задаваемые Вопросы</h1>
            <p className="text-lg text-white/50">Найдите ответы на все ваши вопросы</p>
          </div>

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
  );
}

function FAQItem({ question, answer, isOpen, onToggle, delay }: any) {
  return (
    <div className={`glass-panel p-0 overflow-hidden transition-all ${delay} animate-in-up`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 hover:bg-white/[0.03] transition-colors"
      >
        <h3 className="text-lg font-semibold text-left text-white">{question}</h3>
        <ChevronDown
          className={`w-5 h-5 text-white/50 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="px-6 pb-6 border-t border-white/10 pt-4">
          <p className="text-white/70 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}
