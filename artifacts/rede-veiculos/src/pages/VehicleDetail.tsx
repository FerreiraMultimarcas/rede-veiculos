import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { MessageCircle, MapPin, Gauge, Fuel, Settings2, Calendar, Phone } from "lucide-react";
import { useGetVehicle, useCreateLead } from "@workspace/api-client-react";
import { MOCK_VEHICLE_DETAIL, MOCK_VEHICLES } from "@/lib/mock-data";
import { Button, Input, Card, Badge, Label } from "@/components/ui";
import { VehicleCard } from "@/components/VehicleCard";
import { useToast } from "@/hooks/use-toast";

const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  
  const { data, isLoading } = useGetVehicle(id || "1", { query: { enabled: !!id } });
  const vehicle = data || MOCK_VEHICLE_DETAIL;

  const { mutate: createLead, isPending: submitting } = useCreateLead({
    mutation: {
      onSuccess: () => {
        toast({ title: "Mensagem enviada com sucesso!", description: "O vendedor entrará em contato em breve." });
        setForm({ name: '', phone: '', email: '', message: '' });
      },
      onError: () => toast({ title: "Erro ao enviar", description: "Tente novamente mais tarde.", variant: "destructive" })
    }
  });

  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });

  if (isLoading) return <div className="min-h-[70vh] flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createLead({ data: { vehicle_id: vehicle.id, ...form, source: "form" } });
  };

  const handleWhatsAppClick = () => {
    createLead({ data: { vehicle_id: vehicle.id, name: 'Lead WhatsApp', source: 'whatsapp' } });
    const text = encodeURIComponent(`Olá, tenho interesse no veículo ${vehicle.title} anunciado na Rede Veículos.`);
    window.open(`https://wa.me/55${vehicle.whatsapp || vehicle.advertiser_whatsapp}?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-sm text-muted-foreground mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link> / 
        <Link href="/estoque" className="hover:text-primary transition-colors">Estoque</Link> / 
        <span className="text-foreground">{vehicle.title}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-black aspect-[16/10] relative">
            <img src={vehicle.images?.[activeImage]?.image_url || vehicle.images?.[0]?.image_url} alt="Vehicle" className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
            {vehicle.images?.map((img, i) => (
              <button key={img.id} onClick={() => setActiveImage(i)} className={`shrink-0 w-32 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all ${activeImage === i ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <img src={img.image_url} className="w-full h-full object-cover" alt="" />
              </button>
            ))}
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Especificações</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-8 gap-x-4">
              {[
                { icon: Calendar, label: "Ano", value: `${vehicle.year_manufacture}/${vehicle.year_model}` },
                { icon: Gauge, label: "Quilometragem", value: `${vehicle.mileage?.toLocaleString('pt-BR')} km` },
                { icon: Fuel, label: "Combustível", value: vehicle.fuel_type },
                { icon: Settings2, label: "Câmbio", value: vehicle.transmission },
                { icon: MapPin, label: "Localização", value: `${vehicle.city} - ${vehicle.state}` },
                { icon: Settings2, label: "Cor", value: vehicle.color || "Não informada" }
              ].map((s, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <span className="text-muted-foreground text-sm flex items-center gap-2"><s.icon className="w-4 h-4" /> {s.label}</span>
                  <span className="font-semibold text-lg">{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-4">Sobre o Veículo</h2>
            <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
              {vehicle.description?.split('\n').map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-28 border-primary/20">
            <div className="mb-6 pb-6 border-b border-white/10">
              <Badge variant="outline" className="mb-3 uppercase tracking-wider">{vehicle.brand_name}</Badge>
              <h1 className="text-2xl font-display font-bold leading-tight mb-2">{vehicle.title}</h1>
              <p className="text-sm text-muted-foreground mb-4">{vehicle.version}</p>
              <div className="text-4xl font-bold text-primary tracking-tight">{formatCurrency(vehicle.price)}</div>
            </div>

            <div className="mb-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-xl font-bold">
                {vehicle.advertiser_name?.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{vehicle.advertiser_name}</p>
                <p className="text-sm text-muted-foreground">Anunciante Verificado</p>
              </div>
            </div>

            <Button className="w-full h-14 text-lg bg-[#25D366] hover:bg-[#128C7E] text-white shadow-lg shadow-[#25D366]/20 mb-4" onClick={handleWhatsAppClick}>
              <MessageCircle className="mr-2" /> Chamar no WhatsApp
            </Button>

            <div className="relative mb-6 text-center">
              <span className="bg-card px-3 text-xs uppercase tracking-wider text-muted-foreground relative z-10">OU ENVIE UMA MENSAGEM</span>
              <div className="absolute top-1/2 left-0 w-full h-px bg-white/10" />
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div>
                <Input placeholder="Seu nome" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <Input type="tel" placeholder="Telefone / WhatsApp" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div>
                <Input type="email" placeholder="E-mail" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div>
                <textarea 
                  className="flex w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary min-h-[100px] resize-none"
                  placeholder="Olá, tenho interesse neste veículo. Ainda está disponível?"
                  value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                />
              </div>
              <Button type="submit" variant="secondary" className="w-full h-12" isLoading={submitting}>Enviar Mensagem</Button>
            </form>
          </Card>
        </div>
      </div>

      <div className="mt-24 pt-16 border-t border-white/5">
        <h2 className="text-3xl font-display font-bold mb-8">Veículos Similares</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_VEHICLES.map(v => <VehicleCard key={v.id} vehicle={v} />)}
        </div>
      </div>
    </div>
  );
}
