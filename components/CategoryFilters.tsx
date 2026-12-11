"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Field, inputClass, NativeSelect } from "@/components/form-controls";
import { CIUDADES, DEPARTAMENTOS } from "@/lib/uruguay";
import { cn } from "@/lib/utils";
import { SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const FILTER_KEYS = ["departamento", "ciudad", "moneda", "precioMin", "precioMax"];

export default function CategoryFilters({ basePath }: { basePath: string }) {
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const activeCount = FILTER_KEYS.filter((key) => searchParams.get(key)).length;
  // Remount the forms when the URL changes so their defaults follow it.
  const formKey = searchParams.toString();

  return (
    <>
      <div className="hidden md:block">
        <FiltersForm key={formKey} basePath={basePath} layout="row" />
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium md:hidden">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filtros
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
              {activeCount}
            </span>
          )}
        </SheetTrigger>
        <SheetContent side="bottom" className="rounded-t-3xl border-t bg-card">
          <SheetHeader className="mb-6 text-left">
            <SheetTitle className="font-display text-xl">Filtrar anuncios</SheetTitle>
          </SheetHeader>
          <FiltersForm
            key={formKey}
            basePath={basePath}
            layout="stack"
            onApplied={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}

function FiltersForm({
  basePath,
  layout,
  onApplied,
}: {
  basePath: string;
  layout: "row" | "stack";
  onApplied?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [departamento, setDepartamento] = useState(
    searchParams.get("departamento") ?? ""
  );
  const ciudades = CIUDADES[departamento] ?? [];

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => {
      const text = value.toString().trim();
      if (text) params.set(key, text);
    });
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
    onApplied?.();
  };

  const clear = () => {
    setDepartamento("");
    router.push(basePath);
    onApplied?.();
  };

  const isRow = layout === "row";

  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid gap-3",
        isRow ? "grid-cols-[repeat(5,minmax(0,1fr))_auto] items-end" : "grid-cols-2"
      )}
    >
      <Field label="Departamento" className={cn(!isRow && "col-span-2")}>
        <NativeSelect
          name="departamento"
          value={departamento}
          onChange={(event) => setDepartamento(event.target.value)}
        >
          <option value="">Todo el país</option>
          {DEPARTAMENTOS.map((dep) => (
            <option key={dep} value={dep}>
              {dep}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field label="Ciudad o barrio" className={cn(!isRow && "col-span-2")}>
        <NativeSelect
          name="ciudad"
          defaultValue={searchParams.get("ciudad") ?? ""}
          disabled={ciudades.length === 0}
        >
          <option value="">Todas</option>
          {ciudades.map((ciudad) => (
            <option key={ciudad} value={ciudad}>
              {ciudad}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field label="Moneda" className={cn(!isRow && "col-span-2")}>
        <NativeSelect name="moneda" defaultValue={searchParams.get("moneda") ?? ""}>
          <option value="">Pesos y dólares</option>
          <option value="UYU">Pesos ($)</option>
          <option value="USD">Dólares (US$)</option>
        </NativeSelect>
      </Field>

      <Field label="Precio desde">
        <PriceInput name="precioMin" defaultValue={searchParams.get("precioMin")} />
      </Field>
      <Field label="Precio hasta">
        <PriceInput name="precioMax" defaultValue={searchParams.get("precioMax")} />
      </Field>

      <div className={cn("flex gap-2", !isRow && "col-span-2 mt-3")}>
        {!isRow && (
          <button
            type="button"
            onClick={clear}
            className="h-11 flex-1 rounded-full border text-sm font-medium"
          >
            Limpiar
          </button>
        )}
        <button
          type="submit"
          className="h-11 flex-1 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          {isRow ? "Filtrar" : "Ver resultados"}
        </button>
      </div>
    </form>
  );
}

function PriceInput({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: string | null;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      name={name}
      placeholder="Cualquiera"
      defaultValue={defaultValue ?? ""}
      className={inputClass}
    />
  );
}
