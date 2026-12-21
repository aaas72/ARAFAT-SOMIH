'use client';

import Image from 'next/image';
import { useState, useTransition } from 'react';
import { Pencil, Plus, Trash2, Trophy, X } from 'lucide-react';
import { deleteAward, saveAward } from '@/actions/admin';
import type { Locale } from '@/lib/i18n';
import type { Award } from '@/lib/types';
import type { AdminStrings } from '../strings';
import type { Notify } from './Dashboard';
import { Field, ghostButton, iconButton, ImagePicker, labelClass, Panel, primaryButton } from './ui';

interface Props {
  locale: Locale;
  t: AdminStrings;
  awards: Award[];
  notify: Notify;
}

export default function AwardsPanel({ locale, t, awards, notify }: Props) {
  const [editing, setEditing] = useState<Award | 'new' | null>(null);
  const [pending, start] = useTransition();

  const remove = (award: Award) => {
    if (!confirm(t.actions.confirmDelete)) return;
    start(async () => {
      notify(await deleteAward(award.id), t.status.deleted);
    });
  };

  return (
    <Panel
      title={t.awards.heading}
      action={
        <button type="button" onClick={() => setEditing(editing ? null : 'new')} className={primaryButton}>
          {editing ? <X size={16} /> : <Plus size={16} />}
          {editing ? t.actions.close : t.awards.add}
        </button>
      }
    >
      {editing && (
        <AwardForm key={editing === 'new' ? 'new' : editing.id} award={editing === 'new' ? null : editing} t={t} notify={notify} onDone={() => setEditing(null)} />
      )}

      {awards.length === 0 && !editing && <p className="text-gray-500">{t.awards.empty}</p>}

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {awards.map((award) => (
          <li key={award.id} className="group flex items-center gap-4 border border-white/5 bg-panel p-4 shadow-xl transition-colors hover:border-primary-container/30 md:gap-8 md:p-6">
            <div className="relative aspect-square w-20 shrink-0 overflow-hidden border border-white/5 bg-black md:w-32">
              {award.image ? (
                <Image src={award.image.src} alt="" fill sizes="128px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
              ) : (
                <Trophy className="absolute inset-0 m-auto opacity-20" size={32} />
              )}
            </div>
            <div className="flex min-w-0 grow items-center justify-between gap-4">
              <div className="min-w-0 grow space-y-1">
                <span className="text-2xl font-black text-primary-container opacity-50 transition-opacity group-hover:opacity-100 md:text-3xl">{award.year}</span>
                <p className="w-full truncate text-sm font-black md:text-lg">{award.title[locale]}</p>
                <p className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">{award.category[locale]}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" aria-label={t.actions.edit} onClick={() => setEditing(award)} className={`${iconButton} bg-primary-container text-black`}>
                  <Pencil size={15} />
                </button>
                <button type="button" aria-label={t.actions.delete} disabled={pending} onClick={() => remove(award)} className={`${iconButton} border border-primary-container/20 bg-black/70 text-primary-container`}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function AwardForm({ award, t, notify, onDone }: { award: Award | null; t: AdminStrings; notify: Notify; onDone: () => void }) {
  const [pending, start] = useTransition();
  const f = t.fields;

  const submit = (formData: FormData) => {
    start(async () => {
      if (notify(await saveAward(formData), t.status.saved)) onDone();
    });
  };

  return (
    <form action={submit} className="space-y-6 border border-primary-container/20 bg-panel p-6 shadow-2xl md:p-10">
      <h3 className="text-lg font-black text-primary-container md:text-xl">{award ? t.awards.edit : t.awards.create}</h3>
      {award && <input type="hidden" name="id" value={award.id} />}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <ImagePicker name="image" current={award?.image ?? null} emptyLabel={f.selectImage} changeLabel={f.changeImage} aspect="aspect-video" />
          {award?.image && (
            <label className={`${labelClass} flex items-center gap-2`}>
              <input type="checkbox" name="image.remove" /> {f.removeImage}
            </label>
          )}
        </div>
        <div className="space-y-6 lg:col-span-8">
          <Field label={f.year} name="year" defaultValue={award?.year ?? String(new Date().getFullYear())} required dir="ltr" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={f.titleAr} name="title.ar" defaultValue={award?.title.ar} required dir="rtl" />
            <Field label={f.titleEn} name="title.en" defaultValue={award?.title.en} required dir="ltr" />
            <Field label={f.categoryAr} name="category.ar" defaultValue={award?.category.ar} dir="rtl" />
            <Field label={f.categoryEn} name="category.en" defaultValue={award?.category.en} dir="ltr" />
          </div>
          <div className="flex gap-4">
            <button disabled={pending} className={`${primaryButton} grow py-5`}>
              {pending ? t.actions.saving : award ? t.actions.save : t.actions.publish}
            </button>
            <button type="button" onClick={onDone} className={ghostButton}>{t.actions.cancel}</button>
          </div>
        </div>
      </div>
    </form>
  );
}
