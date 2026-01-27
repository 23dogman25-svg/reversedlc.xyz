import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { User, Mail, Key, Zap, Clock, Crown, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [keyInput, setKeyInput] = useState("");
  const [activating, setActivating] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const data = localStorage.getItem('currentUser');
    if (!data) return setLocation('/signin');
    setUser(JSON.parse(data));
  }, [setLocation]);

  const handleActivate = async () => {
    if (!keyInput || keyInput.length < 5) return;
    setActivating(true);
    try {
      const res = await fetch('/api/keys/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: keyInput.trim(), userId: user.id })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        toast({ title: "Успех!", description: `Активирован план: ${data.user.subscription}` });
        setKeyInput("");
      } else {
        toast({ title: "Ошибка", description: data.error || "Неверный ключ", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Ошибка", description: "Нет связи с сервером", variant: "destructive" });
    } finally {
      setActivating(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      <Header />
      <main className="pt-32 px-6 max-w-6xl mx-auto pb-20 relative z-10">
        <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 flex flex-col md:flex-row justify-between items-center mb-10">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-600/20"><User /></div>
            <div>
              <h1 className="text-3xl font-black italic uppercase tracking-tighter">{user.username}</h1>
              <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2"><Mail size={12}/> {user.email}</p>
            </div>
          </div>
          <button onClick={() => { localStorage.removeItem('currentUser'); setLocation('/signin'); }} className="px-6 py-3 bg-white/5 hover:bg-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Logout</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-10 bg-[#080808] border border-white/5 rounded-[3rem] relative overflow-hidden">
            <Zap className="absolute -right-6 -bottom-6 w-40 h-40 text-white/[0.02]" />
            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-6">Status</p>
            <h2 className="text-5xl font-black italic uppercase mb-2 flex items-center gap-3">
              {user.subscription} {user.subscription === 'lifetime' && <Crown className="text-yellow-500" />}
            </h2>
            <div className="text-green-500 text-[10px] font-black uppercase flex items-center gap-2">
              <Clock size={12}/> {user.subscriptionEnd ? user.subscriptionEnd.split('T')[0] : "No active sub"}
            </div>
          </div>
          <div className="p-10 bg-gradient-to-br from-[#0A0A0A] to-black border border-white/10 rounded-[3rem]">
            <h3 className="text-xl font-black uppercase italic mb-6">Redeem Key</h3>
            <div className="flex flex-col gap-4">
              <input 
                value={keyInput} 
                onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                placeholder="REV-XXXX-XXXX"
                className="bg-black border border-white/10 rounded-2xl px-6 py-4 font-mono text-center tracking-widest focus:border-red-600 outline-none transition-all"
              />
              <button 
                onClick={handleActivate}
                disabled={activating || !keyInput}
                className="bg-white text-black h-16 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center"
              >
                {activating ? <Loader2 className="animate-spin" /> : "ACTIVATE"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}