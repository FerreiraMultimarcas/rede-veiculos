import React from "react";
import { Car, Eye, MousePointerClick, MessageSquare } from "lucide-react";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, Skeleton } from "@/components/ui";
import { getAuthHeaders } from "@/lib/auth";

export default function DashboardOverview() {
  const { data: stats, isLoading } = useGetDashboardStats({ request: getAuthHeaders() });

  const statCards = [
    { title: "Veículos Ativos", value: stats?.active_vehicles ?? "–", icon: Car, color: "text-blue-400", bg: "bg-blue-500/10" },
    { title: "Total de Visualizações", value: stats?.views.toLocaleString('pt-BR') ?? "–", icon: Eye, color: "text-purple-400", bg: "bg-purple-500/10" },
    { title: "Cliques no WhatsApp", value: stats?.whatsapp_clicks.toLocaleString('pt-BR') ?? "–", icon: MousePointerClick, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { title: "Leads Recebidos", value: stats?.total_leads ?? "–", icon: MessageSquare, color: "text-amber-400", bg: "bg-amber-500/10" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold">Visão Geral</h1>
        <p className="text-muted-foreground mt-1">Acompanhe o desempenho dos seus anúncios.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : statCards.map((s, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.bg} ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-muted-foreground leading-tight">{s.title}</h3>
            </div>
            <div className="text-3xl font-bold">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 h-72 flex flex-col items-center justify-center border-white/5 bg-white/[0.02]">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Eye className="w-6 h-6 text-primary/60" />
          </div>
          <p className="text-muted-foreground text-sm">Gráfico de Visualizações</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Em breve</p>
        </Card>
        <Card className="p-6 h-72 flex flex-col items-center justify-center border-white/5 bg-white/[0.02]">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <MessageSquare className="w-6 h-6 text-primary/60" />
          </div>
          <p className="text-muted-foreground text-sm">Gráfico de Leads</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Em breve</p>
        </Card>
      </div>
    </div>
  );
}
