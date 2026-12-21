'use client';

import Image from 'next/image';
import { useState, useTransition } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { deletePhoto, savePhoto } from '@/actions/admin';
import type { Locale } from '@/lib/i18n';
import type { Exif, Photo } from '@/lib/types';
import type { AdminStrings } from '../strings';
import type { Notify } from './Dashboard';
import { Field, ghostButton, iconButton, ImagePicker, Panel, primaryButton } from './ui';

interface Props {
  locale: Locale;
  t: AdminStrings;
  photos: Photo[];
  notify: Notify;
}

const emptyExif: Exif = { camera: '', lens: '', aperture: '', shutter: '', iso: '' };

/** Reads camera data from the file in the browser (exifr is only loaded here). */
async function readExif(file: File): Promise<Partial<Exif>> {
  try {
    const exifr = (await import('exifr')).default;
    const e = await exifr.parse(file, ['Make', 'Model', 'LensModel', 'FNumber', 'ExposureTime', 'ISO']);
    if (!e) return {};
    const shutter = e.ExposureTime ? (e.ExposureTime < 1 ? `1/${Math.round(1 / e.ExposureTime)}s` : `${e.ExposureTime}s`) : '';
    const camera = [e.Make, e.Model].filter(Boolean).join(' ').replace(/^(\w+)\s+\1\s/i, '$1 ');
    return {
      camera,
      lens: e.LensModel || '',
      aperture: e.FNumber ? `f/${e.FNumber}` : '',
      shutter,
      iso: e.ISO ? String(e.ISO) : '',
    };
  } catch {
    return {};
  }
}

export default function PhotosPanel({ locale, t, photos, notify }: Props) {
  const [editing, setEditing] = useState<Photo | 'new' | null>(null);
  const [pending, start] = useTransition();

  const remove = (photo: Photo) => {
    if (!confirm(t.actions.confirmDelete)) return;
    start(async () => {
      notify(await deletePhoto(photo.id), t.status.deleted);
    });
  };

  return (
    <Panel
      title={t.photos.heading}
      action={
        <button type="button" onClick={() => setEditing(editing ? null : 'new')} className={primaryButton}>
          {editing ? <X size={16} /> : <Plus size={16} />}
          {editing ? t.actions.close : t.photos.add}
        </button>
      }
    >
      {editing && (
        <PhotoForm
          key={editing === 'new' ? 'new' : editing.id}
          photo={editing === 'new' ? null : editing}
          nextOrder={photos.length + 1}
          t={t}
          notify={notify}
          onDone={() => setEditing(null)}
        />
      )}

      {photos.length === 0 && !editing && <p className="text-gray-500">{t.photos.empty}</p>}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo.id} className="group relative aspect-video overflow-hidden border border-white/5 bg-panel shadow-xl">
            <Image src={photo.image.src} alt="" fill sizes="300px" className="object-cover opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 transition-opacity group-hover:opacity-100 lg:opacity-0">
              <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <p className="truncate text-[10px] font-black tracking-widest text-primary-container uppercase">
                  {photo.order}. {photo.title[locale]}
                </p>
                <div className="flex shrink-0 gap-2">
                  <button type="button" aria-label={t.actions.edit} onClick={() => setEditing(photo)} className={`${iconButton} bg-primary-container text-black`}>
                    <Pencil size={15} />
                  </button>
                  <button type="button" aria-label={t.actions.delete} disabled={pending} onClick={() => remove(photo)} className={`${iconButton} border border-primary-container/20 bg-black/70 text-primary-container`}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function PhotoForm({ photo, nextOrder, t, notify, onDone }: { photo: Photo | null; nextOrder: number; t: AdminStrings; notify: Notify; onDone: () => void }) {
  const [exif, setExif] = useState<Exif>(photo?.exif ?? emptyExif);
  const [pending, start] = useTransition();
  const f = t.fields;

  const submit = (formData: FormData) => {
    start(async () => {
      if (notify(await savePhoto(formData), t.status.saved)) onDone();
    });
  };

  return (
    <form action={submit} className="space-y-6 border border-primary-container/20 bg-panel p-6 shadow-2xl md:p-10">
      <h3 className="text-lg font-black text-primary-container md:text-xl">{photo ? t.photos.edit : t.photos.create}</h3>
      {photo && <input type="hidden" name="id" value={photo.id} />}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          <ImagePicker
            name="image"
            current={photo?.image ?? null}
            emptyLabel={f.selectImage}
            changeLabel={f.changeImage}
            onFile={async (file) => {
              const read = await readExif(file);
              setExif((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(read).filter(([, v]) => v)) }));
            }}
          />
          <p className="text-[10px] text-gray-600">{f.exifHint}</p>
        </div>
        <div className="space-y-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={f.titleAr} name="title.ar" defaultValue={photo?.title.ar} required dir="rtl" />
            <Field label={f.titleEn} name="title.en" defaultValue={photo?.title.en} required dir="ltr" />
            <Field label={f.categoryAr} name="category.ar" defaultValue={photo?.category.ar ?? 'حركة'} dir="rtl" />
            <Field label={f.categoryEn} name="category.en" defaultValue={photo?.category.en ?? 'Action'} dir="ltr" />
            <Field label={f.descAr} name="description.ar" defaultValue={photo?.description.ar} multiline dir="rtl" />
            <Field label={f.descEn} name="description.en" defaultValue={photo?.description.en} multiline dir="ltr" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {(['camera', 'lens', 'aperture', 'shutter', 'iso'] as const).map((key) => (
              <Field key={key} label={f[key]} name={key} value={exif[key]} onChange={(v) => setExif((prev) => ({ ...prev, [key]: v }))} dir="ltr" />
            ))}
            <Field label={f.order} name="order" type="number" defaultValue={photo?.order ?? nextOrder} dir="ltr" />
          </div>
          <div className="flex gap-4">
            <button disabled={pending} className={`${primaryButton} grow py-5`}>
              {pending ? t.actions.saving : photo ? t.actions.update : t.actions.publish}
            </button>
            <button type="button" onClick={onDone} className={ghostButton}>{t.actions.cancel}</button>
          </div>
        </div>
      </div>
    </form>
  );
}
