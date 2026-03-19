import React from "react";
import { Users, Car, MessageSquare, Briefcase } from "lucide-react";
import { useGetAdminStats } from "@workspace/api-client-react";
import { MOCK_ADMIN_STATS } from "@/lib/mock-data";
import { Card, Badge, Skeleton } from "@/components/ui";
import { getAuthHeaders } from "@/lib/auth";

export default function AdminOverview() {
  const { data, isLoading } = useGetAdminStats({ request: getAuthHeaders() });
  const stats = data || MOCK_ADMIN_STATS;

  if (isLoading) return <div className="animate-pulse p-8 bg-card rounded-2xl h-96">Carregando painel admin...</div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-red-500">Admin Panel</h1>
        <p className="text-muted-foreground mt-1">Visão global da plataforma.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
        <Card className="p-6"><div className="flex items-center gap-4 mb-2"><Users className="w-5 h-5 text-muted-foreground" /> <h3 className="font-medium">Total Usuários</h3></div><div className="text-3xl font-bold">{stats.total_users}</div></Card>
        <Card className="p-6"><div className="flex items-center gap-4 mb-2"><Briefcase className="w-5 h-5 text-muted-foreground" /> <h3 className="font-medium">Anunciantes</h3></div><div className="text-3xl font-bold">{stats.total_advertisers}</div></Card>
        <Card className="p-6"><div className="flex items-center gap-4 mb-2"><Car className="w-5 h-5 text-muted-foreground" /> <h3 className="font-medium">Veículos Cadastrados</h3></div><div className="text-3xl font-bold">{stats.total_vehicles}</div></Card>
        <Card className="p-6"><div className="flex items-center gap-4 mb-2"><MessageSquare className="w-5 h-5 text-muted-foreground" /> <h3 className="font-medium">Leads Gerados</h3></div><div className="text-3xl font-bold">{stats.total_leads}</div></Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Últimos Usuários</h2>
          <div className="space-y-4">
            {stats.recent_users.map(u => (
              <div key={u.id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <div><p className="font-medium">{u.full_name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                <Badge variant={u.role === 'admin' ? 'destructive' : 'default'}>{u.role}</Badge>
              </div>
            ))}
          </div>
        </Card>
        
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Últimos Veículos</h2>
          <div className="space-y-4">
            {stats.recent_vehicles.slice(0, 4).map(v => (
              <div key={v.id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <div className="flex items-center gap-3">
                  <img src={v.cover_image} className="w-12 h-8 object-cover rounded" alt="" />
                  <div><p className="font-medium text-sm">{v.title}</p><p className="text-xs text-muted-foreground">Por: {v.advertiser_name}</p></div>
                </div>
                <div className="font-bold text-sm text-primary">R$ {v.price.toLocaleString('pt-BR')}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
