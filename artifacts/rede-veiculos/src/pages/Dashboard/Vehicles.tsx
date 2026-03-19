import React from "react";
import { Link } from "wouter";
import { Edit2, Trash2, ExternalLink, Plus } from "lucide-react";
import { useListMyVehicles, useDeleteVehicle } from "@workspace/api-client-react";
import { MOCK_VEHICLES } from "@/lib/mock-data";
import { Button, Card, Badge, Skeleton } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders } from "@/lib/auth";

export default function DashboardVehicles() {
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListMyVehicles({}, { request: getAuthHeaders() });
  const { mutate: deleteVehicle } = useDeleteVehicle({
    mutation: {
      onSuccess: () => {
        toast({ title: "Veículo excluído" });
        refetch();
      }
    }
  });

  const vehicles = data?.data?.length ? data.data : MOCK_VEHICLES;

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Meus Veículos</h1>
          <p className="text-muted-foreground mt-1">Gerencie seu estoque na plataforma.</p>
        </div>
        <Link href="/dashboard/veiculos/novo">
          <Button><Plus className="w-5 h-5 mr-2" /> Cadastrar Veículo</Button>
        </Link>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-sm uppercase tracking-wider text-muted-foreground">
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
              ) : vehicles.map(v => (
                <tr key={v.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <img src={v.cover_image} alt={v.title} className="w-16 h-12 object-cover rounded-md" />
                      <div>
                        <p className="font-semibold">{v.title}</p>
                        <p className="text-xs text-muted-foreground">{v.year_manufacture}/{v.year_model} • {v.brand_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium">R$ {v.price.toLocaleString('pt-BR')}</td>
                  <td className="p-4">
                    <Badge variant={v.status === 'ativo' ? 'success' : v.status === 'vendido' ? 'default' : 'outline'}>
                      {v.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/veiculo/${v.id}`} target="_blank">
                        <Button variant="ghost" size="icon" title="Ver Anúncio"><ExternalLink className="w-4 h-4" /></Button>
                      </Link>
                      <Link href={`/dashboard/veiculos/${v.id}/editar`}>
                        <Button variant="ghost" size="icon" title="Editar"><Edit2 className="w-4 h-4" /></Button>
                      </Link>
                      <Button variant="ghost" size="icon" title="Excluir" className="text-red-400 hover:text-red-300" onClick={() => { if(confirm('Tem certeza?')) deleteVehicle({ id: v.id })}}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && vehicles.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <Car className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum veículo cadastrado ainda.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
