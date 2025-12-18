import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Mail, Lock, User } from 'lucide-react';

export default function SignUp() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length === 0) {
      // Mock signup - store in localStorage
      const user = {
        id: Date.now(),
        fullName: formData.fullName,
        email: formData.email,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('isLoggedIn', 'true');
      window.location.href = '/profile';
    } else {
      setErrors(newErrors);
    }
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

        {/* Sign Up Form */}
        <div className="glass glass-lg rounded-3xl p-8 md:p-10 animate-slide-in">
          <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-gray-400 mb-8">Join us and start your journey</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-3 glass-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 text-white placeholder:text-gray-600 transition-all"
                  data-testid="input-fullname"
                />
              </div>
              {errors.fullName && <p className="text-red-400 text-sm mt-1">{errors.fullName}</p>}
            </div>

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
              {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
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
              {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 glass-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 text-white placeholder:text-gray-600 transition-all"
                  data-testid="input-confirm-password"
                />
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-white hover:bg-gray-100 text-black font-semibold py-3 rounded-lg transition-all duration-300 hover:shadow-lg mt-6 group flex items-center justify-center gap-2"
              data-testid="button-signup"
            >
              Create Account
              <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </button>

            {/* Sign In Link */}
            <p className="text-center text-gray-400 text-sm mt-6">
              Already have an account?{' '}
              <Link href="/signin" asChild>
                <button className="text-white hover:text-gray-300 font-semibold transition-colors" data-testid="link-to-signin">
                  Sign in here
                </button>
              </Link>
            </p>
          </form>
        </div>

        {/* Security Info */}
        <div className="text-center text-gray-500 text-xs mt-6">
          <p>✓ Secure mock authentication • Data stored locally</p>
        </div>
      </div>
    </div>
  );
}
