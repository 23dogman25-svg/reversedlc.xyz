import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { User, LogOut, Terminal, Key, Shield, Clock, Download, Edit, Trash2, MoreHorizontal } from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
      window.location.href = '/signin';
      return;
    }
    setUser(JSON.parse(userData));
  }, []);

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
  }

  if (!user) return null;

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 pt-28 pb-10">
        <div className="w-full max-w-4xl flex flex-col gap-6 animate-in-up">
          
          {/* Main Profile Card */}
          <div className="glass-panel p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              
              {/* User Info */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <img src="/img/logo.jpg" className="w-24 h-24 rounded-full object-cover ring-4 ring-white/5" />
                  <div className="absolute bottom-0 right-0 p-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                    <User className="w-4 h-4 text-white" />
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

              {/* Action Button */}
              <button onClick={handleLogout} className="glass-button !bg-red-500/10 hover:!bg-red-500/20 !border-red-500/20 text-red-200">
                <LogOut className="w-4 h-4" />
                Выход
              </button>
            </div>

            {/* Divider */}
            <div className="h-px bg-white/10 my-8"></div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ActionButton icon={<Download />} label="Download Loader" />
              <ActionButton icon={<Key />} label="Activate Key" />
              <ActionButton icon={<Clock />} label="Extend Sub" />
            </div>

            {/* Stats Row */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/20 rounded-2xl p-4 flex justify-between items-center border border-white/5">
                <span className="text-white/50">Роль</span>
                <span className={`px-3 py-1 rounded text-sm font-bold border ${user.role === 'admin' ? 'bg-red-500/20 text-red-300 border-red-500/20' : 'bg-blue-500/20 text-blue-300 border-blue-500/20'}`}>
                  {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                </span>
              </div>
              <div className="bg-black/20 rounded-2xl p-4 flex justify-between items-center border border-white/5">
                <span className="text-white/50">Подписка</span>
                <span className="text-green-400 font-medium">Lifetime</span>
              </div>
            </div>
          </div>

          {/* Configs Table */}
          <div className="glass-panel p-8">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold">My Configs</h2>
               <button className="text-sm px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                 New Config
               </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-white/40 text-sm uppercase tracking-wider">
                    <th className="pb-4 font-medium pl-2">Name</th>
                    <th className="pb-4 font-medium">Last Updated</th>
                    <th className="pb-4 font-medium text-right pr-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <ConfigRow name="Legit Settings v2" date="Today, 10:42 AM" />
                  <ConfigRow name="HvH Public" date="Yesterday" />
                  <ConfigRow name="Test Config 1" date="Oct 24, 2023" />
                </tbody>
              </table>
            </div>
            
            {/* Empty State (Hidden by default since we show rows) */}
            {/* <div className="py-12 text-center text-white/30">
              <Terminal className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No configs found. Create one in the client.</p>
            </div> */}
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

function ConfigRow({ name, date }: { name: string, date: string }) {
  return (
    <tr className="data-item-hover group">
      <td className="py-4 pl-2 font-medium">{name}</td>
      <td className="py-4 text-white/50">{date}</td>
      <td className="py-4 text-right pr-2">
        <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </td>
    </tr>
  )
}
