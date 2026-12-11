"use client";

import { Field, inputClass, NativeSelect } from "@/components/form-controls";
import { CIUDADES, DEPARTAMENTOS } from "@/lib/uruguay";
import { cn } from "@/lib/utils";
import { useUploadThing } from "@/utils/uploadthing";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Category } from "@prisma/client";
import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import * as z from "zod";
import { createService } from "./actions";

const MAX_IMAGES = 10;
const TITLE_MAX = 100;

const formSchema = z.object({
  categoria: z.string().min(1, "Elegí una categoría"),
  titulo: z
    .string()
    .min(10, "Usá al menos 10 caracteres")
    .max(TITLE_MAX, `Máximo ${TITLE_MAX} caracteres`),
  descripcion: z.string().optional(),
  precio: z.string().optional(),
  moneda: z.enum(["UYU", "USD"]),
  departamento: z.string().optional(),
  ciudad: z.string().optional(),
  proveedor: z
    .string()
    .min(3, "Usá al menos 3 caracteres")
    .max(50, "Máximo 50 caracteres"),
  telefonoPrincipal: z.string().optional(),
  telefonoSecundario: z.string().optional(),
  whatsapp: z.boolean(),
  email: z.string().email("Revisá el email"),
  contactoPor: z.enum(["email", "llamada-whatsapp", "todos"]),
});

type FormValues = z.infer<typeof formSchema>;

interface UploadedImage {
  preview: string;
  url: string | null;
}

export default function PublicarClientSide({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const { startUpload } = useUploadThing("serviceImage");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      categoria: "",
      moneda: "UYU",
      whatsapp: true,
      contactoPor: "todos",
    },
  });
  const { register, handleSubmit, setValue, control, formState } = form;
  const errors = formState.errors;
  const [departamento, telefono, titulo] = useWatch({
    control,
    name: ["departamento", "telefonoPrincipal", "titulo"],
  });
  const ciudades = departamento ? CIUDADES[departamento] ?? [] : [];
  const hasPhone = Boolean(telefono?.trim());
  const isUploading = images.some((image) => image.url === null);

  const addImages = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(
      0,
      MAX_IMAGES - images.length
    );
    event.target.value = "";
    if (files.length === 0) return;
    setUploadError(null);

    const pending = files.map((file) => ({
      preview: URL.createObjectURL(file),
      url: null,
    }));
    setImages((current) => [...current, ...pending]);

    try {
      const uploaded = (await startUpload(files)) ?? [];
      setImages((current) =>
        current.map((image) => {
          const index = pending.findIndex((p) => p.preview === image.preview);
          return index === -1 ? image : { ...image, url: uploaded[index]?.url ?? null };
        })
      );
    } catch {
      setUploadError("No pudimos subir las fotos. Probá de nuevo.");
      const failed = new Set(pending.map((p) => p.preview));
      setImages((current) => current.filter((image) => !failed.has(image.preview)));
    }
  };

  const removeImage = (preview: string) => {
    URL.revokeObjectURL(preview);
    setImages((current) => current.filter((image) => image.preview !== preview));
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    const urls = images.flatMap((image) => (image.url ? [image.url] : []));
    const result = await createService(
      {
        ...values,
        precio: values.precio ? Number(values.precio) : undefined,
        contactoPor: hasPhone ? values.contactoPor : "email",
      },
      urls
    );
    if (result.success && result.data) {
      router.push(`/servicio/${result.data.id}`);
    } else {
      setSubmitError("No pudimos publicar el anuncio. Revisá los datos y probá de nuevo.");
    }
  };

  return (
    <main className="container-page py-10 sm:py-14">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Gratis · Sin registro
        </p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Publicá tu servicio</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          En dos minutos tu anuncio queda online y te escriben directo.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Step number={1} title="¿Qué ofrecés?">
            <Field label="Categoría" error={errors.categoria?.message}>
              <NativeSelect {...register("categoria")}>
                <option value="" disabled>
                  Elegí una categoría
                </option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field
              label="Título del anuncio"
              error={errors.titulo?.message}
              hint={`${titulo?.length ?? 0}/${TITLE_MAX} · Ej: Fletes y mudanzas en Montevideo e interior`}
            >
              <input
                {...register("titulo")}
                maxLength={TITLE_MAX}
                placeholder="Qué hacés y dónde"
                className={inputClass}
              />
            </Field>
            <Field
              label="Descripción"
              hint="Contá qué incluye, horarios, zonas que cubrís y tu experiencia."
            >
              <textarea
                {...register("descripcion")}
                rows={6}
                placeholder="Ej: Hago fletes con camión de 6 metros, carga y descarga incluida…"
                className={cn(inputClass, "h-auto py-3 leading-relaxed")}
              />
            </Field>
          </Step>

          <Step number={2} title="Fotos" description="La primera es la portada. Hasta 10.">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {images.map((image, index) => (
                <div
                  key={image.preview}
                  className="relative aspect-square overflow-hidden rounded-xl border"
                >
                  <Image src={image.preview} alt="" fill className="object-cover" />
                  {index === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      Portada
                    </span>
                  )}
                  {image.url === null ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                      <Loader2 className="h-5 w-5 animate-spin" aria-label="Subiendo" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => removeImage(image.preview)}
                      aria-label={`Quitar foto ${index + 1}`}
                      className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/80 backdrop-blur transition hover:bg-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-muted-foreground transition hover:border-primary/60 hover:text-primary">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  <span className="text-xs font-medium">Agregar</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={addImages}
                  />
                </label>
              )}
            </div>
            {uploadError && <p className="text-sm text-destructive">{uploadError}</p>}
          </Step>

          <Step number={3} title="Precio y zona">
            <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
              <Field label="Precio" hint="Dejalo vacío si es a consultar.">
                <input
                  {...register("precio")}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="Ej: 1500"
                  className={inputClass}
                />
              </Field>
              <Field label="Moneda">
                <NativeSelect {...register("moneda")}>
                  <option value="UYU">Pesos ($)</option>
                  <option value="USD">Dólares (US$)</option>
                </NativeSelect>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Departamento">
                <NativeSelect
                  {...register("departamento", {
                    onChange: () => setValue("ciudad", ""),
                  })}
                >
                  <option value="">Elegí</option>
                  {DEPARTAMENTOS.map((dep) => (
                    <option key={dep} value={dep}>
                      {dep}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Ciudad o barrio">
                <NativeSelect {...register("ciudad")} disabled={ciudades.length === 0}>
                  <option value="">Elegí</option>
                  {ciudades.map((ciudad) => (
                    <option key={ciudad} value={ciudad}>
                      {ciudad}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
          </Step>

          <Step number={4} title="¿Cómo te contactan?">
            <Field label="Tu nombre o el de tu empresa" error={errors.proveedor?.message}>
              <input
                {...register("proveedor")}
                autoComplete="name"
                placeholder="Ej: Fletes Martínez"
                className={inputClass}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Celular" hint="Ej: 099 123 456">
                <input
                  {...register("telefonoPrincipal")}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  className={inputClass}
                />
              </Field>
              <Field label="Email" error={errors.email?.message} hint="No se muestra si elegís solo teléfono.">
                <input
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="tu@email.com"
                  className={inputClass}
                />
              </Field>
            </div>

            {hasPhone && (
              <>
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4">
                  <span>
                    <span className="block font-medium">Recibir mensajes por WhatsApp</span>
                    <span className="text-sm text-muted-foreground">
                      Los anuncios con WhatsApp reciben muchos más contactos.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    {...register("whatsapp")}
                    className="h-5 w-5 shrink-0 accent-[hsl(var(--primary))]"
                  />
                </label>
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium">¿Qué datos mostramos?</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      ["todos", "Teléfono y email"],
                      ["llamada-whatsapp", "Solo teléfono"],
                      ["email", "Solo email"],
                    ].map(([value, label]) => (
                      <label
                        key={value}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                      >
                        <input
                          type="radio"
                          value={value}
                          {...register("contactoPor")}
                          className="accent-[hsl(var(--primary))]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
          </Step>

          {submitError && (
            <p role="alert" className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isUploading || formState.isSubmitting}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
          >
            {formState.isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
            {isUploading
              ? "Esperá a que suban las fotos…"
              : formState.isSubmitting
                ? "Publicando…"
                : "Publicar anuncio"}
          </button>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4 rounded-3xl border bg-card p-6">
            <h2 className="text-lg font-bold">Para que te escriban más</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">Título claro:</strong> qué
                hacés y en qué zona.
              </li>
              <li>
                <strong className="text-foreground">Fotos reales</strong> de tus
                trabajos, no solo el logo.
              </li>
              <li>
                <strong className="text-foreground">Poné un precio</strong> o un
                &quot;desde&quot;: genera más confianza.
              </li>
              <li>
                <strong className="text-foreground">Activá WhatsApp:</strong> es
                como la mayoría prefiere contactar.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}

function Step({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border bg-card p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
          {number}
        </span>
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
