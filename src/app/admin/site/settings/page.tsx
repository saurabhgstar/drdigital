import { requireUser } from '../../../../lib/auth';
import { getSettings } from '../../../../lib/cms';
import { SITE_FIELDS } from '../../../../cms/schema';
import SettingsEditor from '../../../../components/admin/SettingsEditor';

export const metadata = { title: 'Site settings' };

export default async function Settings() {
  await requireUser(['admin', 'staff']);
  const { site } = await getSettings();
  return <SettingsEditor settingsKey="site" initial={site} fields={SITE_FIELDS} title="Logo, contact details & menus" intro="Used in the header, footer, contact page and Google business information on every page." />;
}
