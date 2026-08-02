/**
 * Lightweight i18n. English is the complete source of truth; other locales
 * override the most visible strings and fall back to English for the rest.
 */
export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'pl', label: 'Polski' },
];

const en = {
  'nav.dashboard': 'Dashboard',
  'nav.estimate': 'Estimate',
  'nav.vault': 'Vault',
  'nav.punchlist': 'Punchlist',
  'nav.consult': 'Consult',

  'common.settings': 'Settings',
  'common.logout': 'Log out',
  'common.delete': 'Delete',
  'common.export': 'Export',
  'common.exportPdf': 'Export PDF',
  'common.cancel': 'Cancel',
  'common.retry': 'Retry',
  'common.close': 'Close',
  'common.loading': 'Loading...',

  'auth.initializing': 'Initializing terminal...',
  'auth.failed': 'Authentication failed',
  'auth.retry': 'Retry auth',
  'auth.noSession': 'No authenticated user session is available.',

  'dashboard.title': 'Operations Dashboard',
  'dashboard.estimates': 'Estimates',
  'dashboard.totalValue': 'Est. Value',
  'dashboard.tasksOpen': 'Open Tasks',
  'dashboard.sync': 'Cloud Sync',
  'dashboard.active': 'Active',
  'dashboard.recent': 'Recent Activity',
  'dashboard.empty': 'No estimates yet. Run your first takeoff.',
  'dashboard.startCta': 'New Takeoff',

  'estimator.title': 'Blueprint Engine',
  'estimator.selectTrade': 'Select Trade',
  'estimator.upload': 'Upload Plan',
  'estimator.camera': 'Camera',
  'estimator.change': 'Change Image',
  'estimator.run': 'Run Digital Takeoff',
  'estimator.analyzing': 'Analyzing...',
  'estimator.results': 'Computed Takeoff',
  'estimator.waiting': 'Waiting for telemetry...',
  'estimator.saved': 'Saved to your vault.',
  'estimator.item': 'Item',
  'estimator.total': 'Estimated Total',
  'estimator.aiEstimate': 'AI Estimate',
  'estimator.computed': 'Computed Total',
  'estimator.priced': 'priced',
  'estimator.zoomIn': 'Zoom in',
  'estimator.zoomOut': 'Zoom out',
  'estimator.zoomReset': 'Reset zoom',

  'vault.title': 'Cloud Vault',
  'vault.empty': 'Your vault is empty. Saved takeoffs appear here.',
  'vault.view': 'View',

  'punchlist.title': 'Punchlist',
  'punchlist.new': 'New Task',
  'punchlist.placeholder': 'Describe the task...',
  'punchlist.empty': 'No tasks yet. Add one to get started.',
  'punchlist.open': 'Open',
  'punchlist.done': 'Done',
  'punchlist.add': 'Add Task',

  'chat.title': 'Consult Chat',
  'chat.placeholder': 'Ask the construction consultant...',
  'chat.send': 'Send',
  'chat.thinking': 'Consultant is thinking...',
  'chat.empty': 'Ask about codes, materials, sequencing, or estimating.',

  'settings.title': 'System Config',
  'settings.company': 'Company Branding',
  'settings.language': 'Language',
  'settings.theme': 'Interface Blend',
  'settings.themeHint': 'Slide toward light for a daytime field view.',
  'settings.costs': 'Unit Costs (USD)',
  'settings.costsHint': 'Default ballpark rates — edit to your market. Totals recompute instantly.',
  'settings.reset': 'Reset to defaults',
};

const es = {
  'nav.dashboard': 'Panel',
  'nav.estimate': 'Estimar',
  'nav.vault': 'Bóveda',
  'nav.punchlist': 'Lista',
  'nav.consult': 'Consultar',
  'dashboard.title': 'Panel de Operaciones',
  'estimator.title': 'Motor de Planos',
  'estimator.selectTrade': 'Seleccionar Oficio',
  'estimator.run': 'Ejecutar Cómputo',
  'vault.title': 'Bóveda en la Nube',
  'punchlist.title': 'Lista de Tareas',
  'chat.title': 'Chat de Consulta',
  'settings.title': 'Configuración',
  'common.logout': 'Cerrar sesión',
};

const pt = {
  'nav.dashboard': 'Painel',
  'nav.estimate': 'Estimar',
  'nav.vault': 'Cofre',
  'nav.punchlist': 'Tarefas',
  'nav.consult': 'Consultar',
  'dashboard.title': 'Painel de Operações',
  'estimator.title': 'Motor de Plantas',
  'estimator.selectTrade': 'Selecionar Ofício',
  'estimator.run': 'Executar Cálculo',
  'vault.title': 'Cofre na Nuvem',
  'punchlist.title': 'Lista de Tarefas',
  'chat.title': 'Chat de Consulta',
  'settings.title': 'Configurações',
  'common.logout': 'Sair',
};

const pl = {
  'nav.dashboard': 'Pulpit',
  'nav.estimate': 'Szacuj',
  'nav.vault': 'Skarbiec',
  'nav.punchlist': 'Zadania',
  'nav.consult': 'Konsultacja',
  'dashboard.title': 'Pulpit Operacyjny',
  'estimator.title': 'Silnik Planów',
  'estimator.selectTrade': 'Wybierz Branżę',
  'estimator.run': 'Uruchom Obmiar',
  'vault.title': 'Skarbiec w Chmurze',
  'punchlist.title': 'Lista Zadań',
  'chat.title': 'Czat Konsultacyjny',
  'settings.title': 'Konfiguracja',
  'common.logout': 'Wyloguj',
};

const DICTIONARIES = { en, es, pt, pl };

/** Build a translator for a locale, falling back to English then the key itself. */
export function createTranslator(lang) {
  const dict = DICTIONARIES[lang] || {};
  return (key) => dict[key] ?? en[key] ?? key;
}
