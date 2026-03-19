import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { apiAuthLogin, setAuth } from "@/lib/auth";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock } from "lucide-react";

export default function Login() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiAuthLogin({ email, password });
      if (res.token && res.profile) {
        setAuth(res.token, res.profile);
        toast({ title: "Bem-vindo de volta!" });
        setLocation("/dashboard");
      }
    } catch (err: any) {
      toast({ title: "Erro de autenticação", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="absolute inset-0 z-[-1] opacity-20 pointer-events-none">
        <img src={`${import.meta.env.BASE_URL}images/auth-bg.png`} className="w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
      </div>

      <Card className="w-full max-w-md p-8 md:p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="h-8 mx-auto mb-6" />
          <h1 className="text-2xl font-bold tracking-tight">Acesse seu Painel</h1>
          <p className="text-muted-foreground mt-2 text-sm">Gerencie seus veículos e leads em um só lugar.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input icon={<Mail className="w-5 h-5" />} type="email" placeholder="contato@empresa.com" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Senha</Label>
              <a href="#" className="text-xs text-primary hover:underline">Esqueceu a senha?</a>
            </div>
            <Input icon={<Lock className="w-5 h-5" />} type="password" placeholder="••••••••" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <Button type="submit" className="w-full h-12" isLoading={loading}>Entrar na Plataforma</Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Ainda não tem conta? <Link href="/cadastro" className="text-primary hover:underline font-medium">Cadastre-se</Link>
        </p>
      </Card>
    </div>
  );
}
