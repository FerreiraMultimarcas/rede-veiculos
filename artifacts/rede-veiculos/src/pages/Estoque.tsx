import React, { useState, useEffect } from "react";
import { SlidersHorizontal, SearchX } from "lucide-react";
import { useListVehicles, useListBrands, useListModels } from "@workspace/api-client-react";
import { MOCK_VEHICLES } from "@/lib/mock-data";
import { Button, Input, Select, Card, Skeleton } from "@/components/ui";
import { VehicleCard } from "@/components/VehicleCard";

export default function Estoque() {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const init: Record<string, string> = {};
    for (const [key, value] of params.entries()) {
      if (value) init[key] = value;
    }
    setFilters(init);
  }, []);

  const { data: brandsData } = useListBrands();
  const { data: modelsData } = useListModels(filters.brand_id || "", {
    query: { enabled: !!filters.brand_id }
  });

  const brands = brandsData || [];
  const models = modelsData || [];

  const { data, isLoading } = useListVehicles(filters as any);
  const vehicles = data?.data?.length ? data.data : (!isLoading && !data ? MOCK_VEHICLES : data?.data || []);

  const set = (key: string, value: string) => {
    setFilters(prev => {
      const next = { ...prev, [key]: value };
      if (!value) delete next[key];
      if (key === "brand_id") delete next["model_id"];
      return next;
    });
  };

  const FilterSidebar = () => (
    <div className="space-y-6">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Filtros</h3>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Marca</label>
          <Select value={filters.brand_id || ""} onChange={e => set("brand_id", e.target.value)}>
            <option value="">Todas as Marcas</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Modelo</label>
          <Select value={filters.model_id || ""} onChange={e => set("model_id", e.target.value)} disabled={!filters.brand_id}>
            <option value="">Todos os Modelos</option>
            {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Ano Min.</label>
            <Input type="number" placeholder="2018" value={filters.year_min || ""} onChange={e => set("year_min", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Ano Max.</label>
            <Input type="number" placeholder="2025" value={filters.year_max || ""} onChange={e => set("year_max", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Preço Min.</label>
            <Input type="number" placeholder="R$" value={filters.price_min || ""} onChange={e => set("price_min", e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Preço Max.</label>
            <Input type="number" placeholder="R$" value={filters.price_max || ""} onChange={e => set("price_max", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Combustível</label>
          <Select value={filters.fuel_type || ""} onChange={e => set("fuel_type", e.target.value)}>
            <option value="">Todos</option>
            {["Gasolina", "Flex", "Etanol", "Diesel", "Elétrico", "Híbrido"].map(o => <option key={o} value={o}>{o}</option>)}
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium mb-1.5 block text-muted-foreground">Câmbio</label>
          <Select value={filters.transmission || ""} onChange={e => set("transmission", e.target.value)}>
            <option value="">Todos</option>
            <option value="Automático">Automático</option>
            <option value="Manual">Manual</option>
            <option value="CVT">CVT</option>
          </Select>
        </div>
      </div>
      {Object.keys(filters).length > 0 && (
        <Button variant="outline" className="w-full" onClick={() => setFilters({})}>Limpar Filtros</Button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold">Estoque</h1>
          <p className="text-muted-foreground mt-2">
            {isLoading ? "Carregando..." : `${data?.total ?? vehicles.length} veículos encontrados`}
          </p>
        </div>
        <Button variant="secondary" className="lg:hidden w-full sm:w-auto flex items-center justify-center gap-2" onClick={() => setShowMobileFilters(!showMobileFilters)}>
          <SlidersHorizontal className="w-4 h-4" /> {showMobileFilters ? "Ocultar" : "Filtros"}
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="hidden lg:block w-72 shrink-0">
          <Card className="p-6 sticky top-28">
            <FilterSidebar />
          </Card>
        </aside>

        {showMobileFilters && (
          <Card className="p-6 lg:hidden">
            <FilterSidebar />
          </Card>
        )}

        <div className="flex-1">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="py-20 text-center bg-card/30 rounded-2xl border border-white/5 flex flex-col items-center justify-center">
              <SearchX className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-2xl font-bold mb-2">Nenhum veículo encontrado</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">Tente ajustar seus filtros para ver mais resultados.</p>
              <Button onClick={() => setFilters({})}>Limpar Todos os Filtros</Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {vehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
