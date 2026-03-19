import React, { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { useGetMyProfile, useUpdateMyProfile } from "@workspace/api-client-react";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders, setAuth, getAuthToken } from "@/lib/auth";

export default function DashboardProfile() {
  const { toast } = useToast();
  const { data, isLoading } = useGetMyProfile({ request: getAuthHeaders() });
  const { mutateAsync: updateProfile, isPending } = useUpdateMyProfile({ request: getAuthHeaders() });

  const [form, setForm] = useState({ full_name: "", email: "", phone: "", whatsapp: "", city: "", state: "" });

  useEffect(() => {
    if (data) {
      setForm({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        whatsapp: data.whatsapp || "",
        city: data.city || "",
        state: data.state || ""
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

  if (isLoading) return (
    <div className="max-w-3xl space-y-6">
      <div className="h-10 bg-white/5 animate-pulse rounded-xl" />
      <div className="h-64 bg-white/5 animate-pulse rounded-2xl" />
    </div>
  );

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground mt-1">Gerencie suas informações de anunciante.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="p-6 md:p-8 space-y-6">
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
    </div>
  );
}
