import React from "react";
import { MessageSquare, Phone } from "lucide-react";
import { useListMyLeads } from "@workspace/api-client-react";
import { MOCK_LEADS } from "@/lib/mock-data";
import { Card, Badge, Skeleton } from "@/components/ui";
import { getAuthHeaders } from "@/lib/auth";

export default function DashboardLeads() {
  const { data, isLoading } = useListMyLeads({}, { request: getAuthHeaders() });
  const leads = data?.data?.length ? data.data : MOCK_LEADS;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Meus Leads</h1>
        <p className="text-muted-foreground mt-1">Interessados nos seus veículos.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-sm uppercase tracking-wider text-muted-foreground">
                <th className="p-4 font-medium">Data</th>
                <th className="p-4 font-medium">Cliente</th>
                <th className="p-4 font-medium">Veículo Interesse</th>
                <th className="p-4 font-medium">Origem</th>
                <th className="p-4 font-medium">Contato</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                ))
              ) : leads.map(l => (
                <tr key={l.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 whitespace-nowrap text-sm">{new Date(l.created_at).toLocaleDateString('pt-BR')}</td>
                  <td className="p-4">
                    <p className="font-semibold">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{l.email || "Sem e-mail"}</p>
                  </td>
                  <td className="p-4 font-medium text-primary">{l.vehicle_title || "ID: " + l.vehicle_id}</td>
                  <td className="p-4">
                    <Badge variant={l.source === 'whatsapp' ? 'success' : 'outline'}>
                      {l.source === 'whatsapp' ? 'WhatsApp' : 'Formulário'}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <a href={`https://wa.me/55${l.phone?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:text-primary transition-colors">
                      <Phone className="w-4 h-4" /> {l.phone}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && leads.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum lead recebido ainda.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
