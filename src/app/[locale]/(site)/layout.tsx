import Footer from '@/components/Footer';
import { getLocale } from '@/lib/locale';

export default async function SiteLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  return (
    <>
      {children}
      <Footer locale={locale} />
    </>
  );
}
