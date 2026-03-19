import React from "react";
import { Users, Car, MessageSquare, Briefcase } from "lucide-react";
import { useGetAdminStats } from "@workspace/api-client-react";
import { Card, Badge, Skeleton } from "@/components/ui";
import { getAuthHeaders } from "@/lib/auth";

export default function AdminOverview() {
  const { data: stats, isLoading } = useGetAdminStats({ request: getAuthHeaders() });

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
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>Erro ao carregar dados do painel.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Painel Administrativo</h1>
        <p className="text-muted-foreground mt-1">Visão global da plataforma.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Users className="w-5 h-5 text-blue-400" /></div>
            <h3 className="text-sm font-medium text-muted-foreground">Usuários</h3>
          </div>
          <div className="text-3xl font-bold">{stats.total_users.toLocaleString('pt-BR')}</div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center"><Briefcase className="w-5 h-5 text-purple-400" /></div>
            <h3 className="text-sm font-medium text-muted-foreground">Anunciantes</h3>
          </div>
          <div className="text-3xl font-bold">{stats.total_advertisers.toLocaleString('pt-BR')}</div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center"><Car className="w-5 h-5 text-emerald-400" /></div>
            <h3 className="text-sm font-medium text-muted-foreground">Veículos</h3>
          </div>
          <div className="text-3xl font-bold">{stats.total_vehicles.toLocaleString('pt-BR')}</div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-amber-400" /></div>
            <h3 className="text-sm font-medium text-muted-foreground">Leads</h3>
          </div>
          <div className="text-3xl font-bold">{stats.total_leads.toLocaleString('pt-BR')}</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Últimos Usuários</h2>
          <div className="space-y-3">
            {stats.recent_users.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum usuário cadastrado.</p>
            ) : stats.recent_users.map(u => (
              <div key={u.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <p className="font-medium text-sm">{u.full_name || "Sem nome"}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <Badge variant={u.role === 'admin' ? 'destructive' : u.role === 'anunciante' ? 'default' : 'outline'}>
                  {u.role}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Últimos Veículos</h2>
          <div className="space-y-3">
            {stats.recent_vehicles.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhum veículo cadastrado.</p>
            ) : stats.recent_vehicles.slice(0, 5).map(v => (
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
                  {Number(v.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
