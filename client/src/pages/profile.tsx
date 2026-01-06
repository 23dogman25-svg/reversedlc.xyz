import Header from "@/components/Header";
import { useEffect, useState, useRef } from "react";
import { User, LogOut, Key, Clock, Download, Upload, Trash2, Terminal, Youtube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ConfigType {
  id: string;
  name: string;
  data: string;
  createdAt: string;
  updatedAt: string;
}

const subscriptionLabels: Record<string, string> = {
  none: "Нет подписки",
  "30days": "30 дней",
  "180days": "180 дней",
  lifetime: "Навсегда",
};

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [configs, setConfigs] = useState<ConfigType[]>([]);
  const [loading, setLoading] = useState(false);
  const [activateModal, setActivateModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
      window.location.href = '/signin';
      return;
    }
    setUser(JSON.parse(userData));
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      const response = await fetch('/api/configs', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setConfigs(data.configs || []);
      }
    } catch (err) {
      console.error('Load configs error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = '/';
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const content = await file.text();
      const response = await fetch('/api/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: file.name.replace(/\.[^.]+$/, ''),
          data: content,
        }),
      });

      if (response.ok) {
        toast({ title: "Успех", description: "Конфиг загружен!" });
        loadConfigs();
      } else {
        toast({ title: "Ошибка", description: "Не удалось загрузить конфиг", variant: "destructive" });
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast({ title: "Ошибка", description: "Ошибка загрузки", variant: "destructive" });
    }
    setLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadConfig = (config: ConfigType) => {
    const blob = new Blob([config.data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.name}.cfg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteConfig = async (configId: string) => {
    try {
      const response = await fetch(`/api/configs/${configId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        toast({ title: "Удалено", description: "Конфиг удалён" });
        loadConfigs();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleActivate = async () => {
    try {
      const response = await fetch('/api/auth/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ key: keyInput }),
      });

      if (response.ok) {
        const data = await response.json();
        toast({ title: "Успех", description: data.message });
        setActivateModal(false);
        setKeyInput('');
        const updatedUser = { ...user, subscription: data.subscription, subscriptionEnd: data.subscriptionEnd };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        setUser(updatedUser);
      } else {
        const err = await response.json();
        toast({ title: "Ошибка", description: err.error, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Ошибка", description: "Ошибка активации", variant: "destructive" });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (!user) return null;

  return (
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
      <div className="absolute inset-0 bg-black/75 z-0" />

      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <Header />

        <main className="flex-1 flex items-center justify-center p-4 pt-28 pb-10">
          <div className="w-full max-w-4xl flex flex-col gap-6 animate-in-up">

            <div className="glass-panel p-8 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">

                <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-white/20 to-transparent flex items-center justify-center ring-1 ring-white/20 shadow-2xl backdrop-blur-md">
                      <User className="w-10 h-10 text-white" />
                    </div>
                    {user.role === 'admin' && (
                      <div className="absolute -top-2 -right-2 bg-red-500 text-[10px] font-black px-2 py-0.5 rounded-full ring-4 ring-[#0a0a0a]">
                        PRO
                      </div>
                    )}
                  </div>

                  <div>
                    <h1 className="text-4xl font-black mb-1 tracking-tighter uppercase">{user.username}</h1>
                    <div className="flex flex-wrap items-center gap-2 justify-center md:justify-start text-white/50 text-xs">
                      <span className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white/70 font-mono">UID: {user.id?.slice(0, 8)}</span>
                      <span className="opacity-30">•</span>
                      <span className="font-medium tracking-wide italic">{user.email}</span>
                    </div>
                  </div>
                </div>

                <button onClick={handleLogout} className="glass-button !bg-red-500/10 hover:!bg-red-500/20 !border-red-500/20 text-red-300 !px-6 !py-3 rounded-2xl flex items-center gap-2 transition-all active:scale-95">
                  <LogOut className="w-4 h-4" />
                  Выход
                </button>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-10"></div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ActionButton icon={<Download className="w-5 h-5" />} label="Скачать лоадер" />
                <ActionButton 
                  icon={<Key className="w-5 h-5" />} 
                  label="Активировать ключ" 
                  onClick={() => setActivateModal(true)}
                />
                <ActionButton 
                  icon={<Clock className="w-5 h-5" />} 
                  label="Продлить доступ" 
                  onClick={() => window.location.href = '/purchase'}
                />
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/[0.03] rounded-2xl p-5 flex justify-between items-center border border-white/5 backdrop-blur-sm">
                  <span className="text-white/40 uppercase text-[10px] font-bold tracking-widest">Статус роли</span>
                  <div className="flex items-center gap-2">
                    {(user.role === 'youtuber' || user.role === 'admin') && (
                      <button 
                        onClick={() => window.location.href = '/youtube'}
                        className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all mr-2"
                        title="YouTube Кабинет"
                      >
                        <Youtube className="w-4 h-4 text-red-500" />
                      </button>
                    )}
                    <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-tighter border ${user.role === 'admin' ? 'bg-red-500/20 text-red-400 border-red-500/20' : user.role === 'youtuber' ? 'bg-purple-500/20 text-purple-400 border-purple-500/20' : 'bg-blue-500/20 text-blue-400 border-blue-500/20'}`}>
                      {user.role === 'admin' ? 'Администратор' : user.role === 'youtuber' ? 'Ютубер' : 'Пользователь'}
                    </span>
                  </div>
                </div>
                <div className="bg-white/[0.03] rounded-2xl p-5 flex justify-between items-center border border-white/5 backdrop-blur-sm">
                  <span className="text-white/40 uppercase text-[10px] font-bold tracking-widest">Подписка</span>
                  <span className={`font-black text-sm uppercase tracking-tighter ${user.subscription === 'none' ? 'text-white/20' : 'text-green-400'}`}>
                    {subscriptionLabels[user.subscription] || user.subscription}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-panel p-8 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <Terminal className="w-6 h-6 text-white/70" />
                  <h2 className="text-2xl font-black uppercase tracking-tighter">Конфигурации</h2>
                </div>
                <label className="text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer flex items-center gap-2 active:scale-95">
                  <Upload className="w-4 h-4" />
                  Загрузить
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".cfg,.json,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={loading}
                  />
                </label>
              </div>

              {configs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-white/30 text-[10px] uppercase tracking-widest font-black">
                        <th className="pb-4 pl-2 font-bold">Название файла</th>
                        <th className="pb-4 font-bold">Создан</th>
                        <th className="pb-4 text-right pr-2 font-bold">Управление</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {configs.map((config) => (
                        <tr key={config.id} className="group hover:bg-white/[0.02] transition-colors">
                          <td className="py-5 pl-2 font-bold text-white/80 group-hover:text-white transition-colors">{config.name}</td>
                          <td className="py-5 text-white/40 text-sm italic">{formatDate(config.createdAt)}</td>
                          <td className="py-5 text-right pr-2">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                onClick={() => handleDownloadConfig(config)}
                                className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/40 hover:text-white"
                                title="Скачать"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteConfig(config.id)}
                                className="p-2.5 bg-red-500/5 hover:bg-red-500/20 rounded-xl transition-all text-white/30 hover:text-red-400"
                                title="Удалить"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-16 text-center border-2 border-dashed border-white/5 rounded-3xl">
                  <Terminal className="w-12 h-12 mx-auto mb-4 text-white/10" />
                  <p className="text-white/20 uppercase text-xs font-black tracking-widest">Список пуст</p>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>

      {activateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="glass-panel p-8 max-w-md w-full border border-white/10 rounded-3xl bg-black/80 shadow-2xl scale-in">
            <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Активация ключа</h3>
            <p className="text-white/40 text-xs mb-6 uppercase font-bold tracking-widest">Введите лицензионный код (REV-XXXX-XXXX-XXXX)</p>
            <input 
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="REV-..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-mono tracking-widest outline-none focus:ring-1 ring-white/20 mb-6"
            />
            <div className="flex gap-4">
              <button 
                onClick={handleActivate}
                className="flex-1 py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-neutral-200 transition-all active:scale-95"
              >
                Активировать
              </button>
              <button 
                onClick={() => setActivateModal(false)}
                className="px-6 py-4 bg-white/5 text-white/50 border border-white/10 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({ icon, label, onClick }: { icon: any, label: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center justify-center gap-3 p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all group active:scale-[0.98]"
    >
      <div className="p-2.5 rounded-xl bg-white/5 group-hover:bg-white/10 group-hover:scale-110 transition-all text-white/70 group-hover:text-white shadow-lg">
        {icon}
      </div>
      <span className="font-bold uppercase tracking-tighter text-sm text-white/80 group-hover:text-white">{label}</span>
    </button>
  );
}
