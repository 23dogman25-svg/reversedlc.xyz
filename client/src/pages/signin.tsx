import Header from "@/components/Header";
import { Link } from "wouter";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.get('email'),
          password: formData.get('password'),
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        toast({ title: "Error", description: error.error, variant: "destructive" });
        setLoading(false);
        return;
      }

      const data = await response.json();
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      window.location.href = '/profile';
    } catch (err) {
      console.error('Signin error:', err);
      toast({ title: "Error", description: "Failed to sign in", variant: "destructive" });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 pt-24">
        <div className="glass-panel w-full max-w-md p-8 md:p-12 animate-in-up">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold mb-2">Добро пожаловать</h1>
            <p className="text-white/50">Войди в свой аккаунт</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Имя пользователя</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="text" name="email" placeholder="Введи имя пользователя" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="password" name="password" placeholder="Введи пароль" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="pt-4">
              <button disabled={loading} className="glass-button w-full justify-center !text-base !py-4">
                {loading ? <Loader2 className="animate-spin" /> : 'Войти'}
              </button>
            </div>
          </form>

          <p className="text-center mt-8 text-white/40 text-sm">
            Нет аккаунта? <Link href="/signup"><a className="text-white hover:underline">Создай</a></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
