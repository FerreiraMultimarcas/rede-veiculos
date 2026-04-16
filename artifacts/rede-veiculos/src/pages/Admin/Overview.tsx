import React, { useState } from "react";
import { Users, Car, MessageSquare, Briefcase, CheckCircle, XCircle, Trash2, Clock, RefreshCw } from "lucide-react";
import { useGetAdminStats } from "@workspace/api-client-react";
import { Card, Badge, Skeleton, Button } from "@/components/ui";
import { getAuthHeaders, getAuthToken } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";

type RegistrationStatus = "pending" | "approved" | "rejected";

interface Registration {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  created_at: string;
}

function useRegistrations(status: RegistrationStatus) {
  return useQuery({
    queryKey: ["admin-registrations", status],
    queryFn: async () => {
      const headers = getAuthHeaders().headers as Record<string, string> || {};
      const res = await fetch(`/api/admin/registrations?status=${status}`, { headers });
      if (!res.ok) throw new Error("Erro ao carregar cadastros");
      const json = await res.json();
      return json.data as Registration[];
    },
  });
}

async function updateRegistration(id: string, action: "approve" | "reject" | "delete") {
  const token = getAuthToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  if (action === "delete") {
    const res = await fetch(`/api/admin/registrations/${id}`, { method: "DELETE", headers });
    if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
    return res.json();
  }
  const res = await fetch(`/api/admin/registrations/${id}/${action}`, { method: "POST", headers });
  if (!res.ok) { const j = await res.json(); throw new Error(j.error); }
  return res.json();
}

function RegistrationsTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeStatus, setActiveStatus] = useState<RegistrationStatus>("pending");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { data: registrations = [], isLoading, refetch } = useRegistrations(activeStatus);

  const handleAction = async (id: string, action: "approve" | "reject" | "delete") => {
    setLoadingId(id);
    try {
      await updateRegistration(id, action);
      const msgs = { approve: "Cadastro aprovado!", reject: "Cadastro recusado.", delete: "Cadastro removido." };
      toast({ title: msgs[action] });
      queryClient.invalidateQueries({ queryKey: ["admin-registrations"] });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    } finally {
      setLoadingId(null);
    }
  };

  const statusLabel = { pending: "Pendentes", approved: "Aprovados", rejected: "Recusados" };
  const statusColors: Record<RegistrationStatus, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    rejected: "bg-red-500/10 text-red-400 border-red-500/30",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-xl font-bold">Solicitações de Cadastro</h2>
        <button onClick={() => refetch()} className="text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {(["pending", "approved", "rejected"] as RegistrationStatus[]).map(s => (
          <button
            key={s}
            onClick={() => setActiveStatus(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${activeStatus === s ? statusColors[s] : "border-white/10 text-muted-foreground hover:text-foreground"}`}
          >
            {statusLabel[s]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : registrations.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Clock className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p>Nenhum cadastro {statusLabel[activeStatus].toLowerCase()}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {registrations.map(reg => (
            <div key={reg.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 gap-4 flex-wrap">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-sm">{reg.full_name || "Sem nome"}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[reg.status as RegistrationStatus] || ""}`}>
                    {statusLabel[reg.status as RegistrationStatus] || reg.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{reg.email}</p>
                {reg.phone && <p className="text-xs text-muted-foreground">{reg.phone}</p>}
                <p className="text-xs text-muted-foreground mt-1">{new Date(reg.created_at).toLocaleDateString("pt-BR", { dateStyle: "long" })}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeStatus === "pending" && (
                  <>
                    <button
                      onClick={() => handleAction(reg.id, "approve")}
                      disabled={loadingId === reg.id}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-medium transition-all disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Aprovar
                    </button>
                    <button
                      onClick={() => handleAction(reg.id, "reject")}
                      disabled={loadingId === reg.id}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 text-xs font-medium transition-all disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Recusar
                    </button>
                  </>
                )}
                {activeStatus === "rejected" && (
                  <button
                    onClick={() => handleAction(reg.id, "approve")}
                    disabled={loadingId === reg.id}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-medium transition-all disabled:opacity-50"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Aprovar
                  </button>
                )}
                <button
                  onClick={() => handleAction(reg.id, "delete")}
                  disabled={loadingId === reg.id}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400 border border-white/10 text-xs font-medium transition-all disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminOverview() {
  const { data: stats, isLoading } = useGetAdminStats({ request: getAuthHeaders() });
  const [activeTab, setActiveTab] = useState<"overview" | "registrations">("overview");

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-20 text-muted-foreground"><p>Erro ao carregar dados do painel.</p></div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Painel Administrativo</h1>
        <p className="text-muted-foreground mt-1">Visão global da plataforma.</p>
      </div>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${activeTab === "overview" ? "bg-primary/15 text-primary border-primary/30" : "border-white/10 text-muted-foreground hover:text-foreground"}`}
        >
          Visão Geral
        </button>
        <button
          onClick={() => setActiveTab("registrations")}
          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${activeTab === "registrations" ? "bg-primary/15 text-primary border-primary/30" : "border-white/10 text-muted-foreground hover:text-foreground"}`}
        >
          Cadastros
        </button>
      </div>

      {activeTab === "registrations" ? (
        <Card className="p-6">
          <RegistrationsTab />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Users className="w-5 h-5 text-blue-400" /></div>
                <h3 className="text-sm font-medium text-muted-foreground">Usuários</h3>
              </div>
              <div className="text-3xl font-bold">{stats.total_users.toLocaleString("pt-BR")}</div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center"><Briefcase className="w-5 h-5 text-purple-400" /></div>
                <h3 className="text-sm font-medium text-muted-foreground">Anunciantes</h3>
              </div>
              <div className="text-3xl font-bold">{stats.total_advertisers.toLocaleString("pt-BR")}</div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Car className="w-5 h-5 text-emerald-400" /></div>
                <h3 className="text-sm font-medium text-muted-foreground">Veículos</h3>
              </div>
              <div className="text-3xl font-bold">{stats.total_vehicles.toLocaleString("pt-BR")}</div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-amber-400" /></div>
                <h3 className="text-sm font-medium text-muted-foreground">Leads</h3>
              </div>
              <div className="text-3xl font-bold">{stats.total_leads.toLocaleString("pt-BR")}</div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Últimos Usuários</h2>
              <div className="space-y-3">
                {stats.recent_users.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum usuário cadastrado.</p>
                ) : stats.recent_users.map((u: any) => (
                  <div key={u.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div>
                      <p className="font-medium text-sm">{u.full_name || "Sem nome"}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {u.status === "pending" && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">pendente</span>}
                      {u.status === "rejected" && <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/30">recusado</span>}
                      <Badge variant={u.role === "admin" ? "destructive" : u.role === "anunciante" ? "default" : "outline"}>
                        {u.role}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Últimos Veículos</h2>
              <div className="space-y-3">
                {stats.recent_vehicles.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum veículo cadastrado.</p>
                ) : stats.recent_vehicles.slice(0, 5).map((v: any) => (
                  <div key={v.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3 min-w-0">
                      {v.cover_image && (
                        <img src={v.cover_image} className="w-12 h-8 object-cover rounded-md shrink-0" alt="" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{v.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{v.advertiser_name}</p>
                      </div>
                    </div>
                    <div className="font-bold text-sm text-primary whitespace-nowrap ml-2">
                      {Number(v.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
