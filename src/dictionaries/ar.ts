import type { Dictionary } from './en';

const ar: Dictionary = {
  brand: 'عرفات سميح',
  role: 'مصور رياضي',
  nav: { home: 'الرئيسية', work: 'الأرشيف البصري', awards: 'التكريمات', about: 'عن المصور' },
  switchLanguage: 'English',
  menu: { open: 'فتح القائمة', close: 'إغلاق القائمة' },
  theme: 'تبديل الوضع النهاري / الليلي',
  skipToContent: 'انتقل إلى المحتوى',
  footer: { rights: 'جميع الحقوق محفوظة', credit: 'بواسطة عبداللاه شيخ' },
  work: {
    empty: 'يجري تجهيز الأرشيف. عد قريباً.',
    detail: {
      back: 'العودة للأرشيف',
      metadataTitle: 'بيانات الالتقاط التقنية',
      labels: { camera: 'الكاميرا', lens: 'العدسة', aperture: 'فتحة العدسة', shutter: 'سرعة الغالق', iso: 'ISO' },
      notFound: 'عذراً، لم يتم العثور على الصورة',
    },
  },
  awards: { empty: 'لا توجد جوائز بعد.' },
  about: {
    portraitAlt: 'صورة المصور عرفات سميح',
    email: 'البريد الإلكتروني',
    form: {
      nameLabel: 'التعريف الشخصي',
      namePlaceholder: 'اسمك الكامل / الوكالة',
      emailLabel: 'قناة التواصل',
      emailPlaceholder: 'عنوان البريد الإلكتروني',
      briefLabel: 'ملخص المهمة',
      briefPlaceholder: 'تفاصيل التكليف الفوتوغرافي...',
      submit: 'إرسال الطلب',
      sending: 'جاري الإرسال...',
      success: 'تم استلام رسالتك، سأتواصل معك قريباً.',
      error: 'يرجى التحقق من الحقول والمحاولة مرة أخرى.',
      rateLimited: 'رسائل كثيرة، حاول لاحقاً.',
    },
  },
  notFound: { title: 'ضاعت اللقطة.', text: 'هذه الصفحة غير موجودة أو تم نقلها.', back: 'العودة للرئيسية' },
  error: { title: 'حدث خطأ ما.', retry: 'حاول مجدداً' },
  loading: 'جاري التحميل',
};

export default ar;
