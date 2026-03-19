import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Filter, SlidersHorizontal, SearchX } from "lucide-react";
import { useListVehicles } from "@workspace/api-client-react";
import { MOCK_VEHICLES, MOCK_BRANDS, MOCK_MODELS } from "@/lib/mock-data";
import { Button, Input, Select, Card, Skeleton } from "@/components/ui";
import { VehicleCard } from "@/components/VehicleCard";

export default function Estoque() {
  const [filters, setFilters] = useState<any>({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Parse query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialFilters: any = {};
    for (const [key, value] of params.entries()) {
      if (value) initialFilters[key] = value;
    }
    setFilters(initialFilters);
  }, []);

  const { data, isLoading } = useListVehicles(filters);
  const vehicles = data?.data?.length ? data.data : MOCK_VEHICLES;

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev: any) => {
      const next = { ...prev, [key]: value };
      if (!value) delete next[key];
      if (key === 'brand_id') delete next['model_id']; // reset model if brand changes
      return next;
    });
  };

  const currentModels = filters.brand_id ? MOCK_MODELS.filter(m => m.brand_id === filters.brand_id) : MOCK_MODELS;

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Filtros</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium mb-1.5 block">Marca</label>
            <Select value={filters.brand_id || ""} onChange={e => handleFilterChange('brand_id', e.target.value)}>
              <option value="">Todas as Marcas</option>
              {MOCK_BRANDS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1.5 block">Modelo</label>
            <Select value={filters.model_id || ""} onChange={e => handleFilterChange('model_id', e.target.value)} disabled={!filters.brand_id}>
              <option value="">Todos os Modelos</option>
              {currentModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium mb-1.5 block">Ano Min.</label>
              <Input type="number" placeholder="Ex: 2020" value={filters.year_min || ""} onChange={e => handleFilterChange('year_min', e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium mb-1.5 block">Ano Max.</label>
              <Input type="number" placeholder="Ex: 2024" value={filters.year_max || ""} onChange={e => handleFilterChange('year_max', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium mb-1.5 block">Preço Min.</label>
              <Input type="number" placeholder="R$" value={filters.price_min || ""} onChange={e => handleFilterChange('price_min', e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium mb-1.5 block">Preço Max.</label>
              <Input type="number" placeholder="R$" value={filters.price_max || ""} onChange={e => handleFilterChange('price_max', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium mb-1.5 block">Câmbio</label>
            <Select value={filters.transmission || ""} onChange={e => handleFilterChange('transmission', e.target.value)}>
              <option value="">Todos</option>
              <option value="Automático">Automático</option>
              <option value="Manual">Manual</option>
            </Select>
          </div>
        </div>
      </div>
      <Button variant="outline" className="w-full" onClick={() => setFilters({})}>Limpar Filtros</Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold">Estoque</h1>
          <p className="text-muted-foreground mt-2">{vehicles.length} veículos encontrados</p>
        </div>
        <Button variant="secondary" className="md:hidden w-full flex items-center justify-center gap-2" onClick={() => setShowMobileFilters(!showMobileFilters)}>
          <SlidersHorizontal className="w-4 h-4" /> Filtros
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0">
          <Card className="p-6 sticky top-28">
            <FilterSidebar />
          </Card>
        </aside>

        {/* Mobile Filters */}
        {showMobileFilters && (
          <Card className="p-6 lg:hidden mb-6">
            <FilterSidebar />
          </Card>
        )}

        {/* Main Content */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="py-20 text-center bg-card/30 rounded-2xl border border-white/5 flex flex-col items-center justify-center">
              <SearchX className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-2xl font-bold mb-2">Nenhum veículo encontrado</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">Tente ajustar seus filtros ou remover alguns parâmetros para ver mais resultados.</p>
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
