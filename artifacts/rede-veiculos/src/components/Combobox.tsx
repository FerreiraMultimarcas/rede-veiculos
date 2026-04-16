import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, Plus, Search } from "lucide-react";

function toTitleCase(str: string): string {
  return str
    .split(/\s+/)
    .map(w => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

export interface ComboboxOption {
  id: string;
  name: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  selectedId: string;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSelect: (option: ComboboxOption) => void;
  onAddNew?: (name: string) => Promise<ComboboxOption>;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}

export function Combobox({
  options,
  selectedId,
  inputValue,
  onInputChange,
  onSelect,
  onAddNew,
  placeholder = "Digite ou selecione...",
  disabled = false,
  required = false,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = inputValue.trim().toLowerCase();
  const filtered = options.filter(o => o.name.toLowerCase().includes(search));
  const exactMatch = options.find(o => o.name.toLowerCase() === search);
  const showAddOption = onAddNew && search.length >= 1 && !exactMatch;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = toTitleCase(raw);
    onInputChange(formatted);
    setOpen(true);
  };

  const handleSelect = (option: ComboboxOption) => {
    onInputChange(option.name);
    onSelect(option);
    setOpen(false);
  };

  const handleAddNew = async () => {
    if (!onAddNew || !inputValue.trim()) return;
    setAdding(true);
    try {
      const created = await onAddNew(inputValue.trim());
      onInputChange(created.name);
      onSelect(created);
      setOpen(false);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          required={required}
          disabled={disabled}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setOpen(true)}
          placeholder={disabled ? "Selecione a marca primeiro" : placeholder}
          className={`w-full rounded-xl border px-4 py-3 pr-10 text-sm bg-white/5 text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50 ${
            disabled
              ? "border-white/5 opacity-50 cursor-not-allowed"
              : "border-white/10 hover:border-white/20 cursor-text"
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => { if (!disabled) { setOpen(v => !v); inputRef.current?.focus(); } }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && !disabled && (
        <div className="absolute z-50 top-full mt-1 w-full bg-card border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-52 overflow-y-auto">
          {filtered.length === 0 && !showAddOption && (
            <div className="p-3 text-sm text-muted-foreground text-center">Nenhum resultado</div>
          )}

          {filtered.map(opt => (
            <button
              key={opt.id}
              type="button"
              onMouseDown={e => { e.preventDefault(); handleSelect(opt); }}
              className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 hover:bg-white/10 transition-colors ${
                selectedId === opt.id ? "text-primary bg-primary/10" : "text-foreground"
              }`}
            >
              {selectedId === opt.id && <Check className="w-3.5 h-3.5 shrink-0" />}
              <span>{opt.name}</span>
            </button>
          ))}

          {showAddOption && (
            <button
              type="button"
              disabled={adding}
              onMouseDown={e => { e.preventDefault(); handleAddNew(); }}
              className="w-full text-left px-4 py-3 text-sm flex items-center gap-2 text-primary hover:bg-primary/10 border-t border-white/10 transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" />
              {adding ? "Adicionando..." : `Adicionar "${inputValue.trim()}"`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
