import type { AccountProfile } from '../types/schema';
import faktadimensi from '../../accounts/faktadimensi/account.json';
import nalarmuda from '../../accounts/nalarmuda/account.json';
import anatomitechno from '../../accounts/anatomitechno/account.json';
import suaradongengkita from '../../accounts/suaradongengkita/account.json';
import kapsulpintar from '../../accounts/kapsulpintar/account.json';

export const ACCOUNT_PRESETS: Record<string, AccountProfile> = {
  faktadimensi: faktadimensi as AccountProfile,
  nalarmuda: nalarmuda as AccountProfile,
  anatomitechno: anatomitechno as AccountProfile,
  suaradongengkita: suaradongengkita as AccountProfile,
  kapsulpintar: kapsulpintar as AccountProfile,
};

export function getAccountPreset(accountId: string): AccountProfile {
  return ACCOUNT_PRESETS[accountId] ?? ACCOUNT_PRESETS.nalarmuda;
}
