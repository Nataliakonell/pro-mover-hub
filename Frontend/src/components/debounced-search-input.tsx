import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  delay?: number;
}

export const DebouncedSearchInput = React.memo(function DebouncedSearchInput({
  value,
  onChange,
  placeholder = "Buscar...",
  className = "",
  delay = 250,
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);

  // Sincroniza se o valor externo mudar (ex: reset de filtros)
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, delay);

    return () => clearTimeout(handler);
  }, [localValue, delay, onChange, value]);

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="absolute left-3.5 size-4 text-muted-foreground pointer-events-none" />
      <Input
        type="search"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className="pl-9 text-base sm:text-sm h-11 rounded-xl w-full"
      />
    </div>
  );
});
