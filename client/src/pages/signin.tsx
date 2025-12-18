import Header from "@/components/Header";
import { Link } from "wouter";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useState } from "react";

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulating API call
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', JSON.stringify({
        fullName: 'Demo User',
        email: (e.target as any).email.value,
        createdAt: new Date().toISOString()
      }));
      window.location.href = '/profile';
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 pt-24">
        <div className="glass-panel w-full max-w-md p-8 md:p-12 animate-in-up">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="text-white/50">Log in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Email / Username</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="text" name="email" placeholder="Enter email" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <label className="text-sm font-medium text-white/80">Password</label>
                <a href="#" className="text-xs text-white/50 hover:text-white">Forgot?</a>
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="password" name="password" placeholder="Enter password" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="pt-4">
              <button disabled={loading} className="glass-button w-full justify-center !text-base !py-4">
                {loading ? <Loader2 className="animate-spin" /> : 'Sign In'}
              </button>
            </div>
          </form>

          <p className="text-center mt-8 text-white/40 text-sm">
            Don't have an account? <Link href="/signup"><a className="text-white hover:underline">Sign Up</a></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
