import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const currentUser = isLoggedIn ? JSON.parse(localStorage.getItem('currentUser') || '{}') : null;
  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="fixed top-0 left-0 w-full z-50 px-6 py-4 md:px-12 md:py-6 flex items-center justify-between backdrop-blur-md border-b border-white/5 bg-black/20">
      {/* Logo */}
      <Link href="/">
        <a className="flex items-center gap-3 text-white no-underline group">
          <img 
            src="/img/logo.jpg" 
            alt="Reverse DLC" 
            className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover ring-2 ring-white/10 group-hover:ring-white/30 transition-all"
          />
          <span className="font-bold text-xl tracking-tight">Reverse DLC</span>
        </a>
      </Link>

      {/* Desktop Nav */}
      <nav className="hidden md:flex items-center gap-8">
        <Link href="/"><a className={`nav-link ${location === '/' ? 'text-white' : ''}`}>Главная</a></Link>
        <Link href="/purchase"><a className={`nav-link ${location === '/purchase' ? 'text-white' : ''}`}>Магазин</a></Link>
        <Link href="/faq"><a className={`nav-link ${location === '/faq' ? 'text-white' : ''}`}>FAQ</a></Link>
        {isAdmin && <Link href="/admin"><a className={`nav-link ${location === '/admin' ? 'text-white' : ''}`}>Админ</a></Link>}
        <a href="https://discord.gg/EfN3eydXBR" target="_blank" rel="noopener noreferrer" className="nav-link">Discord</a>
        <a href="https://t.me/reversedlc" target="_blank" rel="noopener noreferrer" className="nav-link">Telegram</a>
      </nav>

      {/* Actions */}
      <div className="hidden md:flex items-center gap-4">
        {isLoggedIn ? (
          <Link href="/profile">
            <a className="glass-button !py-2 !px-4 !text-sm flex items-center gap-2">
               <img src="/img/logo.jpg" className="w-6 h-6 rounded-full" />
               <span>Профиль</span>
            </a>
          </Link>
        ) : (
          <Link href="/signup">
            <a className="glass-button !py-2 !px-6 !text-sm">Вход</a>
          </Link>
        )}
      </div>

      {/* Mobile Menu Toggle */}
      <button 
        className="md:hidden text-white p-2"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-black/95 backdrop-blur-xl border-b border-white/10 p-6 flex flex-col gap-4 md:hidden animate-in">
          <Link href="/"><a className="text-white text-lg py-2">Главная</a></Link>
          <Link href="/purchase"><a className="text-white text-lg py-2">Магазин</a></Link>
          <Link href="/faq"><a className="text-white text-lg py-2">FAQ</a></Link>
          <a href="https://discord.gg/EfN3eydXBR" rel="noopener noreferrer" className="text-white text-lg py-2">Discord</a>
          <a href="https://t.me/reversedlc" rel="noopener noreferrer" className="text-white text-lg py-2">Telegram</a>
          <div className="h-px bg-white/10 my-2"></div>
          {isLoggedIn ? (
            <Link href="/profile"><a className="glass-button w-full justify-center">Профиль</a></Link>
          ) : (
            <>
              <Link href="/signin"><a className="text-white/70 text-center py-2">Вход</a></Link>
              <Link href="/signup"><a className="glass-button w-full justify-center">Регистрация</a></Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
