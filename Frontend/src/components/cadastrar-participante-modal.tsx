import React, { useState, type FormEvent } from "react";
import { UserPlus, Fingerprint, Phone, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCPF, formatPhone, calculateAge } from "@/lib/participants";

interface CadastrarParticipanteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: { name: string; birthDate: string; cpf: string; phone: string }) => Promise<void> | void;
  campaignName?: string;
}

export const CadastrarParticipanteModal = React.memo(function CadastrarParticipanteModal({
  open,
  onOpenChange,
  onSave,
  campaignName,
}: CadastrarParticipanteModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    birthDate: "",
    cpf: "",
    phone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calcula a idade de forma reativa apenas dentro deste componente isolado
  const calculatedAge = calculateAge(formData.birthDate);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.birthDate || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onSave({
        name: formData.name.trim(),
        birthDate: formData.birthDate,
        cpf: formData.cpf,
        phone: formData.phone,
      });
      setFormData({ name: "", birthDate: "", cpf: "", phone: "" });
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-7">
        <DialogHeader className="flex flex-row items-center gap-3.5 pb-4 border-b border-border text-left">
          <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
            <UserPlus className="size-5" />
          </div>
          <div>
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground">
              Cadastrar Novo Participante
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              {campaignName
                ? `Vincule o participante à campanha ativa: ${campaignName}`
                : "Preencha os dados de identificação e contato. A idade e a faixa etária são calculadas automaticamente."}
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          {/* Nome Completo */}
          <div className="space-y-2">
            <Label htmlFor="c-part-name" className="text-sm font-semibold text-foreground">
              Nome completo
            </Label>
            <Input
              id="c-part-name"
              placeholder="Ex: Maria José de Oliveira"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              required
              className="text-base sm:text-sm h-11 rounded-xl"
            />
          </div>

          {/* Data de Nascimento & CPF em 2 Colunas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="c-part-birth" className="text-sm font-semibold text-foreground">
                Data de nascimento
              </Label>
              <Input
                id="c-part-birth"
                type="date"
                value={formData.birthDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, birthDate: e.target.value }))}
                required
                className="text-base sm:text-sm h-11 rounded-xl"
              />

              {calculatedAge ? (
                <div className="flex items-center justify-between rounded-xl bg-primary/10 border border-primary/25 px-3 py-2 text-xs sm:text-sm">
                  <span className="flex items-center gap-1.5 text-primary font-medium">
                    <CheckCircle2 className="size-4 shrink-0" />
                    Idade: <strong className="font-bold">{calculatedAge.age} anos</strong>
                  </span>
                  <span className="rounded-full bg-primary/20 text-primary font-bold px-2.5 py-0.5 text-xs">
                    Faixa: {calculatedAge.group} anos
                  </span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Selecione a data para calcular a idade automaticamente.
                </p>
              )}
            </div>

            {/* CPF */}
            <div className="space-y-2">
              <Label htmlFor="c-part-cpf" className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Fingerprint className="size-4 text-muted-foreground" />
                CPF
              </Label>
              <Input
                id="c-part-cpf"
                placeholder="000.000.000-00"
                maxLength={14}
                value={formData.cpf}
                onChange={(e) => setFormData((prev) => ({ ...prev, cpf: formatCPF(e.target.value) }))}
                required
                className="text-base sm:text-sm h-11 rounded-xl font-mono"
              />
            </div>
          </div>

          {/* WhatsApp / Telefone */}
          <div className="space-y-2">
            <Label htmlFor="c-part-phone" className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Phone className="size-4 text-muted-foreground" />
              WhatsApp / Telefone de Contato
            </Label>
            <Input
              id="c-part-phone"
              placeholder="(67) 99999-9999"
              maxLength={15}
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: formatPhone(e.target.value) }))}
              required
              className="text-base sm:text-sm h-11 rounded-xl font-mono"
            />
          </div>

          <DialogFooter className="gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="h-11 text-sm px-6 font-semibold rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 text-sm px-7 font-semibold rounded-xl shadow-md"
            >
              {isSubmitting ? "Salvando..." : "Concluir Cadastro"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
