import { useLanguage } from "../context/Language";
import { CONTACT_EMAIL } from "../entities/lib/constants";

/** mailto: link to the owner with a subject and body template in the current language. */
export function useMailTo(): string {
  const { t } = useLanguage();
  const subject = `${t("contact.mailto.subjectPrefix")} - ${t("contact.form.placeholders.projectTypeFallback")}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(t("contact.mailto.template"))}`;
}
