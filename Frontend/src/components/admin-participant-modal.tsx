import React, { useState, useEffect, type FormEvent } from "react";
import { Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCPF, formatPhone, Participant } from "@/lib/participants";
import { DashboardEvent } from "@/lib/dashboard-data";

interface AdminParticipantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingParticipant: Participant | null;
  events: DashboardEvent[];
  onSave: (data: {
    name: string;
    birthDate: string;
    cpf: string;
    phone: string;
    eventId: string;
  }) => Promise<void> | void;
}

export const AdminParticipantModal = React.memo(function AdminParticipantModal({
  open,
  onOpenChange,
  editingParticipant,
  events,
  onSave,
}: AdminParticipantModalProps) {
  const [form, setForm] = useState({
    name: "",
    birthDate: "",
    cpf: "",
    phone: "",
    eventId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingParticipant) {
      setForm({
        name: editingParticipant.name,
        birthDate: editingParticipant.birthDate,
        cpf: editingParticipant.cpf,
        phone: editingParticipant.phone,
        eventId: editingParticipant.eventId || "",
      });
    } else {
      setForm({
        name: "",
        birthDate: "",
        cpf: "",
        phone: "",
        eventId: "",
      });
    }
  }, [editingParticipant, open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.birthDate || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onSave({
        name: form.name.trim(),
        birthDate: form.birthDate,
        cpf: form.cpf,
        phone: form.phone,
        eventId: form.eventId,
      });
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>{editingParticipant ? "Editar Participante" : "Cadastrar Participante"}</DialogTitle>
              <DialogDescription>
                {editingParticipant
                  ? "Atualize os dados cadastrais do participante no PostgreSQL."
                  : "Insira os dados do participante."}
              </DialogDescription>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div>
              <Label className="block text-sm font-medium text-foreground mb-1">Nome Completo *</Label>
              <Input
                required
                placeholder="Ex: Maria Aparecida da Silva"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Data de Nascimento *</Label>
                <Input
                  required
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">CPF *</Label>
                <Input
                  required
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={(e) => setForm((prev) => ({ ...prev, cpf: formatCPF(e.target.value) }))}
                  className="h-9 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">WhatsApp / Telefone *</Label>
                <Input
                  required
                  placeholder="(00) 00000-0000"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: formatPhone(e.target.value) }))}
                  className="h-9 text-sm font-mono"
                />
              </div>
              <div>
                <Label className="block text-sm font-medium text-foreground mb-1">Campanha Vinculada</Label>
                <select
                  value={form.eventId}
                  onChange={(e) => setForm((prev) => ({ ...prev, eventId: e.target.value }))}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                >
                  <option value="">Sem campanha específica</option>
                  {events.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 px-6 py-4 border-t border-border bg-muted/40 shrink-0 justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 text-sm font-medium rounded-md"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 text-sm font-medium rounded-md shadow-sm"
            >
              {isSubmitting ? "Salvando..." : editingParticipant ? "Salvar Alterações" : "Cadastrar Participante"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
});
