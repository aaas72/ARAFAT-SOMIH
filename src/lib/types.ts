import type { Localized } from './i18n';

/** An image stored on the server, with what next/image needs to avoid layout shift. */
export interface VideoMedia {
  src: string;
  type: 'video/mp4' | 'video/webm';
  size: number;
}

export interface Media {
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
}

export interface Exif {
  camera: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export interface Photo {
  id: string;
  slug: string;
  order: number;
  title: Localized;
  category: Localized;
  description: Localized;
  image: Media;
  exif: Exif;
  createdAt: string;
  updatedAt: string;
}

export interface Award {
  id: string;
  year: string;
  title: Localized;
  category: Localized;
  image: Media | null;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  brief: string;
  read: boolean;
  createdAt: string;
}
