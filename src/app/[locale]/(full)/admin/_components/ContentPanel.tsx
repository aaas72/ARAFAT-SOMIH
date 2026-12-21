'use client';

import { useState, useTransition } from 'react';
import { saveContent } from '@/actions/admin';
import { contentPages, contentSchema, type ContentPage, type FieldDef } from '@/lib/content-schema';
import type { Locale, Localized } from '@/lib/i18n';
import type { Media } from '@/lib/types';
import type { AdminStrings } from '../strings';
import type { Notify } from './Dashboard';
import { Field, ImagePicker, labelClass, Panel, primaryButton } from './ui';

interface Props {
  locale: Locale;
  t: AdminStrings;
  content: Record<string, Record<string, unknown>>;
  notify: Notify;
}

export default function ContentPanel({ locale, t, content, notify }: Props) {
  const [page, setPage] = useState<ContentPage>('home');
  const [pending, start] = useTransition();
  const [saves, setSaves] = useState(0);
  const values = content[page] ?? {};

  const submit = (formData: FormData) => {
    start(async () => {
      if (notify(await saveContent(page, formData), t.status.saved)) setSaves((n) => n + 1);
    });
  };

  return (
    <Panel title={t.tabs.content}>
      <div className="flex flex-wrap gap-2">
        {contentPages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPage(p)}
            className={`px-5 py-3 text-xs font-black tracking-widest uppercase transition-colors ${
              page === p ? 'bg-primary-container text-black' : 'border border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            {contentSchema[p].label[locale]}
          </button>
        ))}
      </div>

      <form key={`${page}-${saves}`} action={submit} className="border border-white/5 bg-panel p-6 shadow-2xl md:p-10">
        <p className="mb-8 text-xs text-gray-500">{t.fields.highlightHint}</p>
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
          {Object.entries(contentSchema[page].fields as Record<string, FieldDef>).map(([key, def]) => (
            <ContentField key={key} name={key} def={def} value={values[key]} locale={locale} t={t} />
          ))}
        </div>
        <div className="mt-12 flex justify-end border-t border-white/10 pt-6">
          <button disabled={pending} className={`${primaryButton} px-10`}>{pending ? t.actions.saving : t.actions.save}</button>
        </div>
      </form>
    </Panel>
  );
}

function ContentField({ name, def, value, locale, t }: { name: string; def: FieldDef; value: unknown; locale: Locale; t: AdminStrings }) {
  const label = def.label[locale];
  const hint = def.hint?.[locale];

  if (def.type === 'image') {
    const media = (value as Media | undefined)?.src ? (value as Media) : null;
    return (
      <div className="flex flex-col gap-3">
        <span className={labelClass}>{label}</span>
        <div className="max-w-sm">
          <ImagePicker name={name} current={media} emptyLabel={t.fields.selectImage} changeLabel={t.fields.changeImage} aspect="aspect-[4/3]" />
        </div>
        {media && (
          <label className={`${labelClass} flex items-center gap-2`}>
            <input type="checkbox" name={`${name}.remove`} /> {t.fields.removeImage}
          </label>
        )}
      </div>
    );
  }

  if (def.type === 'text' || def.type === 'textarea') {
    const stored = (value as Localized | undefined) ?? { ar: '', en: '' };
    const multiline = def.type === 'textarea';
    return (
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 text-xs font-black tracking-widest text-primary-container uppercase">{label}</legend>
        <Field label={t.fields.arabic} name={`${name}.ar`} defaultValue={stored.ar || def.default.ar} multiline={multiline} dir="rtl" />
        <Field label={t.fields.english} name={`${name}.en`} defaultValue={stored.en || def.default.en} multiline={multiline} dir="ltr" hint={hint} />
      </fieldset>
    );
  }

  return (
    <Field
      label={label}
      name={name}
      type={def.type === 'phone' ? 'tel' : def.type}
      defaultValue={typeof value === 'string' ? value : String(def.default)}
      placeholder={def.type === 'url' ? 'https://' : undefined}
      dir="ltr"
      hint={hint}
    />
  );
}
