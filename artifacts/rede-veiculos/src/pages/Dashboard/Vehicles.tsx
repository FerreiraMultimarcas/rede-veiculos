import React from "react";
import { Link } from "wouter";
import { Edit2, Trash2, ExternalLink, Plus, Car } from "lucide-react";
import { useListMyVehicles, useDeleteVehicle } from "@workspace/api-client-react";
import { Button, Card, Badge, Skeleton } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders } from "@/lib/auth";

export default function DashboardVehicles() {
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListMyVehicles({}, { request: getAuthHeaders() });
  const { mutate: deleteVehicle } = useDeleteVehicle({
    request: getAuthHeaders(),
    mutation: {
      onSuccess: () => {
        toast({ title: "Veículo excluído" });
        refetch();
      },
      onError: () => {
        toast({ title: "Erro ao excluir veículo", variant: "destructive" });
      }
    }
  });

  const vehicles = data?.data || [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold">Meus Veículos</h1>
          <p className="text-muted-foreground mt-1">Gerencie seu estoque na plataforma.</p>
        </div>
        <Link href="/dashboard/veiculos/novo">
          <Button className="w-full sm:w-auto"><Plus className="w-5 h-5 mr-2" /> Cadastrar Veículo</Button>
        </Link>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                <th className="p-4 font-medium">Veículo</th>
                <th className="p-4 font-medium">Preço</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}><td colSpan={4} className="p-4"><Skeleton className="h-16 w-full" /></td></tr>
                ))
              ) : vehicles.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="p-12 text-center text-muted-foreground">
                      <Car className="w-12 h-12 mx-auto mb-4 opacity-40" />
                      <p className="font-medium mb-1">Nenhum veículo cadastrado</p>
                      <p className="text-sm">Clique em "Cadastrar Veículo" para começar.</p>
                    </div>
                  </td>
                </tr>
              ) : vehicles.map(v => (
                <tr key={v.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      {v.cover_image ? (
                        <img src={v.cover_image} alt={v.title} className="w-16 h-12 object-cover rounded-lg shrink-0" />
                      ) : (
                        <div className="w-16 h-12 bg-white/5 rounded-lg flex items-center justify-center shrink-0">
                          <Car className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{v.title}</p>
                        <p className="text-xs text-muted-foreground">{v.year_manufacture}/{v.year_model} · {v.brand_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium whitespace-nowrap">
                    {Number(v.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                  </td>
                  <td className="p-4">
                    <Badge variant={v.status === 'ativo' ? 'success' : v.status === 'vendido' ? 'default' : 'outline'}>
                      {v.status === 'ativo' ? 'Ativo' : v.status === 'vendido' ? 'Vendido' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <Link href={`/veiculo/${v.id}`}>
                        <Button variant="ghost" size="icon" title="Ver Anúncio"><ExternalLink className="w-4 h-4" /></Button>
                      </Link>
                      <Link href={`/dashboard/veiculos/${v.id}/editar`}>
                        <Button variant="ghost" size="icon" title="Editar"><Edit2 className="w-4 h-4" /></Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Excluir"
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={() => { if (confirm('Tem certeza que deseja excluir este veículo? Esta ação não pode ser desfeita.')) deleteVehicle({ id: v.id }); }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
