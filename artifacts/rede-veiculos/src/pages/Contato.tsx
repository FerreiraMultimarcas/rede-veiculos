import React, { useState } from "react";
import { MessageCircle, Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { Button, Input, Label, Card } from "@/components/ui";
import { useToast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "5511988502098";
const WHATSAPP_MESSAGE = "Olá, vim através do site Rede Veículos e gostaria de falar com o Ferreira.";
const CONTACT_EMAIL = "FERREIRAMULTIMARCASADM@GMAIL.COM";

export default function Contato() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent("Contato recebido pelo site Rede Veículos");
    const body = encodeURIComponent(
      `Nome: ${form.name}\nE-mail: ${form.email}\nTelefone: ${form.phone}\n\nMensagem:\n${form.message}`
    );
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    window.location.href = mailtoUrl;
    setSent(true);
    toast({ title: "Abrindo seu e-mail...", description: "Clique em Enviar no seu cliente de e-mail." });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-14">
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
          Entre em <span className="text-primary">Contato</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Estamos prontos para te atender. Escolha o canal mais conveniente.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <Card className="p-6 border-emerald-500/20 hover:border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all duration-300 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <MessageCircle className="w-7 h-7 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-emerald-300">Falar no WhatsApp</h3>
                  <p className="text-sm text-muted-foreground mt-1">Clique para iniciar uma conversa com mensagem automática</p>
                  <p className="text-sm text-emerald-400 font-medium mt-2">(11) 98850-2098</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-emerald-500/20">
                <p className="text-xs text-muted-foreground italic">
                  Mensagem automática: "{WHATSAPP_MESSAGE}"
                </p>
              </div>
              <div className="mt-4">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 text-white text-sm font-semibold group-hover:bg-emerald-400 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Iniciar Conversa no WhatsApp
                </span>
              </div>
            </Card>
          </a>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold">E-mail</h3>
                <p className="text-sm text-muted-foreground">Respondemos em até 24 horas</p>
              </div>
            </div>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline text-sm font-medium break-all">
              {CONTACT_EMAIL}
            </a>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-bold">Telefone / WhatsApp</h3>
            </div>
            <p className="text-sm text-muted-foreground">(11) 98850-2098</p>
          </Card>
        </div>

        <div>
          <Card className="p-6 md:p-8">
            <h2 className="text-xl font-bold mb-2">Envie uma mensagem</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Preencha o formulário e abriremos seu e-mail com tudo preenchido.
            </p>

            {sent ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">E-mail preparado!</h3>
                <p className="text-muted-foreground text-sm mb-6">
                  Seu cliente de e-mail foi aberto com a mensagem pronta. Clique em "Enviar" para concluir.
                </p>
                <Button variant="outline" onClick={() => setSent(false)}>Enviar outra mensagem</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Nome completo *</Label>
                  <Input required placeholder="Seu nome" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>E-mail *</Label>
                    <Input type="email" required placeholder="seu@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone</Label>
                    <Input placeholder="(11) 98765-4321" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Mensagem *</Label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Como podemos te ajudar?"
                    className="w-full rounded-xl bg-white/5 border border-white/10 text-foreground placeholder:text-muted-foreground px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full h-12">
                  <Send className="w-4 h-4 mr-2" /> Enviar Mensagem
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Ao clicar, seu cliente de e-mail abrirá com a mensagem pronta para envio.
                </p>
              </form>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
