import { useState } from 'react';
import { Link } from 'wouter';
import { Lock, ArrowRight } from 'lucide-react';

export default function Landing() {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-center mb-6 gap-2">
            <Lock className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
            <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
              Glassmorphic Auth
            </h1>
          </div>
          <p className="text-gray-400 text-lg md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed">
            Experience the future of authentication with premium glassmorphism design. 
            Secure, elegant, and built for the modern web.
          </p>
        </div>

        {/* CTA Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Sign Up Card */}
          <Link href="/signup" asChild>
            <button
              className="glass glass-transition group overflow-hidden relative rounded-2xl p-8 cursor-pointer"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
              data-testid="link-signup"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-white mb-2">Create Account</h2>
                    <p className="text-gray-400 text-sm">Join our community with a new account</p>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
                </div>
                <div className="flex gap-2 mt-6">
                  <div className="w-2 h-2 rounded-full bg-white/40 group-hover:bg-white/60 transition-colors" />
                  <div className="w-2 h-2 rounded-full bg-white/20 group-hover:bg-white/40 transition-colors" />
                  <div className="w-2 h-2 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors" />
                </div>
              </div>
            </button>
          </Link>

          {/* Sign In Card */}
          <Link href="/signin" asChild>
            <button
              className="glass glass-transition group overflow-hidden relative rounded-2xl p-8 cursor-pointer"
              data-testid="link-signin"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-white mb-2">Sign In</h2>
                    <p className="text-gray-400 text-sm">Access your existing account</p>
                  </div>
                  <ArrowRight className="w-6 h-6 text-gray-400 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
                </div>
                <div className="flex gap-2 mt-6">
                  <div className="w-2 h-2 rounded-full bg-white/40 group-hover:bg-white/60 transition-colors" />
                  <div className="w-2 h-2 rounded-full bg-white/20 group-hover:bg-white/40 transition-colors" />
                  <div className="w-2 h-2 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors" />
                </div>
              </div>
            </button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {['Premium Design', 'Glass Effect', 'Modern UI'].map((feature, idx) => (
            <div
              key={feature}
              className="glass glass-sm rounded-xl p-4 text-center"
              style={{ animationDelay: `${0.2 + idx * 0.1}s` }}
            >
              <p className="text-gray-300 text-sm font-medium">{feature}</p>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="text-center text-gray-500 text-sm">
          <p>Premium glassmorphism authentication system</p>
          <p className="mt-1">Built with React, Tailwind CSS & modern design principles</p>
        </div>
      </div>
    </div>
  );
}
