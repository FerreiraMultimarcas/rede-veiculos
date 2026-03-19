import React from "react";
import { Link } from "wouter";
import { MapPin, Settings2, Fuel, Calendar } from "lucide-react";
import { VehicleSummary } from "@workspace/api-client-react";
import { Badge, Card } from "./ui";

const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

export function VehicleCard({ vehicle }: { vehicle: VehicleSummary }) {
  return (
    <Link href={`/veiculo/${vehicle.id}`}>
      <Card className="group cursor-pointer hover:border-primary/50 transition-all duration-500 flex flex-col h-full bg-card/40">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img 
            src={vehicle.cover_image || "https://images.unsplash.com/photo-1503376713246-ce3804825921?w=800&q=80"} 
            alt={vehicle.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
          
          <div className="absolute top-4 left-4 flex gap-2">
            {vehicle.is_featured && <Badge variant="default" className="bg-primary text-white border-none shadow-lg">Destaque</Badge>}
          </div>
          
          <div className="absolute bottom-4 left-4 right-4">
            <div className="text-2xl font-bold text-white tracking-tight">{formatCurrency(vehicle.price)}</div>
          </div>
        </div>
        
        <div className="p-5 flex flex-col flex-1">
          <div className="mb-4">
            <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">{vehicle.brand_name} {vehicle.model_name}</p>
            <h3 className="text-lg font-bold text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors">{vehicle.title}</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-muted-foreground mb-6 mt-auto">
            <div className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-primary/70" /> {vehicle.year_manufacture}/{vehicle.year_model}</div>
            <div className="flex items-center gap-1.5"><Settings2 className="w-4 h-4 text-primary/70" /> {vehicle.mileage?.toLocaleString('pt-BR')} km</div>
            <div className="flex items-center gap-1.5"><Fuel className="w-4 h-4 text-primary/70" /> {vehicle.fuel_type}</div>
            <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary/70" /> {vehicle.city} - {vehicle.state}</div>
          </div>
          
          <div className="pt-4 border-t border-white/10 flex justify-between items-center text-sm font-medium text-foreground">
            Ver detalhes
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-primary group-hover:translate-x-1 transition-transform" stroke="currentColor" strokeWidth="2"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
          </div>
        </div>
      </Card>
    </Link>
  );
}
