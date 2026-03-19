import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { LogOut, User, Car, LayoutDashboard, MessageSquare, Menu, X, ShieldAlert } from "lucide-react";
import { getAuthProfile, clearAuth } from "@/lib/auth";
import { Button } from "./ui";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const profile = getAuthProfile();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background relative selection:bg-primary/30 selection:text-white">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-xl border-b border-white/5 py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Rede Veículos" className="h-8 w-auto group-hover:scale-105 transition-transform" />
            <span className="font-display font-bold text-xl tracking-tight hidden sm:block">REDE <span className="text-primary">VEÍCULOS</span></span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Início</Link>
            <Link href="/estoque" className="hover:text-foreground transition-colors">Estoque</Link>
            <Link href="/contato" className="hover:text-foreground transition-colors">Contato</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {profile ? (
              <Link href="/dashboard">
                <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">Meu Painel</Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Entrar</Link>
                <Link href="/cadastro">
                  <Button size="sm">Anunciar Veículo</Button>
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden text-foreground" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {mobileMenu && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl pt-24 px-4 flex flex-col gap-6 md:hidden">
          <nav className="flex flex-col gap-4 text-lg font-medium">
            <Link href="/" onClick={() => setMobileMenu(false)}>Início</Link>
            <Link href="/estoque" onClick={() => setMobileMenu(false)}>Estoque</Link>
            <Link href="/contato" onClick={() => setMobileMenu(false)}>Contato</Link>
            <div className="h-px w-full bg-white/10 my-2" />
            {profile ? (
              <Link href="/dashboard" onClick={() => setMobileMenu(false)} className="text-primary">Meu Painel</Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenu(false)}>Entrar</Link>
                <Link href="/cadastro" onClick={() => setMobileMenu(false)} className="text-primary">Anunciar Veículo</Link>
              </>
            )}
          </nav>
        </div>
      )}

      <main className="flex-1 w-full pt-20">
        {children}
      </main>

      <footer className="border-t border-white/5 bg-card py-12 mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Rede Veículos" className="h-8 mb-6" />
            <p className="text-muted-foreground text-sm max-w-sm">A plataforma mais premium para compra e venda de veículos exclusivos no Brasil. Encontre seu próximo carro dos sonhos.</p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4">Navegação</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary">Início</Link></li>
              <li><Link href="/estoque" className="hover:text-primary">Estoque</Link></li>
              <li><Link href="/cadastro" className="hover:text-primary">Anunciar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contato</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>suporte@redeveiculos.com.br</li>
              <li>(11) 99999-9999</li>
              <li>Av. Faria Lima, São Paulo - SP</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/5 text-sm text-muted-foreground flex flex-col md:flex-row justify-between items-center">
          <p>© {new Date().getFullYear()} Rede Veículos. Todos os direitos reservados.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-foreground">Termos de Uso</a>
            <a href="#" className="hover:text-foreground">Privacidade</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const profile = getAuthProfile();

  useEffect(() => {
    if (!profile) setLocation("/login");
  }, [profile, setLocation]);

  useEffect(() => {
    setMobileSidebar(false);
  }, [location]);

  if (!profile) return null;

  const handleLogout = () => {
    clearAuth();
    setLocation("/");
  };

  const navItems = [
    { label: "Visão Geral", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Meus Veículos", icon: Car, href: "/dashboard/veiculos" },
    { label: "Leads", icon: MessageSquare, href: "/dashboard/leads" },
    { label: "Perfil", icon: User, href: "/dashboard/perfil" },
  ];

  if (profile.role === "admin") {
    navItems.push({ label: "Administração", icon: ShieldAlert, href: "/admin" });
  }

  const SidebarContent = () => (
    <>
      <Link href="/" className="flex items-center gap-3 mb-10 px-2 group">
        <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="h-6 group-hover:scale-105 transition-transform" />
        <span className="font-display font-bold tracking-tight">Painel</span>
      </Link>
      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="mt-auto border-t border-white/5 pt-4">
        <div className="px-3 py-3 mb-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg shrink-0">
            {profile.full_name?.charAt(0) || "U"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-foreground truncate">{profile.full_name}</p>
            <p className="text-xs text-muted-foreground capitalize truncate">{profile.role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut className="h-5 w-5 shrink-0" />
          Sair da Conta
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-card border-r border-white/5 pt-6 pb-4 px-4 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebar && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileSidebar(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-card border-r border-white/5 pt-6 pb-4 px-4 flex flex-col z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Mobile Top Bar */}
        <div className="md:hidden flex items-center gap-4 px-4 py-4 border-b border-white/5 bg-card/50 sticky top-0 z-30">
          <button onClick={() => setMobileSidebar(true)} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-bold tracking-tight">Painel</span>
        </div>

        <div className="p-4 md:p-8 w-full max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
