import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { apiAuthLogin, setAuth, AuthError } from "@/lib/auth";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, Clock, XCircle } from "lucide-react";

export default function Login() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [blockedStatus, setBlockedStatus] = useState<"pending" | "rejected" | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setBlockedStatus(null);
    try {
      const res = await apiAuthLogin({ email, password });
      if (res.token && res.profile) {
        setAuth(res.token, res.profile);
        toast({ title: "Bem-vindo de volta!" });
        setLocation("/dashboard");
      }
    } catch (err: any) {
      if (err instanceof AuthError && err.status === "pending") {
        setBlockedStatus("pending");
      } else if (err instanceof AuthError && err.status === "rejected") {
        setBlockedStatus("rejected");
      } else {
        toast({ title: "Erro de autenticação", description: err.message, variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 md:p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <span className="font-display font-extrabold text-2xl tracking-tight">
            Rede <span className="text-primary">Veículos</span>
          </span>
          <h1 className="text-xl font-bold tracking-tight mt-4">Acesse seu Painel</h1>
          <p className="text-muted-foreground mt-2 text-sm">Gerencie seus veículos e leads em um só lugar.</p>
        </div>

        {blockedStatus === "pending" && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-300">Cadastro aguardando aprovação</p>
              <p className="text-xs text-amber-400/80 mt-1">Seu pedido foi recebido. Em breve um administrador irá liberar seu acesso.</p>
            </div>
          </div>
        )}

        {blockedStatus === "rejected" && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-300">Cadastro recusado</p>
              <p className="text-xs text-red-400/80 mt-1">Seu acesso foi negado. Entre em contato via WhatsApp.</p>
              <a
                href="https://wa.me/5511988502098?text=Ol%C3%A1%2C+vim+atrav%C3%A9s+do+site+Rede+Ve%C3%ADculos+e+gostaria+de+falar+com+o+Ferreira."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs text-green-400 hover:underline font-medium"
              >
                Falar no WhatsApp →
              </a>
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input icon={<Mail className="w-5 h-5" />} type="email" placeholder="contato@empresa.com" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Senha</Label>
              <Link href="/esqueci-senha" className="text-xs text-primary hover:underline">Esqueceu a senha?</Link>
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
