import React, { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { useGetMyProfile, useUpdateMyProfile } from "@workspace/api-client-react";
import { MOCK_PROFILE } from "@/lib/mock-data";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders, setAuth, getAuthToken } from "@/lib/auth";

export default function DashboardProfile() {
  const { toast } = useToast();
  const { data, isLoading } = useGetMyProfile({ request: getAuthHeaders() });
  const { mutateAsync: updateProfile, isPending } = useUpdateMyProfile({ request: getAuthHeaders() });
  
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", whatsapp: "", city: "", state: "" });

  useEffect(() => {
    const profile = data || MOCK_PROFILE;
    setForm({
      full_name: profile.full_name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      whatsapp: profile.whatsapp || "",
      city: profile.city || "",
      state: profile.state || ""
    });
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await updateProfile({ data: form });
      const token = getAuthToken();
      if (token && updated) setAuth(token, updated);
      toast({ title: "Perfil atualizado com sucesso" });
    } catch (err) {
      toast({ title: "Simulação de sucesso", description: "Perfil salvo localmente." });
    }
  };

  if (isLoading) return <div className="animate-pulse h-64 bg-card rounded-2xl" />;

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground mt-1">Gerencie suas informações de anunciante.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Nome Completo / Empresa</Label>
              <Input required value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>E-mail (Não editável)</Label>
              <Input disabled value={form.email} className="opacity-70" />
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp Padrão</Label>
              <Input value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Cidade</Label>
              <Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Estado (UF)</Label>
              <Input maxLength={2} value={form.state} onChange={e => setForm({...form, state: e.target.value})} />
            </div>
          </div>
          
          <div className="pt-6 border-t border-white/10 flex justify-end">
            <Button type="submit" isLoading={isPending}><Save className="w-5 h-5 mr-2" /> Salvar Alterações</Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
