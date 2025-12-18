import Header from "@/components/Header";
import { useEffect, useState, useRef } from "react";
import { User, LogOut, Key, Clock, Download, MoreHorizontal, Upload, Trash2, Terminal } from "lucide-react";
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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 pt-28 pb-10">
        <div className="w-full max-w-4xl flex flex-col gap-6 animate-in-up">
          
          <div className="glass-panel p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center ring-4 ring-white/5">
                    <User className="w-10 h-10 text-white/50" />
                  </div>
                </div>
                
                <div className="text-center md:text-left">
                  <h1 className="text-3xl font-bold mb-1">{user.username}</h1>
                  <div className="flex items-center gap-2 justify-center md:justify-start text-white/50 text-sm">
                    <span className="px-2 py-0.5 rounded bg-white/10 border border-white/5 text-white/80 font-medium">UID: {user.id?.slice(0, 8)}</span>
                    <span>•</span>
                    <span>{user.email}</span>
                  </div>
                </div>
              </div>

              <button onClick={handleLogout} className="glass-button !bg-red-500/10 hover:!bg-red-500/20 !border-red-500/20 text-red-200">
                <LogOut className="w-4 h-4" />
                Выход
              </button>
            </div>

            <div className="h-px bg-white/10 my-8"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ActionButton icon={<Download />} label="Скачать лоадер" />
              <ActionButton icon={<Key />} label="Активировать ключ" />
              <ActionButton icon={<Clock />} label="Продлить подписку" />
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/20 rounded-2xl p-4 flex justify-between items-center border border-white/5">
                <span className="text-white/50">Роль</span>
                <span className={`px-3 py-1 rounded text-sm font-bold border ${user.role === 'admin' ? 'bg-red-500/20 text-red-300 border-red-500/20' : 'bg-blue-500/20 text-blue-300 border-blue-500/20'}`}>
                  {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                </span>
              </div>
              <div className="bg-black/20 rounded-2xl p-4 flex justify-between items-center border border-white/5">
                <span className="text-white/50">Подписка</span>
                <span className={`font-medium ${user.subscription === 'none' ? 'text-white/40' : 'text-green-400'}`}>
                  {subscriptionLabels[user.subscription] || user.subscription}
                </span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Мои конфиги</h2>
              <label className="text-sm px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-2">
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
                    <tr className="border-b border-white/10 text-white/40 text-sm uppercase tracking-wider">
                      <th className="pb-4 font-medium pl-2">Название</th>
                      <th className="pb-4 font-medium">Дата</th>
                      <th className="pb-4 font-medium text-right pr-2">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {configs.map((config) => (
                      <tr key={config.id} className="data-item-hover group">
                        <td className="py-4 pl-2 font-medium">{config.name}</td>
                        <td className="py-4 text-white/50">{formatDate(config.createdAt)}</td>
                        <td className="py-4 text-right pr-2">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleDownloadConfig(config)}
                              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white"
                              title="Скачать"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteConfig(config.id)}
                              className="p-2 hover:bg-red-500/20 rounded-full transition-colors text-white/50 hover:text-red-300"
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
              <div className="py-12 text-center text-white/30">
                <Terminal className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Нет конфигов. Загрузи свой первый конфиг!</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

function ActionButton({ icon, label }: { icon: any, label: string }) {
  return (
    <button className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all group">
      <div className="p-2 rounded-full bg-white/5 group-hover:scale-110 transition-transform">{icon}</div>
      <span className="font-medium">{label}</span>
    </button>
  )
}
