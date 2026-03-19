import React from "react";
import { Car, Eye, MousePointerClick, MessageSquare } from "lucide-react";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { MOCK_STATS } from "@/lib/mock-data";
import { Card, Skeleton } from "@/components/ui";

export default function DashboardOverview() {
  const { data, isLoading } = useGetDashboardStats({ request: { headers: { Authorization: `Bearer ${localStorage.getItem('rv_token')}` } } });
  const stats = data || MOCK_STATS;

  if (isLoading) return <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>;

  const statCards = [
    { title: "Veículos Ativos", value: stats.active_vehicles, icon: Car, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Total de Visualizações", value: stats.views.toLocaleString('pt-BR'), icon: Eye, color: "text-purple-500", bg: "bg-purple-500/10" },
    { title: "Cliques no WhatsApp", value: stats.whatsapp_clicks, icon: MousePointerClick, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Leads Recebidos", value: stats.total_leads, icon: MessageSquare, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Visão Geral</h1>
        <p className="text-muted-foreground mt-1">Acompanhe o desempenho dos seus anúncios.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((s, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.bg} ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-muted-foreground">{s.title}</h3>
            </div>
            <div className="text-3xl font-bold">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 h-80 flex items-center justify-center border-white/5">
          <p className="text-muted-foreground">Gráfico de Visualizações (Em breve)</p>
        </Card>
        <Card className="p-6 h-80 flex items-center justify-center border-white/5">
          <p className="text-muted-foreground">Gráfico de Leads (Em breve)</p>
        </Card>
      </div>
    </div>
  );
}
