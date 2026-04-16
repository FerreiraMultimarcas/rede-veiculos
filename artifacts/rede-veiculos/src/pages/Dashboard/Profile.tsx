import React, { useState, useEffect } from "react";
import { Save, Lock, Eye, EyeOff } from "lucide-react";
import { useGetMyProfile, useUpdateMyProfile } from "@workspace/api-client-react";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders, setAuth, getAuthToken, apiChangePassword } from "@/lib/auth";

export default function DashboardProfile() {
  const { toast } = useToast();
  const { data, isLoading } = useGetMyProfile({ request: getAuthHeaders() });
  const { mutateAsync: updateProfile, isPending } = useUpdateMyProfile({ request: getAuthHeaders() });

  const [form, setForm] = useState({ full_name: "", email: "", phone: "", whatsapp: "", city: "", state: "" });
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [pwLoading, setPwLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        whatsapp: data.whatsapp || "",
        city: data.city || "",
        state: data.state || "",
      });
    }
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await updateProfile({ data: form });
      const token = getAuthToken();
      if (token && updated) setAuth(token, updated);
      toast({ title: "Perfil atualizado com sucesso!" });
    } catch (err: any) {
      toast({ title: "Erro ao atualizar perfil", description: err.message || "Tente novamente.", variant: "destructive" });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      return toast({ title: "As senhas não conferem", variant: "destructive" });
    }
    if (pwForm.new_password.length < 6) {
      return toast({ title: "Senha muito curta", description: "A nova senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
    }
    setPwLoading(true);
    try {
      await apiChangePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast({ title: "Senha alterada com sucesso!" });
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err: any) {
      toast({ title: "Erro ao alterar senha", description: err.message || "Tente novamente.", variant: "destructive" });
    } finally {
      setPwLoading(false);
    }
  };

  if (isLoading) return (
    <div className="max-w-3xl space-y-6">
      <div className="h-10 bg-white/5 animate-pulse rounded-xl" />
      <div className="h-64 bg-white/5 animate-pulse rounded-2xl" />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground mt-1">Gerencie suas informações de anunciante.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="p-6 md:p-8 space-y-6">
          <h2 className="text-lg font-bold">Dados Pessoais</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Nome Completo / Empresa *</Label>
              <Input required value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} placeholder="Seu nome ou empresa" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input disabled value={form.email} className="opacity-50 cursor-not-allowed" />
              <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado.</p>
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="(11) 98765-4321" />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp Padrão</Label>
              <Input value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} placeholder="11987654321" />
              <p className="text-xs text-muted-foreground">Somente números, com DDD.</p>
            </div>
            <div className="space-y-2">
              <Label>Cidade</Label>
              <Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="São Paulo" />
            </div>
            <div className="space-y-2">
              <Label>Estado (UF)</Label>
              <Input maxLength={2} value={form.state} onChange={e => setForm({...form, state: e.target.value.toUpperCase()})} placeholder="SP" />
            </div>
          </div>
          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button type="submit" isLoading={isPending}>
              <Save className="w-5 h-5 mr-2" /> Salvar Alterações
            </Button>
          </div>
        </Card>
      </form>

      <form onSubmit={handlePasswordChange}>
        <Card className="p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Alterar Senha</h2>
              <p className="text-muted-foreground text-sm">Mantenha sua conta segura com uma senha forte.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Senha Atual</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  required
                  placeholder="Sua senha atual"
                  value={pwForm.current_password}
                  onChange={e => setPwForm({...pwForm, current_password: e.target.value})}
                  className="pr-10"
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowCurrent(!showCurrent)}>
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nova Senha</Label>
                <div className="relative">
                  <Input
                    type={showNew ? "text" : "password"}
                    required
                    placeholder="Mínimo 6 caracteres"
                    value={pwForm.new_password}
                    onChange={e => setPwForm({...pwForm, new_password: e.target.value})}
                    className="pr-10"
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowNew(!showNew)}>
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Confirmar Nova Senha</Label>
                <div className="relative">
                  <Input
                    type={showConfirm ? "text" : "password"}
                    required
                    placeholder="Repita a nova senha"
                    value={pwForm.confirm_password}
                    onChange={e => setPwForm({...pwForm, confirm_password: e.target.value})}
                    className="pr-10"
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <Button type="submit" isLoading={pwLoading} variant="outline">
              <Lock className="w-4 h-4 mr-2" /> Alterar Senha
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
