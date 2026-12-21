'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import type { Media } from '@/lib/types';

export const inputClass =
  'w-full border border-fg/10 bg-ink/50 p-3 text-sm text-fg outline-none transition-colors focus:border-primary-container md:p-4';
export const labelClass = 'text-[10px] font-black tracking-widest text-subtle uppercase md:text-xs';

interface FieldProps {
  label: string;
  name: string;
  defaultValue?: string | number;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  multiline?: boolean;
  dir?: 'rtl' | 'ltr';
  type?: string;
  placeholder?: string;
  hint?: string;
}

export function Field({ label, name, multiline, hint, onChange, ...rest }: FieldProps) {
  const id = `f-${name}`;
  const common = {
    id,
    name,
    className: `${inputClass} ${multiline ? 'resize-y' : ''}`,
    onChange: onChange ? (e: { target: { value: string } }) => onChange(e.target.value) : undefined,
    ...rest,
  };
  return (
    <div className="flex flex-col gap-1.5 md:gap-2">
      <label htmlFor={id} className={labelClass}>{label}</label>
      {multiline ? <textarea rows={4} {...common} /> : <input {...common} />}
      {hint && <p className="text-[10px] text-faint">{hint}</p>}
    </div>
  );
}

interface ImagePickerProps {
  name: string;
  current: Media | null;
  emptyLabel: string;
  changeLabel: string;
  aspect?: string;
  onFile?: (file: File) => void;
}

export function ImagePicker({ name, current, emptyLabel, changeLabel, aspect = 'aspect-square', onFile }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className={`group relative w-full ${aspect} flex items-center justify-center overflow-hidden border-2 border-dashed border-fg/10 bg-ink transition-colors hover:border-primary-container`}
    >
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img src={preview} alt="" className="h-full w-full object-cover" />
      ) : current ? (
        <Image src={current.src} alt="" fill sizes="400px" className="object-cover" />
      ) : (
        <span className="text-center opacity-40">
          <ImagePlus className="mx-auto" size={36} />
          <span className="mt-2 block text-[10px] font-bold">{emptyLabel}</span>
        </span>
      )}
      {(preview || current) && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Upload size={28} />
          <span className="text-[10px] font-bold tracking-widest uppercase">{changeLabel}</span>
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,image/tiff"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setPreview(URL.createObjectURL(file));
          onFile?.(file);
        }}
      />
    </button>
  );
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4 border border-fg/5 bg-panel p-6">
        <h2 className="flex items-center gap-4 text-xl font-black uppercase md:text-2xl">
          <span className="h-6 w-2 bg-primary-container" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const primaryButton =
  'flex items-center justify-center gap-2 bg-primary-container px-6 py-4 text-xs font-black tracking-widest text-black uppercase transition-colors hover:bg-fg hover:text-background disabled:opacity-60';
export const ghostButton =
  'flex items-center justify-center gap-2 border border-fg/10 px-6 py-4 text-xs font-black tracking-widest uppercase transition-colors hover:bg-fg hover:text-background/5';
export const iconButton =
  'flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110';
