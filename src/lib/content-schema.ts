import type { Localized } from './i18n';

/**
 * Every editable text and image on the site, page by page. The admin dashboard is
 * generated from this list, and the defaults are shown until the owner edits a field.
 *
 * - `text` / `textarea`: one value per language.
 *   Wrap a word in {braces} to highlight it; a new line becomes a line break.
 * - `url` / `email` / `phone`: one value for both languages.
 * - `number`: one number for both languages (stored as text).
 * - `image`: an uploaded image.
 * - `video`: an uploaded MP4 or WebM file, stored as is (encode it for the web first).
 */
export type FieldType = 'text' | 'textarea' | 'url' | 'email' | 'phone' | 'number' | 'image' | 'video';

interface BaseField {
  label: Localized;
  hint?: Localized;
}
interface LocalizedField extends BaseField {
  type: 'text' | 'textarea';
  default: Localized;
}
interface SharedField extends BaseField {
  type: 'url' | 'email' | 'phone' | 'number';
  default: string;
}
interface ImageField extends BaseField {
  type: 'image';
}
interface VideoField extends BaseField {
  type: 'video';
  format: 'mp4' | 'webm';
}
export type FieldDef = LocalizedField | SharedField | ImageField | VideoField;

const seoTitle = (en: string, ar: string): LocalizedField => ({
  type: 'text',
  label: { en: 'SEO title', ar: 'عنوان الصفحة (SEO)' },
  hint: { en: 'Shown in Google results and browser tabs (≈60 characters).', ar: 'يظهر في نتائج جوجل وتبويب المتصفح (حوالي 60 حرفاً).' },
  default: { en, ar },
});
const seoDesc = (en: string, ar: string): LocalizedField => ({
  type: 'textarea',
  label: { en: 'SEO description', ar: 'وصف الصفحة (SEO)' },
  hint: { en: 'Shown under the title in search results (≈155 characters).', ar: 'يظهر تحت العنوان في نتائج البحث (حوالي 155 حرفاً).' },
  default: { en, ar },
});

export const contentSchema = {
  home: {
    label: { en: 'Home', ar: 'الرئيسية' },
    fields: {
      hero_image: {
        type: 'image',
        label: { en: 'Hero background', ar: 'خلفية الواجهة' },
        hint: { en: 'Also shown on phones and while the video loads.', ar: 'تظهر أيضاً على الجوال وأثناء تحميل الفيديو.' },
      },
      hero_video: {
        type: 'video',
        format: 'mp4',
        label: { en: 'Hero video (MP4)', ar: 'فيديو الواجهة (MP4)' },
        hint: {
          en: 'Plays muted behind the title on laptops and desktops. 16:9, up to 25 MB (about 3 MB is ideal).',
          ar: 'يعمل بدون صوت خلف العنوان على اللابتوب والشاشات الكبيرة. بنسبة 16:9 وحتى 25 ميغابايت (الأفضل حوالي 3).',
        },
      },
      hero_video_webm: {
        type: 'video',
        format: 'webm',
        label: { en: 'Hero video (WebM, optional)', ar: 'فيديو الواجهة (WebM، اختياري)' },
        hint: { en: 'Same video in WebM, used only by browsers that cannot play the MP4.', ar: 'نفس الفيديو بصيغة WebM، تستخدمه فقط المتصفحات التي لا تشغّل MP4.' },
      },
      hero_video_loop: {
        type: 'number',
        label: { en: 'Repeat video from (seconds)', ar: 'تكرار الفيديو من الثانية' },
        hint: {
          en: 'After the first play the video repeats from this second, so an intro plays once. 0 repeats the whole video.',
          ar: 'بعد العرض الأول يتكرر الفيديو من هذه الثانية، فتُعرض المقدمة مرة واحدة. 0 يكرر الفيديو كاملاً.',
        },
        default: '0',
      },
      hero_title: { type: 'text', label: { en: 'Hero title (line 1)', ar: 'العنوان الرئيسي (السطر 1)' }, default: { en: 'CAPTURING THE', ar: 'تخليد' } },
      hero_highlight: { type: 'text', label: { en: 'Hero title (highlighted line)', ar: 'العنوان الرئيسي (السطر المميز)' }, default: { en: 'BEAUTIFUL', ar: 'جوهر' } },
      hero_suffix: { type: 'text', label: { en: 'Hero title (line 3)', ar: 'العنوان الرئيسي (السطر 3)' }, default: { en: 'GAME', ar: 'اللعبة' } },
      hero_subtext: { type: 'textarea', label: { en: 'Hero subtitle', ar: 'الوصف تحت العنوان' }, default: { en: 'High-Velocity Optics for the {elite} Athlete.', ar: 'دقة بصرية استثنائية تلتقط شغف وروح {النخبة} الرياضية.' } },
      hero_cta: { type: 'text', label: { en: 'Button text', ar: 'نص الزر' }, default: { en: 'EXPLORE THE ARCHIVE', ar: 'استكشف الأرشيف' } },
      meta_lat: { type: 'text', label: { en: 'Readout: latitude', ar: 'البيانات: خط العرض' }, default: { en: 'LAT: 40.4531° N', ar: 'خط العرض: 40.4531° شمالاً' } },
      meta_lng: { type: 'text', label: { en: 'Readout: longitude', ar: 'البيانات: خط الطول' }, default: { en: 'LNG: 3.6883° W', ar: 'خط الطول: 3.6883° غرباً' } },
      meta_location: { type: 'text', label: { en: 'Readout: location', ar: 'البيانات: الموقع' }, default: { en: 'BERNABÉU // MADRID', ar: 'برنابيو // مدريد' } },
      meta_title: seoTitle('Arafat Somih — Cinematic Football Photographer', 'عرفات سميح — مصور كرة قدم سينمائي'),
      meta_desc: seoDesc(
        'Professional sports photography capturing the high-velocity drama and cinematic moments of world football.',
        'تصوير رياضي احترافي يوثق الدراما عالية السرعة واللحظات السينمائية في ملاعب كرة القدم العالمية.',
      ),
    },
  },
  work: {
    label: { en: 'Work', ar: 'الأعمال' },
    fields: {
      header_title: { type: 'text', label: { en: 'Page title', ar: 'عنوان الصفحة' }, default: { en: 'The {Decisive} Moment.', ar: 'اللحظة {الفارقة}.' } },
      header_subtitle: {
        type: 'textarea',
        label: { en: 'Subtitle', ar: 'الوصف الفرعي' },
        default: {
          en: 'High-velocity optics capturing the raw, kinetic drama of professional football. Uncompromising contrast. Unapologetic tension.',
          ar: 'عدسات متخصصة توثق الدراما الحركية الصرفة لملاعب كرة القدم العالمية. تباين حاد، وتوتر لا ينسى.',
        },
      },
      header_meta: { type: 'text', label: { en: 'Side note', ar: 'ملاحظة جانبية' }, default: { en: 'Volume VII — 2026', ar: 'المجلد الأول — 2026' } },
      meta_title: seoTitle('Work — Football Photography Archive', 'الأعمال — أرشيف التصوير الرياضي'),
      meta_desc: seoDesc(
        'A curated archive of professional football photography: action, tactics and stadium atmosphere.',
        'أرشيف منسق من صور كرة القدم الاحترافية: الحركة والتكتيك وأجواء الملاعب.',
      ),
    },
  },
  awards: {
    label: { en: 'Awards', ar: 'الجوائز' },
    fields: {
      header_title: { type: 'text', label: { en: 'Page title', ar: 'عنوان الصفحة' }, default: { en: 'AWARDS &\nRECOGNITION', ar: 'الجوائز و\nالتقدير' } },
      header_meta: {
        type: 'text',
        label: { en: 'Closing note', ar: 'ملاحظة ختامية' },
        default: { en: 'Curated recognition for cinematic sports photography // 2018—2026.', ar: 'تقدير منسق للتصوير الرياضي السينمائي // 2018—2026.' },
      },
      meta_title: seoTitle('Awards & Recognition', 'الجوائز والتقدير'),
      meta_desc: seoDesc(
        'International awards and recognition for cinematic sports photography by Arafat Somih.',
        'الجوائز والتكريمات الدولية التي حصل عليها المصور عرفات سميح في التصوير الرياضي.',
      ),
    },
  },
  about: {
    label: { en: 'About', ar: 'من أنا' },
    fields: {
      profile_image: { type: 'image', label: { en: 'Profile photo', ar: 'الصورة الشخصية' } },
      header_title: { type: 'textarea', label: { en: 'Title', ar: 'العنوان' }, default: { en: 'Sweat,\nTears &\n{Triumph}.', ar: 'عرق،\nدموع &\n{انتصار}.' } },
      bio_text: {
        type: 'textarea',
        label: { en: 'Biography', ar: 'السيرة الذاتية' },
        hint: { en: 'Leave an empty line between paragraphs.', ar: 'اترك سطراً فارغاً بين الفقرات.' },
        default: {
          en: "I don't shoot corporate headshots. I shoot the milliseconds that define a career. The raw, unfiltered kinetic energy of athletes pushing past their absolute limits.\n\nWith over a decade on the sidelines of top-tier football, my lens has captured the grit behind the glory. It's not about the perfect smile; it's about the tension, the impact, and the explosive release of professional sports. Every frame is a testament to high-velocity drama.",
          ar: 'لا أكتفي بالتقاط الصور، بل أُخلد الأجزاء من الثانية التي تصنع التاريخ المهني. أرصد الطاقة الحركية النقية للرياضيين وهم يتجاوزون حدود المستحيل.\n\nأكثر من عقد من الزمان خلف خطوط التماس في ملاعب كرة القدم العالمية، حيث رصدت عدستي الإصرار الكامن خلف منصات التتويج. التصوير بالنسبة لي ليس مجرد لقطة جمالية، بل هو تجسيد للتوتر، القوة، والانفجار الحركي في الرياضات الاحترافية. كل إطار هو شهادة على الدراما عالية السرعة.',
        },
      },
      arsenal_title: { type: 'text', label: { en: 'Gear title', ar: 'عنوان العتاد' }, default: { en: 'The Arsenal', ar: 'العتاد التقني' } },
      arsenal_1: { type: 'text', label: { en: 'Gear item 1', ar: 'العتاد 1' }, default: { en: 'Dual Full-Frame Bodies', ar: 'كاميرات إطار كامل مزدوجة' } },
      arsenal_2: { type: 'text', label: { en: 'Gear item 2', ar: 'العتاد 2' }, default: { en: '400mm f/2.8 Prime', ar: 'عدسة 400 مم f/2.8' } },
      arsenal_3: { type: 'text', label: { en: 'Gear item 3', ar: 'العتاد 3' }, default: { en: 'High-Speed Sync', ar: 'مزامنة عالية السرعة' } },
      arsenal_4: { type: 'text', label: { en: 'Gear item 4', ar: 'العتاد 4' }, default: { en: 'Terabytes of Storage', ar: 'تيرابايت من التخزين' } },
      contact_title: { type: 'textarea', label: { en: 'Contact title', ar: 'عنوان التواصل' }, default: { en: 'Secure\n{The Shot}.', ar: 'احجز\n{اللقطة}.' } },
      meta_title: seoTitle('About Arafat Somih — Sports Photographer', 'عن عرفات سميح — مصور رياضي'),
      meta_desc: seoDesc(
        'Over a decade on the sidelines of top-tier football. Book Arafat Somih for editorial, club and agency assignments.',
        'أكثر من عقد خلف خطوط التماس في ملاعب كرة القدم. احجز عرفات سميح لمهام التصوير الصحفية وللأندية والوكالات.',
      ),
    },
  },
  common: {
    label: { en: 'General & contact', ar: 'التواصل والعامة' },
    fields: {
      footer_desc: {
        type: 'textarea',
        label: { en: 'Footer description', ar: 'وصف الفوتر' },
        default: { en: 'Capturing the decisive moments of world football.', ar: 'رصد اللحظات الفارقة في ملاعب كرة القدم العالمية.' },
      },
      contact_email: { type: 'email', label: { en: 'Email', ar: 'البريد الإلكتروني' }, default: '' },
      contact_phone: { type: 'phone', label: { en: 'Phone / WhatsApp', ar: 'الهاتف / واتساب' }, default: '' },
      social_instagram: { type: 'url', label: { en: 'Instagram link', ar: 'رابط انستغرام' }, default: '' },
      social_facebook: { type: 'url', label: { en: 'Facebook link', ar: 'رابط فيسبوك' }, default: '' },
    },
  },
} satisfies Record<string, { label: Localized; fields: Record<string, FieldDef> }>;

export type ContentPage = keyof typeof contentSchema;
export const contentPages = Object.keys(contentSchema) as ContentPage[];
export type FieldKey<P extends ContentPage> = keyof (typeof contentSchema)[P]['fields'] & string;

export const isContentPage = (value: string): value is ContentPage => value in contentSchema;
