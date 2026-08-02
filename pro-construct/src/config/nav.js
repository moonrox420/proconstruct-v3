import { LayoutDashboard, Ruler, Database, ClipboardList, MessageSquare } from 'lucide-react';

/** Primary navigation items. `labelKey` resolves through the i18n translator. */
export const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, labelKey: 'nav.dashboard' },
  { id: 'estimate', icon: Ruler, labelKey: 'nav.estimate' },
  { id: 'vault', icon: Database, labelKey: 'nav.vault' },
  { id: 'punchlist', icon: ClipboardList, labelKey: 'nav.punchlist' },
  { id: 'consult', icon: MessageSquare, labelKey: 'nav.consult' },
];
