import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { apiAuthSignup, setAuth } from "@/lib/auth";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";

export default function Signup() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", confirm_password: "" });
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      return toast({ title: "Senhas não conferem", variant: "destructive" });
    }
    setLoading(true);
    try {
      const res = await apiAuthSignup(form);
      if (res.token && res.profile) {
        setAuth(res.token, res.profile);
        toast({ title: "Conta criada com sucesso!" });
        setLocation("/dashboard");
      }
    } catch (err: any) {
      toast({ title: "Erro no cadastro", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 py-12">
      <div className="absolute inset-0 z-[-1] opacity-20 pointer-events-none">
        <img src={`${import.meta.env.BASE_URL}images/auth-bg.png`} className="w-full h-full object-cover" alt="" />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
      </div>

      <Card className="w-full max-w-xl p-8 md:p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Crie sua Conta</h1>
          <p className="text-muted-foreground mt-2 text-sm">Comece a anunciar seus veículos para o público certo.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <Label>Nome Completo / Empresa</Label>
            <Input required value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Telefone / WhatsApp</Label>
              <Input type="tel" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Senha</Label>
              <Input type="password" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Confirmar Senha</Label>
              <Input type="password" required value={form.confirm_password} onChange={e => setForm({...form, confirm_password: e.target.value})} />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 mt-4" isLoading={loading}>Criar Conta</Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Já possui conta? <Link href="/login" className="text-primary hover:underline font-medium">Fazer login</Link>
        </p>
      </Card>
    </div>
  );
}
