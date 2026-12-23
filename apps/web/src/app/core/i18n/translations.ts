export type Language = 'fr' | 'en';

export interface TranslationDictionary {
  common: {
    brandName: string;
    brandTagline: string;
    brandSub: string;
    timezoneNote: string;
    timezonePill: string;
    soon: string;
    signOut: string;
    account: string;
    toggleNavigation: string;
    activeProperty: string;
    languageLabel: string;
  };
  authLayout: {
    headline: string;
    descriptionPrefix: string;
    earnedRevenueHighlight: string;
    descriptionMiddle: string;
    cashFlowHighlight: string;
    descriptionSuffix: string;
    highlight1: string;
    highlight2: string;
    highlight3: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailError: string;
    passwordLabel: string;
    passwordError: string;
    showPassword: string;
    hidePassword: string;
    submit: string;
    submitting: string;
    previewDashboard: string;
    errorBanner: string;
    securityNote: string;
  };
  nav: {
    dashboard: string;
    properties: string;
    accommodations: string;
    bookings: string;
    guests: string;
    payments: string;
    expenses: string;
    accounting: string;
    reports: string;
    users: string;
  };
  properties: {
    all: string;
    douala: string;
    bastos: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    periodGroupLabel: string;
    periodWeek: string;
    periodMonth: string;
    periodYear: string;
    previewLabel: string;
    previewBeforeEm: string;
    previewEm: string;
    previewAfterEm: string;
    kpiSectionLabel: string;
    kpi: {
      earnedRevenue: { label: string; hint: string };
      cashReceived: { label: string; hint: string };
      expensesIncurred: { label: string; hint: string };
      cashPaid: { label: string; hint: string };
      netCashFlow: { label: string; hint: string };
      operatingResult: { label: string; hint: string };
      outstandingBalances: { label: string; hint: string };
      customerAdvances: { label: string; hint: string };
      outstandingExpenses: { label: string; hint: string };
    };
    allocation: {
      title: string;
      pill: string;
      colNight: string;
      colDate: string;
      colWeek: string;
      colRevenue: string;
      colStatus: string;
      night1: string;
      night2: string;
      night3: string;
      checkout: string;
      notBilled: string;
      statusEarned: string;
      statusAdvance: string;
      statusDeparture: string;
    };
    occupancy: {
      title: string;
      availableNights: string;
      occupiedNights: string;
      blockedNights: string;
      occupancyRate: string;
      averageNightlyRate: string;
      note: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  fr: {
    common: {
      brandName: 'Residence Crystal',
      brandTagline: 'Gestion immobilière & financière',
      brandSub: 'Gestion immobilière',
      timezoneNote: 'Fuseau horaire par défaut : Africa/Douala',
      timezonePill: 'Africa/Douala · XAF',
      soon: 'Bientôt',
      signOut: 'Déconnexion',
      account: 'Compte',
      toggleNavigation: 'Ouvrir ou fermer la navigation',
      activeProperty: 'Propriété active',
      languageLabel: 'Langue',
    },
    authLayout: {
      headline: 'Une comptabilité immobilière fiable et auditable.',
      descriptionPrefix: 'Gérez vos chambres, appartements et maisons meublés avec une séparation claire entre ',
      earnedRevenueHighlight: 'les revenus acquis par nuitée',
      descriptionMiddle: ' et ',
      cashFlowHighlight: 'les flux de trésorerie réels',
      descriptionSuffix: '.',
      highlight1: 'Allocation des revenus par nuitée sur les semaines, mois et années',
      highlight2: 'Espèces, MTN Mobile Money, Orange Money et virements bancaires',
      highlight3: 'Isolation multi-propriétés avec piste d’audit complète',
    },
    login: {
      title: 'Connexion',
      subtitle: 'Accédez à vos propriétés, réservations et rapports financiers.',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'proprietaire@residence-crystal.com',
      emailError: 'Veuillez saisir une adresse e-mail valide.',
      passwordLabel: 'Mot de passe',
      passwordError: 'Le mot de passe doit contenir au moins 6 caractères.',
      showPassword: 'Afficher',
      hidePassword: 'Masquer',
      submit: 'Se connecter',
      submitting: 'Connexion en cours...',
      previewDashboard: 'Continuer vers l’aperçu du tableau de bord',
      errorBanner:
        'Impossible de se connecter pour le moment. Vérifiez vos identifiants ou assurez-vous que l’endpoint d’authentification de l’API est actif.',
      securityNote:
        'Les sessions utilisent des cookies HTTP-only sécurisés gérés par l’API Residence Crystal.',
    },
    nav: {
      dashboard: 'Tableau de bord',
      properties: 'Propriétés',
      accommodations: 'Hébergements',
      bookings: 'Réservations',
      guests: 'Clients',
      payments: 'Paiements',
      expenses: 'Dépenses',
      accounting: 'Comptabilité',
      reports: 'Rapports',
      users: 'Utilisateurs',
    },
    properties: {
      all: 'Toutes les propriétés (Consolidé)',
      douala: 'Residence Crystal — Douala',
      bastos: 'Residence Crystal — Bastos',
    },
    dashboard: {
      title: 'Tableau de bord financier',
      subtitle:
        'Suivez les revenus d’hébergement acquis séparément des encaissements et décaissements réels.',
      periodGroupLabel: 'Période de reporting',
      periodWeek: 'Cette semaine (Lun–Dim)',
      periodMonth: 'Ce mois',
      periodYear: 'Cette année',
      previewLabel: 'Mode aperçu :',
      previewBeforeEm: 'affichage de chiffres d’exemple basés sur le cas pratique ',
      previewEm: 'Samedi à Mardi (90 000 XAF)',
      previewAfterEm: ' du README en attendant le branchement des endpoints comptables.',
      kpiSectionLabel: 'Résumé financier',
      kpi: {
        earnedRevenue: { label: 'Revenus acquis', hint: 'Par date de séjour (vue comptable)' },
        cashReceived: { label: 'Trésorerie encaissée', hint: 'Par date de paiement (entrées)' },
        expensesIncurred: { label: 'Dépenses engagées', hint: 'Par date d’engagement' },
        cashPaid: { label: 'Trésorerie décaissée', hint: 'Sorties réelles sur la période' },
        netCashFlow: { label: 'Flux de trésorerie net', hint: 'Entrées moins sorties' },
        operatingResult: { label: 'Résultat d’exploitation', hint: 'Revenus acquis moins dépenses' },
        outstandingBalances: { label: 'Soldes clients restants', hint: 'Créances clients' },
        customerAdvances: { label: 'Avances clients', hint: 'Nuitées futures non acquises' },
        outstandingExpenses: { label: 'Dépenses à payer', hint: 'Dettes fournisseurs' },
      },
      allocation: {
        title: 'Allocation des revenus par nuitée (Exemple de séjour)',
        pill: 'Arrivée incluse / départ exclu',
        colNight: 'Nuitée',
        colDate: 'Date',
        colWeek: 'Semaine de reporting',
        colRevenue: 'Revenu',
        colStatus: 'Statut',
        night1: 'Nuit 1',
        night2: 'Nuit 2',
        night3: 'Nuit 3',
        checkout: 'Départ',
        notBilled: 'Non facturé',
        statusEarned: 'Acquis',
        statusAdvance: 'Avance',
        statusDeparture: 'Départ',
      },
      occupancy: {
        title: 'Occupation & exploitation',
        availableNights: 'Nuitées disponibles',
        occupiedNights: 'Nuitées occupées',
        blockedNights: 'Nuitées bloquées',
        occupancyRate: 'Taux d’occupation',
        averageNightlyRate: 'Tarif moyen par nuit',
        note: 'La semaine court du lundi 00h00 au dimanche 23h59:59 (norme ISO) dans le fuseau horaire de la propriété.',
      },
    },
  },
  en: {
    common: {
      brandName: 'Residence Crystal',
      brandTagline: 'Property & Financial Management',
      brandSub: 'Property Management',
      timezoneNote: 'Default time zone: Africa/Douala',
      timezonePill: 'Africa/Douala · XAF',
      soon: 'Soon',
      signOut: 'Sign out',
      account: 'Account',
      toggleNavigation: 'Toggle navigation',
      activeProperty: 'Active property',
      languageLabel: 'Language',
    },
    authLayout: {
      headline: 'Reliable, auditable property accounting.',
      descriptionPrefix: 'Manage furnished rooms, apartments, and houses with clear separation between ',
      earnedRevenueHighlight: 'earned nightly revenue',
      descriptionMiddle: ' and ',
      cashFlowHighlight: 'actual cash flow',
      descriptionSuffix: '.',
      highlight1: 'Night-based revenue allocation across weeks, months & years',
      highlight2: 'Cash, MTN Mobile Money, Orange Money & bank transfers',
      highlight3: 'Multi-property isolation with full audit trail',
    },
    login: {
      title: 'Sign in',
      subtitle: 'Access your properties, bookings, and financial reports.',
      emailLabel: 'Email address',
      emailPlaceholder: 'owner@residence-crystal.com',
      emailError: 'Please enter a valid email address.',
      passwordLabel: 'Password',
      passwordError: 'Password must be at least 6 characters.',
      showPassword: 'Show',
      hidePassword: 'Hide',
      submit: 'Sign in',
      submitting: 'Signing in...',
      previewDashboard: 'Continue to Dashboard preview',
      errorBanner:
        'Unable to sign in right now. Verify your credentials or check that the API auth endpoint is enabled.',
      securityNote:
        'Sessions use secure HTTP-only cookies managed by the Residence Crystal API.',
    },
    nav: {
      dashboard: 'Dashboard',
      properties: 'Properties',
      accommodations: 'Accommodations',
      bookings: 'Bookings',
      guests: 'Guests',
      payments: 'Payments',
      expenses: 'Expenses',
      accounting: 'Accounting',
      reports: 'Reports',
      users: 'Users',
    },
    properties: {
      all: 'All Properties (Consolidated)',
      douala: 'Residence Crystal — Douala',
      bastos: 'Residence Crystal — Bastos',
    },
    dashboard: {
      title: 'Financial Dashboard',
      subtitle:
        'Track earned accommodation revenue separately from actual cash inflows and outflows.',
      periodGroupLabel: 'Reporting period',
      periodWeek: 'This Week (Mon–Sun)',
      periodMonth: 'This Month',
      periodYear: 'This Year',
      previewLabel: 'Preview Mode:',
      previewBeforeEm: 'Displaying sample figures based on the ',
      previewEm: 'Saturday-to-Tuesday (90,000 XAF)',
      previewAfterEm: ' worked example from the README until live accounting endpoints are connected.',
      kpiSectionLabel: 'Financial summary',
      kpi: {
        earnedRevenue: { label: 'Earned Revenue', hint: 'By stay date (accrual view)' },
        cashReceived: { label: 'Cash Received', hint: 'By payment date (cash inflow)' },
        expensesIncurred: { label: 'Expenses Incurred', hint: 'By date incurred' },
        cashPaid: { label: 'Cash Paid', hint: 'Actual outflows in period' },
        netCashFlow: { label: 'Net Cash Flow', hint: 'Cash inflows minus outflows' },
        operatingResult: { label: 'Operating Result', hint: 'Earned revenue minus expenses' },
        outstandingBalances: { label: 'Outstanding Balances', hint: 'Accounts receivable' },
        customerAdvances: { label: 'Customer Advances', hint: 'Unearned future nights' },
        outstandingExpenses: { label: 'Outstanding Expenses', hint: 'Accounts payable' },
      },
      allocation: {
        title: 'Nightly Revenue Allocation (Sample Stay)',
        pill: 'Inclusive check-in / exclusive checkout',
        colNight: 'Night',
        colDate: 'Date',
        colWeek: 'Reporting Week',
        colRevenue: 'Revenue',
        colStatus: 'Status',
        night1: 'Night 1',
        night2: 'Night 2',
        night3: 'Night 3',
        checkout: 'Checkout',
        notBilled: 'Not billed',
        statusEarned: 'Earned',
        statusAdvance: 'Advance',
        statusDeparture: 'Departure',
      },
      occupancy: {
        title: 'Occupancy & Operations',
        availableNights: 'Available nights',
        occupiedNights: 'Occupied nights',
        blockedNights: 'Blocked nights',
        occupancyRate: 'Occupancy rate',
        averageNightlyRate: 'Average nightly rate',
        note: 'Week runs Monday 00:00 through Sunday 23:59:59 (ISO-style) in the property time zone.',
      },
    },
  },
};
