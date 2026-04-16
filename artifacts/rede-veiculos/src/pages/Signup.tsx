import React, { useState } from "react";
import { Link } from "wouter";
import { apiAuthSignup } from "@/lib/auth";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Clock } from "lucide-react";

export default function Signup() {
  const { toast } = useToast();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", confirm_password: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      return toast({ title: "Senhas não conferem", variant: "destructive" });
    }
    if (form.password.length < 6) {
      return toast({ title: "Senha muito curta", description: "A senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
    }
    setLoading(true);
    try {
      const res = await apiAuthSignup({ full_name: form.full_name, email: form.email, phone: form.phone, password: form.password });
      if (res.pending) {
        setSubmitted(true);
      }
    } catch (err: any) {
      toast({ title: "Erro no cadastro", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4 py-12">
        <Card className="w-full max-w-lg p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl text-center">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-3">Solicitação enviada!</h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            Seu cadastro foi recebido e está <strong className="text-amber-300">aguardando aprovação</strong> do administrador.<br />
            Você receberá confirmação em breve. Assim que aprovado, poderá acessar o painel normalmente.
          </p>
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-left mb-6">
            <p className="text-sm text-muted-foreground">Dúvidas? Fale diretamente conosco:</p>
            <a
              href="https://wa.me/5511988502098?text=Ol%C3%A1%2C+vim+atrav%C3%A9s+do+site+Rede+Ve%C3%ADculos+e+gostaria+de+falar+com+o+Ferreira."
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 text-sm font-medium hover:underline"
            >
              WhatsApp: (11) 98850-2098
            </a>
          </div>
          <Link href="/login">
            <Button variant="outline" className="w-full">Ir para o Login</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 py-12">
      <Card className="w-full max-w-xl p-8 md:p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <span className="font-display font-extrabold text-2xl tracking-tight">
            Rede <span className="text-primary">Veículos</span>
          </span>
          <h1 className="text-xl font-bold tracking-tight mt-4">Crie sua Conta</h1>
          <p className="text-muted-foreground mt-2 text-sm">Preencha os dados abaixo. Após análise, liberamos seu acesso.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <Label>Nome Completo / Empresa *</Label>
            <Input required placeholder="Seu nome ou empresa" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>E-mail *</Label>
              <Input type="email" required placeholder="contato@empresa.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Telefone / WhatsApp *</Label>
              <Input type="tel" required placeholder="(11) 98765-4321" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Senha *</Label>
              <Input type="password" required placeholder="Mínimo 6 caracteres" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Confirmar Senha *</Label>
              <Input type="password" required placeholder="Repita a senha" value={form.confirm_password} onChange={e => setForm({...form, confirm_password: e.target.value})} />
            </div>
          </div>
          <div className="flex items-start gap-2 p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg mt-2">
            <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300/80">Seu cadastro passará por aprovação. Você será notificado em breve após o envio.</p>
          </div>
          <Button type="submit" className="w-full h-12 mt-4" isLoading={loading}>Enviar Solicitação de Cadastro</Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Já possui conta? <Link href="/login" className="text-primary hover:underline font-medium">Fazer login</Link>
        </p>
      </Card>
    </div>
  );
}
