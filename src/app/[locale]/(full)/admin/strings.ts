import type { Locale } from '@/lib/i18n';

const en = {
  metaTitle: 'Control Center',
  login: { title: 'Control Center', email: 'Email address', password: 'Password', submit: 'Sign in', checking: 'Verifying...', invalid: 'Wrong email or password.', limited: 'Too many attempts. Try again in 15 minutes.' },
  header: { title: 'Command', subtitle: 'Center', logout: 'Logout', viewSite: 'View site' },
  tabs: { photos: 'Works', awards: 'Awards', content: 'Site text', messages: 'Messages' },
  photos: { heading: 'Works gallery', add: 'Add new work', edit: 'Edit work', create: 'Publish new work', empty: 'No works yet.' },
  awards: { heading: 'Awards record', add: 'Add award', edit: 'Edit award', create: 'Add new award', empty: 'No awards yet.' },
  messages: { heading: 'Inbox', empty: 'No messages yet.', markRead: 'Mark as read', markUnread: 'Mark as unread', reply: 'Reply' },
  fields: {
    image: 'Image', selectImage: 'Select image', changeImage: 'Change image', removeImage: 'Remove image',
    selectVideo: 'Upload a video', replaceVideo: 'Replace video', removeVideo: 'Remove video', noVideo: 'No video uploaded',
    titleAr: 'Title (Arabic)', titleEn: 'Title (English)', categoryAr: 'Category (Arabic)', categoryEn: 'Category (English)',
    descAr: 'Description (Arabic)', descEn: 'Description (English)', camera: 'Camera', lens: 'Lens', aperture: 'Aperture',
    shutter: 'Shutter', iso: 'ISO', order: 'Display order', year: 'Year', arabic: 'Arabic', english: 'English',
    exifHint: 'Camera data is filled in from the photo automatically.', highlightHint: 'Wrap a word in {braces} to highlight it.',
  },
  actions: { save: 'Save', saving: 'Saving...', publish: 'Publish', update: 'Update', cancel: 'Cancel', close: 'Close', edit: 'Edit', delete: 'Delete', confirmDelete: 'Delete this item? This cannot be undone.' },
  status: { saved: 'Saved successfully', deleted: 'Deleted', error: 'Something went wrong' },
};

export type AdminStrings = typeof en;

const ar: AdminStrings = {
  metaTitle: 'مركز التحكم',
  login: { title: 'مركز التحكم', email: 'البريد الإلكتروني', password: 'كلمة المرور', submit: 'دخول', checking: 'جاري التحقق...', invalid: 'البريد أو كلمة المرور غير صحيحة.', limited: 'محاولات كثيرة، حاول بعد 15 دقيقة.' },
  header: { title: 'مركز', subtitle: 'القيادة', logout: 'خروج', viewSite: 'عرض الموقع' },
  tabs: { photos: 'الأعمال', awards: 'الجوائز', content: 'نصوص الموقع', messages: 'الرسائل' },
  photos: { heading: 'معرض الأعمال', add: 'إضافة عمل جديد', edit: 'تعديل بيانات العمل', create: 'نشر عمل جديد', empty: 'لا توجد أعمال بعد.' },
  awards: { heading: 'سجل الجوائز', add: 'إضافة جائزة', edit: 'تعديل بيانات الجائزة', create: 'إضافة جائزة جديدة', empty: 'لا توجد جوائز بعد.' },
  messages: { heading: 'صندوق الوارد', empty: 'لا توجد رسائل بعد.', markRead: 'تعليم كمقروءة', markUnread: 'تعليم كغير مقروءة', reply: 'رد' },
  fields: {
    image: 'الصورة', selectImage: 'اختر الصورة', changeImage: 'تغيير الصورة', removeImage: 'حذف الصورة',
    selectVideo: 'رفع فيديو', replaceVideo: 'استبدال الفيديو', removeVideo: 'حذف الفيديو', noVideo: 'لا يوجد فيديو',
    titleAr: 'العنوان (بالعربي)', titleEn: 'العنوان (بالإنجليزي)', categoryAr: 'التصنيف (بالعربي)', categoryEn: 'التصنيف (بالإنجليزي)',
    descAr: 'الوصف (بالعربي)', descEn: 'الوصف (بالإنجليزي)', camera: 'الكاميرا', lens: 'العدسة', aperture: 'فتحة العدسة',
    shutter: 'سرعة الغالق', iso: 'ISO', order: 'ترتيب العرض', year: 'السنة', arabic: 'بالعربي', english: 'English',
    exifHint: 'تُملأ بيانات الكاميرا تلقائياً من الصورة.', highlightHint: 'ضع الكلمة بين {أقواس} لتمييزها.',
  },
  actions: { save: 'حفظ', saving: 'جاري الحفظ...', publish: 'نشر', update: 'تحديث', cancel: 'إلغاء', close: 'إغلاق', edit: 'تعديل', delete: 'حذف', confirmDelete: 'حذف هذا العنصر؟ لا يمكن التراجع.' },
  status: { saved: 'تم الحفظ بنجاح', deleted: 'تم الحذف', error: 'حدث خطأ ما' },
};

export const getAdminStrings = (locale: Locale): AdminStrings => (locale === 'ar' ? ar : en);
