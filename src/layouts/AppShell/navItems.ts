/**
 * Builds the left nav from the backend's modules: label, path and order come
 * straight from the API, the icon from its `icon` key (see navIcons.ts). A
 * module the frontend has never seen still gets a nav entry, and its page shows
 * a "Coming soon" placeholder until one is built (src/routes/_app/$.tsx).
 *
 */

import type { NavItem } from '@/components/LeftNav'
import type { AppModule } from '@/store/auth'
import { getModuleIcon } from './navIcons'

export const getNavItems = (modules: readonly AppModule[]): NavItem[] =>
  modules.map(({ path, label, icon }) => ({
    to: path,
    label,
    icon: getModuleIcon(icon),
  }))
