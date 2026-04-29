import React, { useState } from "react";
import { ShieldCheck, Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { Button, Input, Label, Card } from "@/components/ui";

const SECRET_KEY = "Qazwsx14@21";

export default function SetupAdmin() {
  const [form, setForm] = useState({
    full_name: "Administrador",
    email: "admin@redeveiculos.com.br",
    password: "",
    confirm: "",
    phone: "11988502098",
    whatsapp: "5511988502098",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (form.password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres");
      return;
    }
    if (form.password !== form.confirm) {
      setError("As senhas não coincidem");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin-setup/${encodeURIComponent(SECRET_KEY)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          whatsapp: form.whatsapp,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erro ao criar administrador");
      } else {
        setSuccess(json.message || "Administrador criado com sucesso!");
        setForm(f => ({ ...f, password: "", confirm: "" }));
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-lg p-8 md:p-10 bg-card/80 backdrop-blur-xl border-white/10 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">Configuração de Admin</h1>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Lock className="w-3 h-3" /> Página restrita
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          Use este formulário para criar ou atualizar a conta de administrador do painel.
          Se o e-mail já existir, ele será promovido a admin com a senha informada.
        </p>

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">{success}</p>
              <a href="/login" className="underline mt-2 inline-block">Ir para o login →</a>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Nome completo *</Label>
            <Input required value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
          </div>

          <div className="space-y-2">
            <Label>E-mail *</Label>
            <Input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Senha *</Label>
              <Input type="password" required minLength={6} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Mín. 6 caracteres" />
            </div>
            <div className="space-y-2">
              <Label>Confirmar senha *</Label>
              <Input type="password" required minLength={6} value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="11988502098" />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp</Label>
              <Input value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="5511988502098" />
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full mt-2" isLoading={loading}>
            <ShieldCheck className="w-5 h-5 mr-2" />
            {loading ? "Salvando..." : "Criar / Atualizar Administrador"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Esta página é confidencial. Não compartilhe a URL.
        </p>
      </Card>
    </div>
  );
}
