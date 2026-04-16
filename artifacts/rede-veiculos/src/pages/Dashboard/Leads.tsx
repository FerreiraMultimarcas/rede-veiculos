import React from "react";
import { MessageSquare, Phone, Mail, ExternalLink } from "lucide-react";
import { useListMyLeads } from "@workspace/api-client-react";
import { Card, Badge, Skeleton } from "@/components/ui";
import { getAuthHeaders } from "@/lib/auth";

export default function DashboardLeads() {
  const { data, isLoading } = useListMyLeads({}, { request: getAuthHeaders() });
  const leads = data?.data || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Meus Leads</h1>
        <p className="text-muted-foreground mt-1">Interessados nos seus veículos.</p>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground">
            <MessageSquare className="w-14 h-14 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum lead ainda</h3>
            <p className="text-sm max-w-sm mx-auto">
              Quando um visitante clicar em "Chamar no WhatsApp" ou enviar uma mensagem em algum dos seus anúncios, o lead aparecerá aqui.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="p-4 font-medium">Data</th>
                  <th className="p-4 font-medium">Cliente</th>
                  <th className="p-4 font-medium">Veículo</th>
                  <th className="p-4 font-medium">Origem</th>
                  <th className="p-4 font-medium">Contato</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leads.map(l => (
                  <tr key={l.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(l.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-sm">{l.name}</p>
                      {l.email && (
                        <a href={`mailto:${l.email}`} className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3" /> {l.email}
                        </a>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-primary text-sm">{l.vehicle_title || "Veículo removido"}</p>
                    </td>
                    <td className="p-4">
                      <Badge variant={l.source === "whatsapp" ? "success" : "outline"}>
                        {l.source === "whatsapp" ? "WhatsApp" : "Formulário"}
                      </Badge>
                    </td>
                    <td className="p-4">
                      {l.phone ? (
                        <a
                          href={`https://wa.me/55${l.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          <Phone className="w-4 h-4 shrink-0" />
                          {l.phone}
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Sem telefone</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
