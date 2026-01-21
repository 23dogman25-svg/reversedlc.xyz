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
        <div className="flex items-center gap-3 text-white no-underline group cursor-pointer">
          <img 
            src="/img/logo.gif" 
            alt="Reverse DLC" 
            className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover ring-2 ring-white/10 group-hover:ring-white/30 transition-all"
          />
          <span className="font-bold text-xl tracking-tight">Reverse DLC</span>
        </div>
      </Link>

      {/* Desktop Nav */}
      <nav className="hidden md:flex items-center gap-8">
        <Link href="/"><span className={`nav-link cursor-pointer ${location === '/' ? 'text-white' : ''}`}>Главная</span></Link>
        <Link href="/purchase"><span className={`nav-link cursor-pointer ${location === '/purchase' ? 'text-white' : ''}`}>Магазин</span></Link>
        <Link href="/faq"><span className={`nav-link cursor-pointer ${location === '/faq' ? 'text-white' : ''}`}>FAQ</span></Link>
        {isAdmin && <Link href="/admin"><span className={`nav-link cursor-pointer ${location === '/admin' ? 'text-white' : ''}`}>Админ</span></Link>}
        <a href="https://discord.gg/EfN3eydXBR" target="_blank" rel="noopener noreferrer" className="nav-link">Discord</a>
        <a href="https://t.me/reversedlc" target="_blank" rel="noopener noreferrer" className="nav-link">Telegram</a>
      </nav>

      {/* Actions */}
      <div className="hidden md:flex items-center gap-4">
        {isLoggedIn ? (
          <Link href="/profile">
            <div className="glass-button !py-2 !px-4 !text-sm flex items-center gap-2 cursor-pointer">
               <img src="/img/logo.jpg" className="w-6 h-6 rounded-full" />
               <span>Профиль</span>
            </div>
          </Link>
        ) : (
          <Link href="/signup">
            <div className="glass-button !py-2 !px-6 !text-sm cursor-pointer">Вход</div>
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
          <Link href="/"><span className="text-white text-lg py-2 cursor-pointer">Главная</span></Link>
          <Link href="/purchase"><span className="text-white text-lg py-2 cursor-pointer">Магазин</span></Link>
          <Link href="/faq"><span className="text-white text-lg py-2 cursor-pointer">FAQ</span></Link>
          <a href="https://discord.gg/EfN3eydXBR" rel="noopener noreferrer" className="text-white text-lg py-2">Discord</a>
          <a href="https://t.me/reversedlc" rel="noopener noreferrer" className="text-white text-lg py-2">Telegram</a>
          <div className="h-px bg-white/10 my-2"></div>
          {isLoggedIn ? (
            <Link href="/profile"><div className="glass-button w-full justify-center cursor-pointer">Профиль</div></Link>
          ) : (
            <>
              <Link href="/signin"><div className="text-white/70 text-center py-2 cursor-pointer">Вход</div></Link>
              <Link href="/signup"><div className="glass-button w-full justify-center cursor-pointer">Регистрация</div></Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}