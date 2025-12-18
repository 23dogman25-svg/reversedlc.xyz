import Header from "@/components/Header";
import { Link } from "wouter";
import { User, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulating API call
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('currentUser', JSON.stringify({
        fullName: 'New User',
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
            <h1 className="text-3xl font-bold mb-2">Create Account</h1>
            <p className="text-white/50">Join Reverse DLC today</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Username</label>
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="text" name="username" placeholder="Enter username" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Email</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="email" name="email" placeholder="Enter email" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium ml-2 text-white/80">Password</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="password" name="password" placeholder="Create password" className="glass-input pl-14" required />
              </div>
            </div>

            <div className="pt-4">
              <button disabled={loading} className="glass-button w-full justify-center !text-base !py-4">
                {loading ? <Loader2 className="animate-spin" /> : 'Register Account'}
              </button>
            </div>
          </form>

          <p className="text-center mt-8 text-white/40 text-sm">
            Already have an account? <Link href="/signin"><a className="text-white hover:underline">Log In</a></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
