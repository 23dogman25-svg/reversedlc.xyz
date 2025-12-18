import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Mail, Lock } from 'lucide-react';

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    if (!formData.password) {
      setError('Password is required');
      return;
    }

    // Mock signin - just proceed to profile
    const mockUser = {
      id: Math.random(),
      fullName: 'Demo User',
      email: formData.email,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('currentUser', JSON.stringify(mockUser));
    localStorage.setItem('isLoggedIn', 'true');
    window.location.href = '/profile';
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Link href="/" asChild>
          <button
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" strokeWidth={1.5} />
            Back to home
          </button>
        </Link>

        {/* Sign In Form */}
        <div className="glass glass-lg rounded-3xl p-8 md:p-10 animate-slide-in">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400 mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 glass-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 text-white placeholder:text-gray-600 transition-all"
                  data-testid="input-email"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 glass-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 text-white placeholder:text-gray-600 transition-all"
                  data-testid="input-password"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <button
                type="button"
                className="text-gray-400 hover:text-white text-sm transition-colors"
                data-testid="link-forgot-password"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-white hover:bg-gray-100 text-black font-semibold py-3 rounded-lg transition-all duration-300 hover:shadow-lg mt-6 group flex items-center justify-center gap-2"
              data-testid="button-signin"
            >
              Sign In
              <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </button>

            {/* Sign Up Link */}
            <p className="text-center text-gray-400 text-sm mt-6">
              Don't have an account?{' '}
              <Link href="/signup" asChild>
                <button className="text-white hover:text-gray-300 font-semibold transition-colors" data-testid="link-to-signup">
                  Create one here
                </button>
              </Link>
            </p>
          </form>
        </div>

        {/* Info Box */}
        <div className="text-center text-gray-500 text-xs mt-6 space-y-1">
          <p>Demo Credentials (any email works):</p>
          <p>Password: (any value)</p>
        </div>
      </div>
    </div>
  );
}
