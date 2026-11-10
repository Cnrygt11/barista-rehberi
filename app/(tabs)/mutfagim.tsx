import { useLang } from "@/i18n/LanguageProvider";
import { ComingSoon } from "@/ui/ComingSoon";

export default function MutfagimScreen() {
  const { t } = useLang();
  return (
    <ComingSoon
      title={t.mutfagim.title}
      heading={t.mutfagim.comingTitle}
      body={t.mutfagim.comingBody}
      icon="basket-outline"
    />
  );
}
