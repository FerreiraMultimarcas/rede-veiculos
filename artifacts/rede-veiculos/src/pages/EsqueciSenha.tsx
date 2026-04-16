import React from "react";
import { Link } from "wouter";
import { MessageCircle, Mail, ArrowLeft, KeyRound } from "lucide-react";
import { Card, Button } from "@/components/ui";

const WHATSAPP_NUMBER = "5511988502098";
const CONTACT_EMAIL = "FERREIRAMULTIMARCASADM@GMAIL.COM";

export default function EsqueciSenha() {
  const whatsappMsg = encodeURIComponent("Olá, vim através do site Rede Veículos e preciso de ajuda para recuperar minha senha.");
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`;

  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Recuperação de senha – Rede Veículos")}&body=${encodeURIComponent("Olá,\n\nGostaria de redefinir minha senha na plataforma Rede Veículos.\n\nE-mail da conta: \n\nAguardo o contato. Obrigado!")}`;

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-8 md:p-10 border-white/10 bg-card/60 backdrop-blur-xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-8 h-8 text-primary" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight">
            Rede <span className="text-primary">Veículos</span>
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-3">Recuperar Senha</h1>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            Para redefinir sua senha, entre em contato diretamente com nossa equipe. Escolha a opção mais conveniente abaixo.
          </p>
        </div>

        <div className="space-y-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <MessageCircle className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="font-semibold text-emerald-300 text-sm">Via WhatsApp</p>
              <p className="text-xs text-muted-foreground mt-0.5">Resposta imediata • (11) 98850-2098</p>
            </div>
            <span className="ml-auto text-xs text-emerald-400 font-medium">Abrir →</span>
          </a>

          <a
            href={mailtoUrl}
            className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-primary text-sm">Via E-mail</p>
              <p className="text-xs text-muted-foreground mt-0.5">Respondemos em até 24h</p>
            </div>
            <span className="ml-auto text-xs text-primary font-medium">Abrir →</span>
          </a>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs text-muted-foreground text-center leading-relaxed">
            💡 <strong>Dica:</strong> Se você já tem acesso, pode alterar sua senha diretamente no menu <strong>Perfil</strong> dentro do painel, sem precisar contatar o suporte.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Voltar para o login
          </Link>
        </div>
      </Card>
    </div>
  );
}
