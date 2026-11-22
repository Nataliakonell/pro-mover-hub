import React, { useState, useMemo, useRef, useEffect, type FormEvent } from "react";
import { Stethoscope, Plus, Search, CheckCircle2, Scale, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { classifyIMC, type AppSettings } from "@/lib/settings";
import { Participant } from "@/lib/participants";

interface NovaTriagemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignName: string;
  campaignId: string;
  participants: Participant[];
  settings: AppSettings;
  onOpenNovoParticipante: () => void;
  onSaveTriage: (triageData: {
    participantId?: string;
    participantName: string;
    pa: string;
    spo2: string;
    heartRate: string;
    weight: string;
    height: string;
    observation: string;
    calculatedIMC?: {
      value: number;
      category: string;
      status: "Normal" | "Atenção" | "Alterado";
      badgeClass: string;
    };
  }) => Promise<void> | void;
}

export const NovaTriagemModal = React.memo(function NovaTriagemModal({
  open,
  onOpenChange,
  campaignName,
  campaignId,
  participants,
  settings,
  onOpenNovoParticipante,
  onSaveTriage,
}: NovaTriagemModalProps) {
  const [form, setForm] = useState({
    participantId: "",
    participantName: "",
    pa: "",
    spo2: "",
    heartRate: "",
    weight: "",
    height: "",
    observation: "",
  });

  const [searchFilter, setSearchFilter] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cálculo de IMC interno e isolado
  const calculatedIMC = useMemo(() => {
    const weightNum = parseFloat(form.weight.replace(",", "."));
    const heightRaw = parseFloat(form.height.replace(",", "."));

    if (!weightNum || !heightRaw || isNaN(weightNum) || isNaN(heightRaw)) {
      return undefined;
    }

    const heightMeters = heightRaw > 3 ? heightRaw / 100 : heightRaw;
    if (heightMeters <= 0.4 || heightMeters >= 2.5) {
      return undefined;
    }

    const imc = parseFloat((weightNum / (heightMeters * heightMeters)).toFixed(1));
    if (isNaN(imc) || imc <= 5 || imc >= 120) {
      return undefined;
    }

    const classification = classifyIMC(imc, settings);
    return {
      value: imc,
      category: classification.category,
      status: classification.status,
      badgeClass: classification.badgeClass,
    };
  }, [form.weight, form.height, settings]);

  // Lista de participantes filtrada para o autocomplete
  const filteredParticipants = useMemo(() => {
    const term = searchFilter.trim().toLowerCase();
    if (!term) return participants;
    const cleanDigits = term.replace(/\D/g, "");
    return participants.filter((p) => {
      const matchName = p.name.toLowerCase().includes(term);
      const matchCpf = cleanDigits && p.cpf.replace(/\D/g, "").includes(cleanDigits);
      return matchName || matchCpf;
    });
  }, [participants, searchFilter]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.participantName.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await onSaveTriage({
        ...form,
        calculatedIMC,
      });

      // Limpa formulário após salvar
      setForm({
        participantId: "",
        participantName: "",
        pa: "",
        spo2: "",
        heartRate: "",
        weight: "",
        height: "",
        observation: "",
      });
      setSearchFilter("");
      setDropdownOpen(false);
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setDropdownOpen(false);
      }}
    >
      <DialogContent className="w-[95vw] sm:max-w-4xl md:max-w-5xl max-h-[92vh] overflow-y-auto p-5 sm:p-7">
        <DialogHeader className="flex flex-row items-center gap-3.5 pb-4 border-b border-border text-left">
          <div className="size-11 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 border border-blue-500/20">
            <Stethoscope className="size-6" />
          </div>
          <div>
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground">
              Nova Triagem de Sinais Vitais
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Campanha ativa: <strong>{campaignName}</strong>
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          {/* Seleção do Participante com Campo de Busca Digitável e Dropdown */}
          <div className="space-y-2" ref={wrapperRef}>
            <div className="flex items-center justify-between">
              <Label htmlFor="t-part-search-modal" className="text-sm font-semibold text-foreground">
                Participante
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onOpenNovoParticipante();
                }}
                className="h-8 px-3 text-xs font-semibold text-primary gap-1.5 hover:bg-primary/10 rounded-lg"
              >
                <Plus className="size-3.5" />
                Novo Cadastro
              </Button>
            </div>

            {participants.length > 0 ? (
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    id="t-part-search-modal"
                    type="text"
                    placeholder="Digite o nome ou CPF para buscar o paciente..."
                    value={
                      dropdownOpen
                        ? searchFilter
                        : form.participantName
                          ? `${form.participantName}${
                              participants.find((p) => p.id === form.participantId)?.cpf
                                ? ` — CPF: ${participants.find((p) => p.id === form.participantId)?.cpf}`
                                : ""
                            }`
                          : searchFilter
                    }
                    onFocus={() => {
                      setDropdownOpen(true);
                      if (form.participantName && !searchFilter) {
                        setSearchFilter(form.participantName);
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchFilter(val);
                      setDropdownOpen(true);
                      if (!val.trim()) {
                        setForm((prev) => ({
                          ...prev,
                          participantId: "",
                          participantName: "",
                        }));
                      }
                    }}
                    className="pl-10 pr-16 h-11 rounded-xl text-sm font-medium bg-background border-input focus:ring-2 focus:ring-ring"
                    required={!form.participantId && !form.participantName}
                  />

                  {form.participantId && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          participantId: "",
                          participantName: "",
                        }));
                        setSearchFilter("");
                        setDropdownOpen(true);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded bg-muted/60"
                      title="Trocar paciente"
                    >
                      Limpar
                    </button>
                  )}
                </div>

                {/* Dropdown de sugestões */}
                {dropdownOpen && (
                  <div className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-lg">
                    {filteredParticipants.length === 0 ? (
                      <div className="p-3 text-center text-xs text-muted-foreground">
                        Nenhum paciente encontrado para &ldquo;{searchFilter}&rdquo;.
                      </div>
                    ) : (
                      filteredParticipants.map((p) => {
                        const isSelected = form.participantId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({
                                ...prev,
                                participantId: p.id,
                                participantName: p.name,
                              }));
                              setSearchFilter("");
                              setDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                              isSelected ? "bg-primary/10 text-primary font-semibold" : ""
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-semibold text-foreground">{p.name}</span>
                              <span className="text-xs text-muted-foreground">
                                CPF: {p.cpf || "S/ CPF"} • {p.age} anos • Tel: {p.phone || "Não informado"}
                              </span>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="size-4 text-primary shrink-0" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-5 text-center space-y-2 bg-muted/20">
                <p className="text-sm text-muted-foreground">Nenhum participante cadastrado ainda.</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onOpenNovoParticipante}
                  className="text-sm gap-1.5 h-10 px-4 rounded-xl"
                >
                  Cadastrar participante agora
                </Button>
              </div>
            )}
          </div>

          {/* Sinais Vitais Convencionais em Grid de 3 Colunas */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Sinais Vitais
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-3.5">
                <Label htmlFor="t-pa-modal" className="text-xs sm:text-sm font-semibold">
                  Pressão arterial (mmHg)
                </Label>
                <Input
                  id="t-pa-modal"
                  placeholder="Ex: 120/80"
                  value={form.pa}
                  onChange={(e) => setForm((prev) => ({ ...prev, pa: e.target.value }))}
                  required
                  className="text-sm h-11 rounded-xl"
                />
                <p className="text-[11px] text-muted-foreground font-mono">
                  Ref: {settings.systolicMin}–{settings.systolicMax} x {settings.diastolicMin}–{settings.diastolicMax}
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-3.5">
                <Label htmlFor="t-spo2-modal" className="text-xs sm:text-sm font-semibold">
                  SpO₂ (%)
                </Label>
                <Input
                  id="t-spo2-modal"
                  type="number"
                  placeholder="Ex: 97"
                  value={form.spo2}
                  onChange={(e) => setForm((prev) => ({ ...prev, spo2: e.target.value }))}
                  required
                  className="text-sm h-11 rounded-xl"
                />
                <p className="text-[11px] text-muted-foreground font-mono">
                  Ref: {settings.oxygenMin}%–{settings.oxygenMax ?? 100}%
                </p>
              </div>

              <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-3.5">
                <Label htmlFor="t-fc-modal" className="text-xs sm:text-sm font-semibold">
                  Freq. Cardíaca (bpm)
                </Label>
                <Input
                  id="t-fc-modal"
                  type="number"
                  placeholder="Ex: 72"
                  value={form.heartRate}
                  onChange={(e) => setForm((prev) => ({ ...prev, heartRate: e.target.value }))}
                  required
                  className="text-sm h-11 rounded-xl"
                />
                <p className="text-[11px] text-muted-foreground font-mono">
                  Ref: {settings.heartRateMin}–{settings.heartRateMax} bpm
                </p>
              </div>
            </div>
          </div>

          {/* Antropometria & IMC */}
          <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <Scale className="size-4.5" />
              <span>Antropometria & Cálculo de IMC</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div className="space-y-1.5">
                <Label htmlFor="t-weight-modal" className="text-xs font-semibold text-foreground">
                  Peso (kg)
                </Label>
                <Input
                  id="t-weight-modal"
                  type="number"
                  step="0.1"
                  placeholder="Ex: 72.5"
                  value={form.weight}
                  onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
                  className="text-sm h-10 bg-card rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="t-height-modal" className="text-xs font-semibold text-foreground">
                  Altura (cm ou m)
                </Label>
                <Input
                  id="t-height-modal"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 172 ou 1.72"
                  value={form.height}
                  onChange={(e) => setForm((prev) => ({ ...prev, height: e.target.value }))}
                  className="text-sm h-10 bg-card rounded-xl"
                />
              </div>

              {/* Card reativo do cálculo do IMC */}
              <div className="sm:pt-5">
                {calculatedIMC ? (
                  <div className="flex items-center justify-between rounded-xl bg-card border border-border p-3 text-sm shadow-xs animate-in fade-in duration-200">
                    <div>
                      <span className="text-[11px] text-muted-foreground block">IMC Calculado:</span>
                      <span className="text-base sm:text-lg font-bold font-display text-foreground">
                        {calculatedIMC.value} <span className="text-xs font-normal text-muted-foreground">kg/m²</span>
                      </span>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${calculatedIMC.badgeClass}`}>
                      {calculatedIMC.category}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Preencha peso e altura para classificar o IMC automaticamente.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Observação Clínica */}
          <div className="space-y-2">
            <Label htmlFor="t-obs-modal" className="text-sm font-semibold flex items-center gap-1.5">
              <FileText className="size-4 text-muted-foreground" />
              Observação Clínica e Conduta (Opcional)
            </Label>
            <Textarea
              id="t-obs-modal"
              rows={3}
              placeholder="Ex: Participante em jejum, refere queixa de dor na coluna ou tonturas frequentes..."
              value={form.observation}
              onChange={(e) => setForm((prev) => ({ ...prev, observation: e.target.value }))}
              className="text-sm resize-none rounded-xl"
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
              {isSubmitting ? "Registrando..." : "Concluir Triagem"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
