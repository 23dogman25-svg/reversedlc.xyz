import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { LogOut, Mail, User, Calendar, Shield, Copy, Check } from 'lucide-react';

interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  createdAt: string;
}

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      window.location.href = '/';
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    window.location.href = '/';
  };

  const handleCopyEmail = () => {
    if (user?.email) {
      navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  const formattedDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Header with Logout */}
        <div className="flex items-center justify-between mb-8 animate-in">
          <Link href="/" asChild>
            <button className="text-gray-400 hover:text-white transition-colors" data-testid="link-home">
              ← Back
            </button>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg glass glass-sm hover:bg-red-500/10 text-gray-300 hover:text-red-300 transition-all group"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>

        {/* Profile Card */}
        <div className="glass glass-lg rounded-3xl p-8 md:p-12 animate-slide-in">
          {/* Avatar */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 rounded-full glass flex items-center justify-center">
              <User className="w-12 h-12 text-gray-400" strokeWidth={1.5} />
            </div>
          </div>

          {/* User Info */}
          <h1 className="text-3xl md:text-4xl font-bold text-white text-center mb-2">{user.fullName}</h1>
          <p className="text-gray-400 text-center mb-8">Profile Settings</p>

          {/* Info Grid */}
          <div className="space-y-4 mb-8">
            {/* Full Name */}
            <div className="glass-sm rounded-xl p-5 flex items-start gap-4 group hover:bg-white/[0.08] transition-colors">
              <User className="w-5 h-5 text-gray-500 mt-1 flex-shrink-0 group-hover:text-gray-300 transition-colors" strokeWidth={1.5} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Full Name</p>
                <p className="text-white font-medium truncate">{user.fullName}</p>
              </div>
            </div>

            {/* Email */}
            <div className="glass-sm rounded-xl p-5 flex items-start gap-4 group hover:bg-white/[0.08] transition-colors cursor-pointer"
              onClick={handleCopyEmail}
              data-testid="card-email"
            >
              <Mail className="w-5 h-5 text-gray-500 mt-1 flex-shrink-0 group-hover:text-gray-300 transition-colors" strokeWidth={1.5} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Email Address</p>
                <p className="text-white font-medium truncate">{user.email}</p>
              </div>
              <div className="flex-shrink-0">
                {copied ? (
                  <Check className="w-5 h-5 text-green-400" strokeWidth={2} />
                ) : (
                  <Copy className="w-5 h-5 text-gray-500 group-hover:text-gray-300 transition-colors" strokeWidth={1.5} />
                )}
              </div>
            </div>

            {/* Creation Date */}
            <div className="glass-sm rounded-xl p-5 flex items-start gap-4 group hover:bg-white/[0.08] transition-colors">
              <Calendar className="w-5 h-5 text-gray-500 mt-1 flex-shrink-0 group-hover:text-gray-300 transition-colors" strokeWidth={1.5} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Member Since</p>
                <p className="text-white font-medium">{formattedDate}</p>
              </div>
            </div>

            {/* Account Status */}
            <div className="glass-sm rounded-xl p-5 flex items-start gap-4 group hover:bg-white/[0.08] transition-colors">
              <Shield className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" strokeWidth={1.5} />
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Account Status</p>
                <p className="text-green-400 font-medium">Active & Verified</p>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-3 gap-4 py-8 border-t border-white/10">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">1</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Account</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">∞</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Sessions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">✓</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Security</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <button
              className="glass glass-sm rounded-lg py-3 px-4 text-white hover:bg-white/10 transition-all font-medium text-sm"
              data-testid="button-settings"
            >
              Settings
            </button>
            <button
              onClick={handleLogout}
              className="rounded-lg py-3 px-4 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-medium text-sm transition-all"
              data-testid="button-logout-alt"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center text-gray-600 text-xs mt-8">
          <p>This is a mockup profile. Data is stored locally in your browser.</p>
        </div>
      </div>
    </div>
  );
}
