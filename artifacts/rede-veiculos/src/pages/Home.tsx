import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, ChevronLeft, ShieldCheck, Zap, Gem } from "lucide-react";
import { useListVehicles, useListBrands } from "@workspace/api-client-react";
import { Button, Input, Select, Card, Badge } from "@/components/ui";
import { VehicleCard } from "@/components/VehicleCard";

const PAGE_SIZE = 3;
const ROTATE_INTERVAL = 4500;

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({ brand_id: "", year_min: "", price_max: "" });
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const { data: brandsData } = useListBrands();
  const brands = brandsData || [];

  const { data: allData, isLoading } = useListVehicles({ status: "ativo", limit: 60 });
  const allVehicles = allData?.data || [];
  const totalPages = Math.max(1, Math.ceil(allVehicles.length / PAGE_SIZE));
  const currentVehicles = allVehicles.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const goToPage = useCallback((next: number, dir = 1) => {
    setDirection(dir);
    setPage((next + totalPages) % totalPages);
  }, [totalPages]);

  useEffect(() => {
    if (allVehicles.length <= PAGE_SIZE) return;
    const timer = setInterval(() => goToPage(page + 1, 1), ROTATE_INTERVAL);
    return () => clearInterval(timer);
  }, [page, allVehicles.length, goToPage]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (searchParams.brand_id) query.append("brand_id", searchParams.brand_id);
    if (searchParams.year_min) query.append("year_min", searchParams.year_min);
    if (searchParams.price_max) query.append("price_max", searchParams.price_max);
    setLocation(`/estoque?${query.toString()}`);
  };

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-32 px-4">
        <div className="absolute inset-0 z-0">
          <img src={`${import.meta.env.BASE_URL}images/hero.png`} alt="Hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <Badge className="mb-6 bg-primary/20 text-primary border-primary/30">Plataforma Premium</Badge>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-[1.1] mb-6 tracking-tight text-white drop-shadow-2xl">
              Exclusividade em cada <span className="text-primary italic">detalhe.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl">
              A maior rede de veículos premium do Brasil. Encontre o esportivo ou SUV perfeito para sua garagem hoje mesmo.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/estoque"><Button size="lg">Explorar Estoque</Button></Link>
              <Link href="/cadastro"><Button variant="outline" size="lg" className="bg-black/40 backdrop-blur-md">Anunciar</Button></Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="lg:justify-self-end w-full max-w-md">
            <Card className="p-6 md:p-8 bg-black/40 backdrop-blur-2xl border-white/10 shadow-2xl">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Search className="text-primary" /> Busca Rápida
              </h3>
              <form onSubmit={handleSearch} className="space-y-4">
                <Select value={searchParams.brand_id} onChange={e => setSearchParams(prev => ({ ...prev, brand_id: e.target.value }))} className="bg-black/50 border-white/10 h-14">
                  <option value="">Todas as Marcas</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Select>
                <div className="grid grid-cols-2 gap-4">
                  <Input type="number" placeholder="Ano min." className="bg-black/50 border-white/10 h-14" value={searchParams.year_min} onChange={e => setSearchParams(prev => ({ ...prev, year_min: e.target.value }))} />
                  <Input type="number" placeholder="Preço max." className="bg-black/50 border-white/10 h-14" value={searchParams.price_max} onChange={e => setSearchParams(prev => ({ ...prev, price_max: e.target.value }))} />
                </div>
                <Button type="submit" size="lg" className="w-full h-14 mt-2">Buscar Veículos</Button>
              </form>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Rotating Featured Section */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Veículos em Destaque</h2>
              <p className="text-muted-foreground text-lg">
                {allVehicles.length > 0
                  ? `${allVehicles.length} veículo${allVehicles.length !== 1 ? "s" : ""} no estoque`
                  : "Atualizando..."}
              </p>
            </div>
            <Link href="/estoque" className="hidden md:flex items-center text-primary font-medium hover:underline">
              Ver todos <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => <div key={i} className="aspect-[3/4] bg-white/5 animate-pulse rounded-2xl" />)}
            </div>
          ) : allVehicles.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p>Nenhum veículo disponível no momento.</p>
              <Link href="/cadastro"><Button variant="outline" className="mt-6">Anunciar meu veículo</Button></Link>
            </div>
          ) : (
            <>
              <div className="relative overflow-hidden">
                <AnimatePresence custom={direction} mode="wait">
                  <motion.div
                    key={page}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
                  >
                    {currentVehicles.map(v => (
                      <VehicleCard key={v.id} vehicle={v} />
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-10">
                  <button
                    onClick={() => goToPage(page - 1, -1)}
                    className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-white/30 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => goToPage(i, i > page ? 1 : -1)}
                        className={`rounded-full transition-all duration-300 ${
                          i === page
                            ? "w-6 h-2.5 bg-primary"
                            : "w-2.5 h-2.5 bg-white/20 hover:bg-white/40"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => goToPage(page + 1, 1)}
                    className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-white/30 transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}

          <div className="mt-8 text-center md:hidden">
            <Link href="/estoque"><Button variant="outline" className="w-full">Ver todos os veículos</Button></Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 border-y border-primary/10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">A Experiência Rede Veículos</h2>
            <p className="text-muted-foreground text-lg">Comprar ou vender, o processo é feito para ser seguro, rápido e transparente.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, title: "Segurança Garantida", desc: "Todos os anunciantes são verificados e os veículos passam por curadoria." },
              { icon: Gem, title: "Alto Padrão", desc: "Foco exclusivo em veículos premium, esportivos e de luxo em perfeito estado." },
              { icon: Zap, title: "Conexão Direta", desc: "Fale diretamente com o vendedor via WhatsApp sem intermediários ou taxas ocultas." },
            ].map((feature, i) => (
              <Card key={i} className="p-8 bg-card/50 text-center hover:-translate-y-2 transition-transform duration-300">
                <div className="w-16 h-16 mx-auto bg-primary/20 rounded-2xl flex items-center justify-center mb-6 text-primary">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-4">
        <Card className="max-w-5xl mx-auto p-10 md:p-20 text-center bg-gradient-to-br from-card via-card to-primary/10 border-primary/20 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/30 blur-[100px]" />
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">É lojista ou proprietário?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Anuncie seu veículo na plataforma que atrai o público certo. Sem burocracia, com o melhor retorno.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="px-12 h-16 text-lg rounded-full">Criar Conta de Anunciante</Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
