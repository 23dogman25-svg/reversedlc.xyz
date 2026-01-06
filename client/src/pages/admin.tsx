import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { User, LogOut, Edit, Trash2, Shield, Users, Clock, Key, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserType {
  id: string;
  username: string;
  email: string;
  role: string;
  subscription: string;
}

interface LicenseKey {
  id: string;
  key: string;
  planId: string;
  durationDays: number;
  isUsed: boolean;
  usedBy?: string;
  usedAt?: string;
  createdAt: string;
}

const subscriptionLabels: Record<string, string> = {
  none: "Нет",
  "30days": "30 дней",
  "180days": "180 дней",
  lifetime: "Навсегда",
};

export default function Admin() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [keys, setKeys] = useState<LicenseKey[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<UserType>>({});
  const [genData, setGenData] = useState({ planId: '30days', durationDays: '30' });
  const { toast } = useToast();

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
      window.location.href = '/signin';
      return;
    }
    const user = JSON.parse(userData);
    if (user.role !== 'admin') {
      window.location.href = '/';
      return;
    }
    setCurrentUser(user);
    loadUsers();
    loadKeys();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Load users error:', err);
    }
  };

  const loadKeys = async () => {
    try {
      const response = await fetch('/api/admin/keys', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setKeys(data.keys || []);
      }
    } catch (err) {
      console.error('Load keys error:', err);
    }
  };

  const generateKey = async () => {
    try {
      const response = await fetch('/api/admin/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(genData),
      });

      if (response.ok) {
        toast({ title: "Успех", description: "Ключ сгенерирован" });
        loadKeys();
      }
    } catch (err) {
      toast({ title: "Ошибка", description: "Не удалось создать ключ", variant: "destructive" });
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

  const startEdit = (user: UserType) => {
    setEditingId(user.id);
    setEditData({ ...user });
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      const response = await fetch(`/api/admin/users/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        toast({ title: "Успех", description: "Пользователь обновлён" });
        setEditingId(null);
        if (currentUser?.id === editingId) {
          const updated = { ...currentUser, ...editData };
          localStorage.setItem('currentUser', JSON.stringify(updated));
          setCurrentUser(updated);
        }
        loadUsers();
      }
    } catch (err) {
      toast({ title: "Ошибка", description: "Не удалось обновить", variant: "destructive" });
    }
  };

  const deleteUser = async (id: string) => {
    if (confirm('Удалить пользователя?')) {
      try {
        const response = await fetch(`/api/admin/users/${id}`, {
          method: 'DELETE',
          credentials: 'include',
        });
        if (response.ok) {
          toast({ title: "Удалено", description: "Пользователь удалён" });
          if (currentUser?.id === id) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');
            window.location.href = '/';
          } else {
            loadUsers();
          }
        }
      } catch (err) {
        toast({ title: "Ошибка", description: "Не удалось удалить", variant: "destructive" });
      }
    }
  };

  if (!currentUser) return null;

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
      <div className="absolute inset-0 bg-black/80 z-0" />

      <div className="relative z-10 flex flex-col min-h-screen w-full">
        <Header />

        <main className="flex-1 flex flex-col items-center p-4 pt-28 pb-10">
          <div className="w-full max-w-6xl flex flex-col gap-6 animate-in-up">

            <div className="glass-panel p-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
                    <Shield className="w-8 h-8 text-red-400" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold tracking-tighter">ПАНЕЛЬ АДМИНА</h1>
                    <p className="text-white/40 text-sm italic">Управление доступом Reverse DLC</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="glass-button !bg-red-500/10 hover:!bg-red-500/20 !border-red-500/20 text-red-200 !px-6 !py-3 rounded-xl flex items-center gap-2 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Выход
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="glass-panel p-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 mb-8">
                    <Users className="w-6 h-6 text-white/70" />
                    <h2 className="text-2xl font-bold uppercase tracking-tight">Пользователи ({users.length})</h2>
                  </div>

                  {users.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/5 text-white/30 uppercase tracking-widest text-[10px] font-black">
                            <th className="pb-4 font-bold">Имя</th>
                            <th className="pb-4 font-bold">Роль</th>
                            <th className="pb-4 font-bold">Подписка</th>
                            <th className="pb-4 font-bold text-right">Действия</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                          {users.map((user) => (
                            <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                              <td className="py-4 font-medium text-white/90">{user.username}</td>
                              <td className="py-4">
                                {editingId === user.id ? (
                                  <select
                                    value={editData.role || user.role}
                                    onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                                    className="bg-[#111] border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs outline-none focus:ring-1 ring-white/20"
                                  >
                                    <option value="user">Пользователь</option>
                                    <option value="youtuber">Ютубер</option>
                                    <option value="admin">Администратор</option>
                                  </select>
                                ) : (
                                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase border ${
                                    user.role === 'admin' 
                                    ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                    : user.role === 'youtuber' 
                                    ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
                                    : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                  }`}>
                                    {user.role === 'admin' ? 'Админ' : user.role === 'youtuber' ? 'Ютубер' : 'Юзер'}
                                  </span>
                                )}
                              </td>
                              <td className="py-4">
                                {editingId === user.id ? (
                                  <select
                                    value={editData.subscription || user.subscription}
                                    onChange={(e) => setEditData({ ...editData, subscription: e.target.value })}
                                    className="bg-[#111] border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs outline-none focus:ring-1 ring-white/20"
                                  >
                                    <option value="none">Нет</option>
                                    <option value="30days">30 дней</option>
                                    <option value="180days">180 дней</option>
                                    <option value="lifetime">Навсегда</option>
                                  </select>
                                ) : (
                                  <span className="text-white/60 font-medium">{subscriptionLabels[user.subscription]}</span>
                                )}
                              </td>
                              <td className="py-4 text-right">
                                {editingId === user.id ? (
                                  <div className="flex gap-2 justify-end">
                                    <button onClick={saveEdit} className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-[10px] font-bold uppercase transition-all">
                                      ОК
                                    </button>
                                    <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/50 rounded-lg text-[10px] font-bold uppercase transition-all">
                                      X
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => startEdit(user)} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white">
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => deleteUser(user.id)} className="p-2 bg-red-500/5 hover:bg-red-500/20 rounded-lg transition-colors text-white/30 hover:text-red-400">
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl">
                       <p className="text-white/20 uppercase tracking-widest text-xs font-bold">База пользователей пуста</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div className="glass-panel p-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl">
                  <div className="flex items-center gap-2 mb-6">
                    <Key className="w-6 h-6 text-white/70" />
                    <h2 className="text-xl font-bold uppercase">Генерация</h2>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Тип подписки</label>
                      <select 
                        value={genData.planId} 
                        onChange={(e) => setGenData({...genData, planId: e.target.value})}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 ring-white/20 transition-all"
                      >
                        <option value="30days">30 дней</option>
                        <option value="180days">180 дней</option>
                        <option value="lifetime">Навсегда</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Дни</label>
                      <input 
                        type="number" 
                        value={genData.durationDays}
                        onChange={(e) => setGenData({...genData, durationDays: e.target.value})}
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 ring-white/20 transition-all"
                      />
                    </div>
                    <button 
                      onClick={generateKey}
                      className="w-full py-4 bg-white text-black rounded-xl font-black text-xs uppercase tracking-widest hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <Plus className="w-4 h-4" />
                      Создать ключ
                    </button>
                  </div>
                </div>

                <div className="glass-panel p-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden flex-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-white/70" />
                      <h2 className="text-xl font-bold uppercase">Ключи</h2>
                    </div>
                    <span className="text-[10px] font-black text-white/30">{keys.length}</span>
                  </div>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {keys.map((k) => (
                      <div key={k.id} className="p-4 bg-white/[0.03] border border-white/5 rounded-xl flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-xs font-bold text-white/80">{k.key}</span>
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${k.isUsed ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                            {k.isUsed ? 'Исп' : 'Ок'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-white/30">
                          <span>{subscriptionLabels[k.planId]}</span>
                          <span>{new Date(k.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}