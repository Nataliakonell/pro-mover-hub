import React, { useState, type FormEvent } from "react";
import { ClipboardList } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NovoAtendimentoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participantName?: string;
  defaultEventName?: string;
  onSave: (att: {
    eventName: string;
    type: string;
    responsible: string;
    status: "Normal" | "Atenção" | "Alterado" | "Concluído";
    summary: string;
  }) => Promise<void> | void;
}

export const NovoAtendimentoModal = React.memo(function NovoAtendimentoModal({
  open,
  onOpenChange,
  participantName,
  defaultEventName,
  onSave,
}: NovoAtendimentoModalProps) {
  const [form, setForm] = useState({
    eventName: defaultEventName || "Ação de Saúde Comunitária",
    type: "Triagem de Sinais Vitais",
    responsible: "Equipe Conecta Saúde",
    status: "Normal" as "Normal" | "Atenção" | "Alterado" | "Concluído",
    summary: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.eventName.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onSave(form);
      setForm({
        eventName: defaultEventName || "Ação de Saúde Comunitária",
        type: "Triagem de Sinais Vitais",
        responsible: "Equipe Conecta Saúde",
        status: "Normal",
        summary: "",
      });
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[92vh] overflow-y-auto p-5 sm:p-7">
        <DialogHeader className="flex flex-row items-center gap-3.5 pb-4 border-b border-border text-left">
          <div className="size-11 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 border border-blue-500/20">
            <ClipboardList className="size-5" />
          </div>
          <div>
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground">
              Registrar Atendimento / Participação
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Adicione um novo registro à linha do tempo de <strong>{participantName}</strong>.
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          <div className="space-y-2">
            <Label htmlFor="att-event-modal" className="text-sm font-semibold text-foreground">
              Ação / Local do Evento
            </Label>
            <Input
              id="att-event-modal"
              value={form.eventName}
              onChange={(e) => setForm((prev) => ({ ...prev, eventName: e.target.value }))}
              required
              className="text-base sm:text-sm h-11 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="att-type-modal" className="text-sm font-semibold text-foreground">
                Tipo de Atendimento
              </Label>
              <select
                id="att-type-modal"
                value={form.type}
                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-medium"
              >
                <option value="Triagem de Sinais Vitais">Triagem de Sinais Vitais</option>
                <option value="Avaliação Funcional">Avaliação Funcional</option>
                <option value="Acompanhamento Fisioterapêutico">Acompanhamento Fisioterapêutico</option>
                <option value="Orientações Posturais">Orientações Posturais</option>
                <option value="Atendimento Preventivo Geral">Atendimento Preventivo Geral</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="att-resp-modal" className="text-sm font-semibold text-foreground">
                Profissional Responsável
              </Label>
              <Input
                id="att-resp-modal"
                value={form.responsible}
                onChange={(e) => setForm((prev) => ({ ...prev, responsible: e.target.value }))}
                required
                className="text-base sm:text-sm h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="att-status-modal" className="text-sm font-semibold text-foreground">
              Status Clínico
            </Label>
            <select
              id="att-status-modal"
              value={form.status}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  status: e.target.value as "Normal" | "Atenção" | "Alterado" | "Concluído",
                }))
              }
              className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-medium"
            >
              <option value="Normal">Normal</option>
              <option value="Atenção">Atenção</option>
              <option value="Alterado">Alterado</option>
              <option value="Concluído">Concluído</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="att-summary-modal" className="text-sm font-semibold text-foreground">
              Resumo / Observações Clínicas
            </Label>
            <Input
              id="att-summary-modal"
              placeholder="Ex: PA 120/80 mmHg, sem queixas relatadas..."
              value={form.summary}
              onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
              className="text-base sm:text-sm h-11 rounded-xl"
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
              {isSubmitting ? "Salvando..." : "Salvar no Histórico"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
