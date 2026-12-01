import { useProfile } from '../store';
import { translatedUi } from '../i18n/ui';
import './uiText.css';
export { uiOptionLabel } from '../i18n/ui';

/** Arabic stays visible; the selected translation follows the application toggle. */
export default function UiText({ text }: { text: string }) {
  const { profile } = useProfile();
  const value = translatedUi(text);
  if (!value && import.meta.env.DEV) console.warn(`[midad] missing UI translation: ${text}`);
  return <span className="ui-text"><span lang="ar">{text}</span>{profile.translation && value && <span className="translation" lang={profile.language} dir="ltr">{value[profile.language]}</span>}</span>;
}
