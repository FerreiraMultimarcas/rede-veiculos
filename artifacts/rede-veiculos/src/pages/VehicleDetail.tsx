import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { MessageCircle, MapPin, Gauge, Fuel, Settings2, Calendar, ArrowLeft } from "lucide-react";
import { useGetVehicle, useCreateLead, useListVehicles } from "@workspace/api-client-react";
import { Button, Input, Card, Badge } from "@/components/ui";
import { VehicleCard } from "@/components/VehicleCard";
import { useToast } from "@/hooks/use-toast";

const formatCurrency = (val: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(val);

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });

  const { data: vehicle, isLoading } = useGetVehicle(id || "", { query: { enabled: !!id } });

  const { data: similarData } = useListVehicles(
    { limit: 5, status: "ativo" },
    { query: { enabled: !!vehicle } }
  );
  const similarVehicles = (similarData?.data || []).filter(v => v.id !== id).slice(0, 4);

  const { mutate: createLead, isPending: submitting } = useCreateLead({
    mutation: {
      onSuccess: () => {
        toast({ title: "Mensagem enviada!", description: "O anunciante entrará em contato em breve." });
        setForm({ name: "", phone: "", email: "", message: "" });
      },
      onError: () => toast({ title: "Erro ao enviar", description: "Tente novamente mais tarde.", variant: "destructive" }),
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold mb-2">Veículo não encontrado</h2>
        <p className="text-muted-foreground mb-6">Este anúncio pode ter sido removido ou não existe.</p>
        <Link href="/estoque">
          <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Ver Estoque</Button>
        </Link>
      </div>
    );
  }

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead({ data: { vehicle_id: vehicle.id, ...form, source: "form" } });
  };

  const handleWhatsAppClick = () => {
    createLead({ data: { vehicle_id: vehicle.id, name: "Lead WhatsApp", source: "whatsapp" } });
    const whatsapp = vehicle.whatsapp || vehicle.advertiser_whatsapp;
    const text = encodeURIComponent(`Olá, tenho interesse no veículo ${vehicle.title} anunciado na Rede Veículos.`);
    if (whatsapp) {
      window.open(`https://wa.me/55${whatsapp.replace(/\D/g, "")}?text=${text}`, "_blank");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="text-sm text-muted-foreground mb-6 flex items-center gap-1.5">
        <Link href="/" className="hover:text-primary transition-colors">Início</Link>
        <span>/</span>
        <Link href="/estoque" className="hover:text-primary transition-colors">Estoque</Link>
        <span>/</span>
        <span className="text-foreground truncate max-w-[200px]">{vehicle.title}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Left: Gallery + Specs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-black aspect-[16/10] relative">
            {vehicle.images && vehicle.images.length > 0 ? (
              <img
                src={vehicle.images[activeImage]?.image_url}
                alt={vehicle.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                Sem fotos disponíveis
              </div>
            )}
          </div>

          {vehicle.images && vehicle.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {vehicle.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={`shrink-0 w-28 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === i ? "border-primary" : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  <img src={img.image_url} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-6">Especificações</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-4">
              {[
                { icon: Calendar, label: "Ano", value: `${vehicle.year_manufacture}/${vehicle.year_model}` },
                { icon: Gauge, label: "Quilometragem", value: vehicle.mileage ? `${vehicle.mileage.toLocaleString("pt-BR")} km` : "Não informada" },
                { icon: Fuel, label: "Combustível", value: vehicle.fuel_type || "Não informado" },
                { icon: Settings2, label: "Câmbio", value: vehicle.transmission || "Não informado" },
                { icon: MapPin, label: "Localização", value: `${vehicle.city} - ${vehicle.state}` },
                { icon: Settings2, label: "Cor", value: vehicle.color || "Não informada" },
              ].map((s, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <span className="text-muted-foreground text-sm flex items-center gap-1.5">
                    <s.icon className="w-4 h-4" /> {s.label}
                  </span>
                  <span className="font-semibold">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {vehicle.description && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-4">Sobre o Veículo</h2>
              <div className="text-muted-foreground leading-relaxed space-y-3">
                {vehicle.description.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </div>
          )}
        </div>

        {/* Right: Price + Contact */}
        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-28 border-primary/20">
            <div className="mb-6 pb-6 border-b border-white/10">
              <Badge variant="outline" className="mb-3 uppercase tracking-wider text-xs">{vehicle.brand_name}</Badge>
              <h1 className="text-2xl font-display font-bold leading-tight mb-2">{vehicle.title}</h1>
              {vehicle.version && <p className="text-sm text-muted-foreground mb-4">{vehicle.version}</p>}
              <div className="text-4xl font-bold text-primary tracking-tight">{formatCurrency(vehicle.price)}</div>
            </div>

            <div className="mb-6 flex items-center gap-3">
              <div className="w-11 h-11 bg-white/10 rounded-full flex items-center justify-center text-lg font-bold shrink-0">
                {vehicle.advertiser_name?.charAt(0) || "V"}
              </div>
              <div>
                <p className="font-semibold text-sm">{vehicle.advertiser_name || "Anunciante"}</p>
                <p className="text-xs text-muted-foreground">Anunciante Verificado</p>
              </div>
            </div>

            <Button
              className="w-full h-14 text-base bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg shadow-[#25D366]/20 mb-4"
              onClick={handleWhatsAppClick}
            >
              <MessageCircle className="mr-2 h-5 w-5" /> Chamar no WhatsApp
            </Button>

            <div className="relative mb-5 text-center">
              <span className="relative z-10 bg-card px-3 text-xs uppercase tracking-wider text-muted-foreground">ou envie uma mensagem</span>
              <div className="absolute top-1/2 left-0 w-full h-px bg-white/10" />
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-3">
              <Input placeholder="Seu nome *" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <Input type="tel" placeholder="Telefone / WhatsApp *" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <Input type="email" placeholder="E-mail" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <textarea
                className="flex w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary min-h-[90px] resize-none"
                placeholder="Tenho interesse neste veículo. Ainda está disponível?"
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
              />
              <Button type="submit" variant="secondary" className="w-full h-12" isLoading={submitting}>
                Enviar Mensagem
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {similarVehicles.length > 0 && (
        <div className="mt-24 pt-16 border-t border-white/5">
          <h2 className="text-3xl font-display font-bold mb-8">Veículos Similares</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarVehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        </div>
      )}
    </div>
  );
}
