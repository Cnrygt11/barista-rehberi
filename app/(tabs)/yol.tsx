import { useLang } from "@/i18n/LanguageProvider";
import { ComingSoon } from "@/ui/ComingSoon";

export default function YolScreen() {
  const { t } = useLang();
  return (
    <ComingSoon
      title={t.yol.title}
      heading={t.yol.comingTitle}
      body={t.yol.comingBody}
      icon="map-outline"
    />
  );
}
