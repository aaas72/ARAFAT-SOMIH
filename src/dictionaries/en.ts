const en = {
  brand: 'ARAFAT SOMIH',
  role: 'Sports Photographer',
  nav: { home: 'Home', work: 'Work', awards: 'Awards', about: 'About' },
  switchLanguage: 'العربية',
  menu: { open: 'Open menu', close: 'Close menu' },
  theme: 'Switch light / dark theme',
  skipToContent: 'Skip to content',
  footer: { rights: 'All rights reserved', credit: 'By Abdellah Sheikh' },
  work: {
    empty: 'The archive is being prepared. Check back soon.',
    detail: {
      back: 'Back to archive',
      metadataTitle: 'Capture metadata',
      labels: { camera: 'Camera', lens: 'Lens', aperture: 'Aperture', shutter: 'Shutter', iso: 'ISO' },
      notFound: 'Photo not found',
    },
  },
  awards: { empty: 'No awards listed yet.' },
  about: {
    portraitAlt: 'Portrait of Arafat Somih',
    email: 'Email',
    form: {
      nameLabel: 'Identification',
      namePlaceholder: 'YOUR NAME / AGENCY',
      emailLabel: 'Comms channel',
      emailPlaceholder: 'EMAIL ADDRESS',
      briefLabel: 'The brief',
      briefPlaceholder: 'DETAILS OF THE ASSIGNMENT...',
      submit: 'Deploy message',
      sending: 'Sending...',
      success: 'Message received. I will get back to you shortly.',
      error: 'Please check the fields and try again.',
      rateLimited: 'Too many messages. Please try again later.',
    },
  },
  notFound: { title: 'Lost the shot.', text: 'This page does not exist or was moved.', back: 'Back home' },
  error: { title: 'Something went wrong.', retry: 'Try again' },
  loading: 'Loading',
};

export default en;
export type Dictionary = typeof en;
