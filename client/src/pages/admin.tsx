import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Shield, Users, Key, Trash2, Tag, Database, Plus, Search, CheckCircle, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Admin() {
  const [users, setUsers] = useState<any[]>([]);
  const [keys, setKeys] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  const [genData, setGenData] = useState({ planId: '30days', durationDays: 30, count: 1 });

  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData || !['admin', 'owner', 'deputy_owner'].includes(JSON.parse(userData).role)) {
      setLocation('/profile');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [uRes, kRes, pRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/keys'),
        fetch('/api/admin/promos')
      ]);
      if (uRes.ok) setUsers((await uRes.json()).users);
      if (kRes.ok) setKeys((await kRes.json()).keys);
      if (pRes.ok) setPromos((await pRes.json()).promos);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const generateKeys = async () => {
    try {
      const response = await fetch('/api/admin/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: genData.planId,
          durationDays: genData.durationDays,
          count: genData.count
        })
      });

      if (response.ok) {
        toast({ title: "Успех", description: `Сгенерировано ключей: ${genData.count}` });
        loadData();
      } else {
        toast({ title: "Ошибка", description: "Проверь поля или базу данных", variant: "destructive" });
      }
    } catch (e) { console.error(e); }
  };

  const handleUpdateUser = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData)
      });
      if (response.ok) {
        toast({ title: "Успех", description: "Данные обновлены" });
        setEditingId(null);
        loadData();
      }
    } catch (e) { console.error(e); }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#050505]">
      <Header />
      <main className="relative z-10 flex-1 p-4 pt-32 pb-20 flex flex-col items-center">
        <div className="w-full max-w-7xl space-y-8 animate-in-up">

          <div className="flex items-center gap-6 mb-4">
             <div className="p-5 bg-red-600/10 border border-red-600/20 rounded-3xl">
                <Shield className="w-10 h-10 text-red-600" />
             </div>
             <div>
                <h1 className="text-4xl font-black uppercase italic tracking-tighter">System Control</h1>
                <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">Управление инфраструктурой DLC</p>
             </div>
          </div>

          <Tabs defaultValue="users" className="w-full">
            <TabsList className="bg-white/5 border border-white/10 p-1.5 rounded-[2rem] mb-10">
              <TabsTrigger value="users" className="px-10 py-4 rounded-[1.5rem] data-[state=active]:bg-white data-[state=active]:text-black font-black uppercase text-[10px] tracking-widest transition-all">
                <Users className="w-4 h-4 mr-2" /> Пользователи
              </TabsTrigger>
              <TabsTrigger value="keys" className="px-10 py-4 rounded-[1.5rem] data-[state=active]:bg-white data-[state=active]:text-black font-black uppercase text-[10px] tracking-widest transition-all">
                <Key className="w-4 h-4 mr-2" /> Лицензии
              </TabsTrigger>
              <TabsTrigger value="promos" className="px-10 py-4 rounded-[1.5rem] data-[state=active]:bg-white data-[state=active]:text-black font-black uppercase text-[10px] tracking-widest transition-all">
                <Tag className="w-4 h-4 mr-2" /> Промокоды
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users">
              <div className="glass-panel p-10 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-white/20 uppercase text-[10px] font-black border-b border-white/5">
                    <tr>
                      <th className="pb-6">Username</th>
                      <th className="pb-6">Email</th>
                      <th className="pb-6">Role</th>
                      <th className="pb-6">Sub</th>
                      <th className="pb-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-white/[0.02] text-sm hover:bg-white/[0.01]">
                        <td className="py-5 font-bold">{u.username}</td>
                        <td className="py-5 text-white/40">{u.email}</td>
                        <td className="py-5">
                          {editingId === u.id ? (
                            <div className="flex flex-col gap-2">
                              <select 
                                className="bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] uppercase font-black outline-none"
                                value={editData.role || u.role}
                                onChange={e => setEditData({...editData, role: e.target.value})}
                              >
                                <option value="user">User</option>
                                <option value="moderator">Модератор</option>
                                <option value="support">Поддержка</option>
                                <option value="youtuber">Ютубер</option>
                                <option value="admin">Админ</option>
                                <option value="deputy_owner">Зам. Владельца</option>
                                <option value="owner">Владелец</option>
                              </select>
                              <select 
                                className="bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] uppercase font-black outline-none"
                                value={editData.subscription || u.subscription}
                                onChange={e => setEditData({...editData, subscription: e.target.value})}
                              >
                                <option value="none">None</option>
                                <option value="30days">30 Дней</option>
                                <option value="180days">180 Дней</option>
                                <option value="lifetime">Навсегда</option>
                              </select>
                            </div>
                          ) : (
                            <span className={`px-3 py-1 border rounded-lg text-[10px] uppercase font-black ${
                              u.role === 'owner' ? 'bg-purple-600/20 text-purple-500 border-purple-500/30' :
                              u.role === 'deputy_owner' ? 'bg-blue-600/20 text-blue-500 border-blue-500/30' :
                              u.role === 'admin' ? 'bg-red-600/10 text-red-600 border-red-600/20' :
                              u.role === 'moderator' ? 'bg-orange-600/10 text-orange-600 border-orange-600/20' :
                              u.role === 'support' ? 'bg-green-600/10 text-green-600 border-green-600/20' :
                              'bg-white/5 border-white/10'
                            }`}>
                              {u.role}
                            </span>
                          )}
                        </td>
                        <td className="py-5">
                          {editingId === u.id ? (
                            <select 
                              className="bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] uppercase font-black outline-none"
                              value={editData.subscription || u.subscription}
                              onChange={e => setEditData({...editData, subscription: e.target.value})}
                            >
                              <option value="none">None</option>
                              <option value="30days">30 Дней</option>
                              <option value="180days">180 Дней</option>
                              <option value="lifetime">Навсегда</option>
                            </select>
                          ) : (
                            <span className="text-purple-400 font-bold">{u.subscription}</span>
                          )}
                        </td>
                        <td className="py-5 text-right flex items-center justify-end gap-2">
                          {editingId === u.id ? (
                            <button onClick={() => handleUpdateUser(u.id)} className="p-2 text-green-500"><CheckCircle className="w-4 h-4"/></button>
                          ) : (
                            <button onClick={() => {setEditingId(u.id); setEditData(u);}} className="p-2 text-white/20 hover:text-white transition-colors"><Edit className="w-4 h-4"/></button>
                          )}
                          <button className="p-2 text-white/20 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4"/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="keys">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="glass-panel p-10 h-fit">
                  <h3 className="text-xl font-black uppercase mb-8 flex items-center gap-2"><Plus className="w-5 h-5"/> Генерация</h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-white/20 ml-4">План</label>
                      <select 
                        className="glass-input !rounded-2xl"
                        value={genData.planId}
                        onChange={e => setGenData({...genData, planId: e.target.value})}
                      >
                        <option value="30days">30 Дней</option>
                        <option value="180days">180 Дней</option>
                        <option value="lifetime">Навсегда</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-white/20 ml-4">Количество</label>
                      <input 
                        type="number" 
                        value={genData.count}
                        onChange={e => setGenData({...genData, count: parseInt(e.target.value)})}
                        className="glass-input !rounded-2xl" 
                      />
                    </div>
                    <button onClick={generateKeys} className="glass-button w-full !bg-white !text-black font-black">СГЕНЕРИРОВАТЬ</button>
                  </div>
                </div>
                <div className="lg:col-span-2 glass-panel p-10">
                  <table className="w-full text-left text-sm">
                    <thead className="text-white/20 uppercase text-[10px] font-black border-b border-white/5">
                      <tr>
                        <th className="pb-6">Ключ</th>
                        <th className="pb-6">Дней</th>
                        <th className="pb-6">Статус</th>
                        <th className="pb-6 text-right">Удалить</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keys.map(k => (
                        <tr key={k.id} className="border-b border-white/[0.02] hover:bg-white/[0.01]">
                          <td className="py-4 font-mono text-purple-300">{k.key}</td>
                          <td className="py-4">{k.durationDays}</td>
                          <td className="py-4">
                            {k.isUsed ? <span className="text-red-500 font-bold uppercase text-[10px]">Использован</span> : <span className="text-green-500 font-bold uppercase text-[10px]">Свободен</span>}
                          </td>
                          <td className="py-4 text-right"><button className="hover:text-red-500"><Trash2 className="w-4 h-4"/></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="promos">
              <div className="glass-panel p-10">
                <table className="w-full text-left text-sm">
                  <thead className="text-white/20 uppercase text-[10px] font-black border-b border-white/5">
                    <tr>
                      <th className="pb-6">Код</th>
                      <th className="pb-6">Владелец</th>
                      <th className="pb-6">Скидка</th>
                      <th className="pb-6">Использований</th>
                      <th className="pb-6 text-right">Действие</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promos.map(p => (
                      <tr key={p.id} className="border-b border-white/[0.02]">
                        <td className="py-5 font-black text-xl tracking-widest">{p.code}</td>
                        <td className="py-5 text-white/50">{p.ownerId}</td>
                        <td className="py-5 font-bold text-green-500">{p.discount}%</td>
                        <td className="py-5">{p.activations}</td>
                        <td className="py-5 text-right"><button className="text-red-500"><Trash2 className="w-4 h-4"/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
