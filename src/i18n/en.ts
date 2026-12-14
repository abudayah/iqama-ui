/**
 * English strings for the iqama UI.
 *
 * `I18nKeys` is the single source of truth for the key shape; `ar.ts` is typed
 * against it so a missing or extra key fails `tsc`.
 */
export interface I18nKeys {
  nav: {
    home: string;
    dailySchedule: string;
    masjidSection: string;
    platformSection: string;
    integrationsApi: string;
    iqama: string;
    weeklyView: string;
    ramadanEid: string;
    adhan: string;
    masjid: string;
    staff: string;
    platform: string;
    mcp: string;
    help: string;
    apiDocs: string;
  };
  common: {
    retry: string;
    refresh: string;
    cancel: string;
    saving: string;
    loading: string;
    back: string;
    dismiss: string;
    details: string;
    save: string;
    confirm: string;
    azan: string;
    iqama: string;
  };
  hijriMonths: {
    muharram: string;
    safar: string;
    rabiAlAwwal: string;
    rabiAlThani: string;
    jumadaAlAwwal: string;
    jumadaAlThani: string;
    rajab: string;
    shaban: string;
    ramadan: string;
    shawwal: string;
    dhulQidah: string;
    dhulHijjah: string;
  };
  lang: {
    switchToEnglish: string;
    switchToArabic: string;
  };
  gate: {
    loginTitle: string;
    loginSubtitle: string;
    password: string;
    passwordPlaceholder: string;
    signIn: string;
    configureTitle: string;
    configureSubtitle: string;
    baseUrl: string;
    invalidUrl: string;
    howToLink: string;
    signupLink: string;
  };
  simulator: {
    activeAria: string;
    active: string;
    exit: string;
    exitAria: string;
  };
  prayers: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
    friday: string;
    qiyam: string;
    eid1: string;
    eid2: string;
    firstPrayer: string;
    secondPrayer: string;
    previewAria: string;
  };
  admin: {
    back: string;
    backAria: string;
    clearing: string;
    cacheCleared: string;
    failed: string;
    clearCache: string;
    clearCacheTitle: string;
    signOut: string;
    iqamaTabs: string;
    overrides: string;
    rules: string;
    unsavedDot: string;
    menuSection: string;
    settingsSection: string;
    openMenu: string;
    closeMenu: string;
    toggleSidebar: string;
    viewPublicPage: string;
    accountMenu: string;
    themeMenuLabel: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    platformAdministrator: string;
    masjidAdministrator: string;
    activeMasjid: string;
  };
  footer: {
    aria: string;
    masjidName: string;
    switchMasjidAria: string;
    directions: string;
    directionsAria: string;
    directionsToAria: string;
    install: string;
    installAria: string;
    adminAria: string;
  };
  offline: {
    message: string;
  };
  overrides: {
    title: string;
    refresh: string;
    refreshAria: string;
    newOverride: string;
    emptyTitle: string;
    emptyHint: string;
    deleteConfirm: string;
    active: string;
    inactive: string;
    upcoming: string;
    activeUpcomingGroup: string;
    pastGroup: string;
    clampWarning: string;
    edit: string;
    delete: string;
    editAria: string;
    deleteAria: string;
  };
  overrideForm: {
    newTitle: string;
    editTitle: string;
    prayer: string;
    type: string;
    fixed: string;
    offset: string;
    timeLabel: string;
    offsetLabel: string;
    stepHint: string;
    startDate: string;
    endDate: string;
    save: string;
    offsetAria: string;
    minShort: string;
    errors: {
      time: string;
      startRequired: string;
      endRequired: string;
      endBeforeStart: string;
      saveFailed: string;
    };
  };
  schedule: {
    week: string;
    selectWeek: string;
    current: string;
    conflict: string;
    customizedAzan: string;
    noData: string;
  };
  ramadan: {
    pageTitle: string;
    pageSubtitle: string;
    readOnlyNotice: string;
    moonSighting: string;
    currentHijriMonth: string;
    monthLength: string;
    astronomical: string;
    astronomicalSub: string;
    days29: string;
    days29Sub: string;
    days30: string;
    days30Sub: string;
    resetPrompt: string;
    savedSuccess: string;
    saveFailed: string;
    eidPrayerTimes: string;
    editTimes: string;
    noPrayerTimes: string;
    prayerTimesAfterOverride: string;
    qiyamTitle: string;
    qiyamStartTime: string;
    qiyamStartAria: string;
    qiyamActiveNights: string;
    qiyamNote: string;
    qiyamSaved: string;
    saveQiyam: string;
    eidFitrName: string;
    eidAdhaName: string;
    eidFitrWillFall: string;
    eidAdhaWillFall: string;
    monthWillBeDays_one: string;
    monthWillBeDays_two?: string;
    monthWillBeDays_few?: string;
    monthWillBeDays_many?: string;
    monthWillBeDays_other: string;
  };
  sightingCard: {
    title: string;
    prompt: string;
    monthEndsToday: string;
    complete30Days: string;
  };
  dateRange: {
    from: string;
    to: string;
  };
  masjidHeader: {
    mapLinkAria: string;
  };
  widget: {
    loading: string;
    error: string;
    footerAria: string;
    footerMessage: string;
    azan: string;
    iqama: string;
  };
  nextPrayerBanner: {
    nextPrayer: string;
    iqamaAt: string;
    untilAzan: string;
    untilIqama: string;
    iqamaInProgress: string;
  };
  eidMoonSighting: {
    title: string;
    todayHijri: string;
    overrideStatus: string;
    overrideSubmitted: string;
    noOverride: string;
    savedRecords: string;
    noPrayerTimes: string;
    edit: string;
    savedSuccess: string;
    submissionFailed: string;
  };
  installPrompt: {
    alreadyInstalled: string;
  };
  api: {
    tooManyRequests: string;
  };
  widgetLang: {
    switch: string;
    switchAria: string;
  };
  validation: {
    required: string;
    boolean: string;
    number: string;
    integer: string;
    min: string;
    max: string;
    time: string;
    option: string;
    list: string;
    minItems: string;
    maxItems: string;
    invalidItem: string;
    invalidValue: string;
    unavailablePrayer: string;
    ruleType: string;
  };
  eidCard: {
    preliminary: string;
  };
  eidModal: {
    fitrTitle: string;
    adhaTitle: string;
    fitrMessage: string;
    adhaMessage: string;
    first: string;
    second: string;
    firstAria: string;
    secondAria: string;
    submitFailed: string;
    confirm: string;
  };
  adhanConfig: {
    title: string;
    subtitle: string;
    readOnlyNotice: string;
    overview: string;
    periods: string;
    loadingAria: string;
    unsavedChanges: string;
    discard: string;
    reviewAndSave: string;
    configVersion: string;
    lastUpdated: string;
    prayerOffsets: string;
    noConfiguration: string;
    generalSettings: string;
    edit: string;
    timezone: string;
    location: string;
    method: string;
    madhab: string;
    highLatitude: string;
    readOnly: string;
    recommended: string;
    savedToast: string;
    previewFailed: string;
    saveFailed: string;
    editOffsetAria: string;
    customized: string;
    draft: string;
  };
  adhanPeriods: {
    title: string;
    add: string;
    emptyTitle: string;
    emptyHint: string;
    edit: string;
    delete: string;
    editAria: string;
    deleteAria: string;
    deleteConfirm: string;
    statusActive: string;
    statusUpcoming: string;
    statusPast: string;
    noChanges: string;
    methodSummary: string;
    highLatSummary: string;
    deleteFailed: string;
  };
  adhanPeriodForm: {
    editTitle: string;
    newTitle: string;
    name: string;
    namePlaceholder: string;
    startDate: string;
    endDate: string;
    offsets: string;
    min: string;
    saveChanges: string;
    create: string;
    failed: string;
  };
  adhanGeneral: {
    title: string;
    close: string;
    calculationMethod: string;
    fajrAngle: string;
    ishaAngle: string;
    anglesRange: string;
    madhab: string;
    highLatitude: string;
    recommended: string;
    recommendedForLocation: string;
    advanced: string;
    rounding: string;
    cancel: string;
    addToChanges: string;
  };
  adhanPrayerDrawer: {
    title: string;
    close: string;
    azanOffset: string;
    noOffset: string;
    later: string;
    earlier: string;
    min: string;
    valueAria: string;
    sliderAria: string;
    decrease: string;
    increase: string;
    reset: string;
    largeWarning: string;
    cancel: string;
    addToChanges: string;
    ruleDhuhr: string;
    ruleAsr: string;
  };
  adhanReview: {
    title: string;
    proposed: string;
    setting: string;
    before: string;
    after: string;
    loadingPreview: string;
    noChanges: string;
    warnings: string;
    understand: string;
    understandAria: string;
    cancel: string;
    apply: string;
    calculationMethod: string;
    madhab: string;
    highLatitude: string;
    rounding: string;
    prayerOffset: string;
    shafaq: string;
  };
  methods: {
    NorthAmerica: string;
    MuslimWorldLeague: string;
    Egyptian: string;
    Karachi: string;
    UmmAlQura: string;
    Dubai: string;
    MoonsightingCommittee: string;
    Kuwait: string;
    Qatar: string;
    Singapore: string;
    Tehran: string;
    Turkey: string;
    Other: string;
  };
  highLat: {
    MiddleOfTheNight: string;
    SeventhOfTheNight: string;
    TwilightAngle: string;
  };
  madhabLabels: {
    shafi: string;
    hanafi: string;
  };
  roundingLabels: {
    Nearest: string;
    Up: string;
    None: string;
  };
  shafaqLabels: {
    General: string;
    Ahmer: string;
    Abyad: string;
  };
  ruleEditor: {
    choose: string;
    remove: string;
    add: string;
    removeAria: string;
    itemAria: string;
    range: string;
    emptyGroup: string;
    sheetTitle: string;
    catalog: Record<string, string>;
    ruleType: string;
    modifiers: string;
    next7Days: string;
    loadingPreview: string;
    previewRateLimited: string;
    adjusted: string;
    movedBySafety: string;
    fillRed: string;
    iqamaRule: string;
    close: string;
    cancel: string;
    addToChanges: string;
  };
  ruleDescribe: {
    min: string;
    atAzan: string;
    azan: string;
    fixed: string;
    scaled: string;
    seasonal_one: string;
    seasonal_two?: string;
    seasonal_few?: string;
    seasonal_many?: string;
    seasonal_other: string;
    roundUp: string;
    roundDown: string;
    roundNearest: string;
    minAfterAzan: string;
    minBeforeSunrise: string;
    weeklyLock: string;
  };
  events: {
    newYear: string;
    ashura: string;
    isra: string;
    ramadan: string;
    eidFitr: string;
    hajj: string;
    arafah: string;
    eidAdha: string;
  };
  hero: {
    azanIn: string;
    eidPrayerIn: string;
    sunriseIn: string;
    nextPrayer: string;
    timeUntilIqama: string;
    allComplete: string;
    at: string;
    iqamaAt: string;
    azanAt: string;
    aria: string;
  };
  prayerTable: {
    today: string;
    tomorrow: string;
    loadingTomorrow: string;
    loadingAria: string;
  };
  rules: {
    unsavedChanges: string;
    newlyMoved: string;
    understandFajr: string;
    title: string;
    loadingAria: string;
    discard: string;
    reviewAndSave: string;
    edited: string;
    noRules: string;
    invalid: string;
    buildOn: string;
    saved: string;
    publicScheduleNote: string;
    reloadFailed: string;
    review: {
      save: string;
      reason: string;
      reasonOptional: string;
      title: string;
      effectiveFrom: string;
      upcomingFridays: string;
      fridayShort: string;
      fridayError: string;
      checking: string;
      noTimeChanges: string;
      changesEveryDay: string;
      changesOn_one: string;
      changesOn_other: string;
      changesOn_two?: string;
      changesOn_few?: string;
      changesOn_many?: string;
      newlyMovedWarning_one: string;
      newlyMovedWarning_other: string;
      newlyMovedWarning_two?: string;
      newlyMovedWarning_few?: string;
      newlyMovedWarning_many?: string;
      conflictTitle_one: string;
      conflictTitle_other: string;
      conflictTitle_two?: string;
      conflictTitle_few?: string;
      conflictTitle_many?: string;
      conflictListed: string;
      conflictLine: string;
      understandLabel: string;
      understandAria: string;
      staleNotice: string;
      reloadLatest: string;
      details: string;
      daysChanged_one: string;
      daysChanged_other: string;
      daysChanged_two?: string;
      daysChanged_few?: string;
      daysChanged_many?: string;
      daysMoved_one: string;
      daysMoved_other: string;
      daysMoved_two?: string;
      daysMoved_few?: string;
      daysMoved_many?: string;
      movedSummary: string;
      tablePrayer: string;
      tableChanged: string;
      tableMoved: string;
      firstChanged: string;
      firstNewlyMoved: string;
      firstMoved: string;
      cancel: string;
      saving: string;
    };
    guardrails: {
      title: string;
      minGap: string;
      /** Arabic plural form (3–10) for `minGap`; English falls back to `minGap`. */
      minGap_few?: string;
      fajrLimit: string;
      fajrLimit_few?: string;
      fajrConflict: string;
      fajrConflict_few?: string;
      step: string;
      step_few?: string;
      fridayStart: string;
      anyDay: string;
      footnote: string;
    };
    versions: {
      aria: string;
      editingOn: string;
      upcomingNote: string;
      inForce: string;
      scheduled: string;
      history: string;
      version: string;
      from: string;
      saved: string;
    };
    notices: {
      overlaps: string;
      useSaved: string;
      useSavedAria: string;
      dateMoved: string;
    };
    errors: {
      saveFailed: string;
    };
  };
  onboarding: {
    eyebrow: string;
    title: string;
    description: string;
    name: string;
    slug: string;
    slugHint: string;
    address: string;
    lookingUp: string;
    findCoordinates: string;
    latitude: string;
    longitude: string;
    timezone: string;
    themeColor: string;
    submitting: string;
    submit: string;
    submitFailed: string;
    signOut: string;
    requestTitle: string;
    requestDescription: string;
    chooseMasjid: string;
    chooseMasjidPlaceholder: string;
    otherMasjidOption: string;
    otherMasjidName: string;
    otherMasjidPlaceholder: string;
    whoAreYou: string;
    whoAreYouPlaceholder: string;
    whoAreYouHint: string;
    submitRequest: string;
    submittingRequest: string;
    pendingTitle: string;
    pendingDescription: string;
    rejectedTitle: string;
    rejectedDescription: string;
    requestedMasjidLabel: string;
    yourMessageLabel: string;
    checkStatus: string;
    checkingStatus: string;
    stillPending: string;
    editRequest: string;
    loadingMasjids: string;
    howToLink: string;
  };
  auth: {
    googleSignupDisabled: string;
    googleFallback: string;
    googleCredentialMissing: string;
    googleLoading: string;
    signInWithAccount: string;
    permissionDenied: string;
  };
  masjidStatus: {
    pendingTitle: string;
    pendingDescription: string;
    suspendedTitle: string;
    suspendedDescription: string;
    active: string;
    pending: string;
    suspended: string;
    approve: string;
    suspend: string;
    activate: string;
    unpublish: string;
    filterLabel: string;
    filterAll: string;
  };
  logo: {
    title: string;
    description: string;
    choose: string;
    upload: string;
    remove: string;
    cancel: string;
    uploading: string;
    removing: string;
    invalidType: string;
    tooLarge: string;
    uploadFailed: string;
    removeConfirm: string;
    uploaded: string;
    removed: string;
  };
  mcpSetup: {
    title: string;
    subtitle: string;
    statusReady: string;
    statusUnconfigured: string;
    statusTooShort: string;
    statusMatchesAdmin: string;
    statusHelpUnconfigured: string;
    statusHelpTooShort: string;
    statusHelpMatchesAdmin: string;
    statusHelpReady: string;
    endpointLabel: string;
    transportLabel: string;
    rateLimitLabel: string;
    rateLimitValue: string;
    writeScopeLabel: string;
    copy: string;
    copied: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    claudeCodeTab: string;
    claudeDesktopTab: string;
    step3Title: string;
    projectInstructionsTitle: string;
    step3Body: string;
    step4Title: string;
    safetyBullets: {
      preview: string;
      confirm: string;
      scope: string;
      audit: string;
    };
    promptsTitle: string;
    readToolsTitle: string;
    writeToolsTitle: string;
    loadFailed: string;
  };
  apiDocs: {
    eyebrow: string;
    title: string;
    intro: string;
    base: string;
    baseHint: string;
    copyBaseUrl: string;
    copyCurl: string;
    copy: string;
    copied: string;
    partnerTitle: string;
    partnerDesc: string;
    keyTitle: string;
    keyDesc: string;
    header: string;
    scopes: string;
    scheduleScope: string;
    hijriScope: string;
    schedule: string;
    scheduleDesc: string;
    partnerScheduleEndpoint: string;
    example: string;
    adminTitle: string;
    adminDesc: string;
    auth: string;
    login: string;
    me: string;
    logout: string;
    csrf: string;
    partnerAdmin: string;
    partnerAdminDesc: string;
    profile: string;
    staff: string;
    logo: string;
    platformTitle: string;
    platformDesc: string;
    list: string;
    create: string;
    update: string;
    admins: string;
    credentials: string;
    revoke: string;
    selected: string;
    rolesTitle: string;
    platformRole: string;
    ownerRole: string;
    adminRole: string;
    editorRole: string;
    pendingRole: string;
    securityTitle: string;
    security1: string;
    security2: string;
    security3: string;
    security4: string;
    errorsTitle: string;
    errors: string;
    noteTitle: string;
    note: string;
    agentDocTitle: string;
    agentDocDesc: string;
    agentDocTablistAria: string;
    agentDocSkillTab: string;
    agentDocSteeringTab: string;
    agentDocSkillHint: string;
    agentDocSteeringHint: string;
    agentDocDownload: string;
    agentDocCopyAria: string;
    agentDocShowPreview: string;
    agentDocHidePreview: string;
  };
  masjidSwitcher: {
    title: string;
    closeAria: string;
    searchPlaceholder: string;
    searchAria: string;
    nearest: string;
    selected: string;
    locating: string;
    locationDenied: string;
    distanceKm: string;
    distanceM: string;
    loading: string;
    loadFailed: string;
    empty: string;
    notFoundTitle: string;
    notFoundBody: string;
    chooseAnother: string;
    goToDefault: string;
  };
  masjidOnboarding: {
    ctaButton: string;
    formTitle: string;
    masjidNamePlaceholder: string;
    addressPlaceholder: string;
    adminEmailPlaceholder: string;
    submitError: string;
    submitting: string;
    submitButton: string;
    successTitle: string;
    successBody: string;
    done: string;
    panelTitle: string;
    panelSubtitle: string;
    pendingBadge: string;
    loadError: string;
    updateError: string;
    loading: string;
    empty: string;
    statusPending: string;
    statusReviewed: string;
    markReviewed: string;
  };
  notifications: {
    ariaLabel: string;
    ariaLabelUnread: string;
    title: string;
    markAllRead: string;
    loading: string;
    empty: string;
    actionFailed: string;
  };
  mcpAuthorize: {
    eyebrow: string;
    title: string;
    verifying: string;
    pendingTitle: string;
    pendingBody: string;
    forbiddenError: string;
    invalidRequest: string;
    approveFailed: string;
    partnerConsentIntro: string;
    superadminConsentIntro: string;
    partnerScopeTitle: string;
    partnerScopeBullets: {
      masjidOnly: string;
      prayerSettings: string;
      previewConfirm: string;
      excluded: string;
    };
    superadminScopeTitle: string;
    superadminScopeBullets: {
      read: string;
      preview: string;
      publish: string;
    };
    approveButton: string;
    approvingButton: string;
    cancelButton: string;
  };
  partnerMcp: {
    title: string;
    subtitle: string;
    pendingApprovalTitle: string;
    pendingApprovalBody: string;
    connectorTitle: string;
    connectorBody: string;
    connectorSteps: {
      webMobile: string;
      desktop: string;
      oauthNote: string;
    };
    copyConnectorAria: string;
    claudeCodeTitle: string;
    claudeCodeBody: string;
    copyClaudeCodeAria: string;
    projectTitle: string;
    projectBody: string;
    projectNameLabel: string;
    copyProjectPromptAria: string;
    promptsTitle: string;
    toolsTitle: string;
    readToolsTitle: string;
    writeToolsTitle: string;
    noWriteTools: string;
    loadFailed: string;
    scopeLabel: string;
    authMethodLabel: string;
    rateLimitLabel: string;
  };
  mcpConnections: {
    title: string;
    subtitle: string;
    loading: string;
    empty: string;
    loadFailed: string;
    revokeButton: string;
    revokingButton: string;
    revokeFailed: string;
    createdLabel: string;
    lastUsedLabel: string;
    lastUsedNever: string;
    expiresLabel: string;
  };
  masjidLinks: {
    title: string;
    subtitle: string;
    publicPageLabel: string;
    publicPageHint: string;
    widgetLabel: string;
    widgetHint: string;
    embedLabel: string;
    embedHint: string;
    openLink: string;
    copyPublicAria: string;
    copyWidgetAria: string;
    copyEmbedAria: string;
    inactiveWarningPending: string;
    inactiveWarningSuspended: string;
    tipsSummary: string;
    tipWebsite: string;
    tipTv: string;
    tipPhone: string;
  };
  adminHelp: {
    breadcrumb: string;
    title: string;
    subtitle: string;
    quickStartTitle: string;
    step1Title: string;
    step1Body: string;
    step1Link: string;
    step2Title: string;
    step2Body: string;
    step2Link: string;
    step3Title: string;
    step3Body: string;
    step3Link: string;
    step4Title: string;
    step4Body: string;
    step4Link: string;
    sectionsTitle: string;
    rulesVsOverridesTitle: string;
    rulesVsOverridesBody: string;
    weeklyViewTitle: string;
    weeklyViewBody: string;
    ramadanEidTitle: string;
    ramadanEidBody: string;
    staffTitle: string;
    staffBody: string;
    tvAndEmbedTitle: string;
    tvTitle: string;
    tvBody: string;
    embedTitle: string;
    embedBody: string;
    wrongTimesTitle: string;
    wrongTimesBody: string;
    howToBannerTitle: string;
    howToBannerBody: string;
    howToBannerLink: string;
  };
  signup: {
    progressAria: string;
    stepAccount: string;
    stepMasjid: string;
    stepApproval: string;
    accountTitle: string;
    accountSubtitle: string;
    orEmail: string;
    fullNameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    creatingAccount: string;
    continueButton: string;
    emailRegisterUnavailable: string;
    registerFailed: string;
    verifyTitle: string;
    verifySubtitle: string;
    verifyCodeLabel: string;
    verifyCodePlaceholder: string;
    verifyButton: string;
    verifying: string;
    verifyFailed: string;
    resendCode: string;
    resendCooldown: string;
    resendSent: string;
    resendFailed: string;
    masjidTitle: string;
    masjidSubtitle: string;
    masjidModeAria: string;
    joinExistingTab: string;
    registerNewTab: string;
    logoLabel: string;
    masjidNameLabel: string;
    slugLabel: string;
    publicUrlLabel: string;
    editUrl: string;
    hideUrlEditor: string;
    customUrlLabel: string;
    uploadLogoButton: string;
    changeLogoButton: string;
    logoHint: string;
    locationDetailsTitle: string;
    whatHappensNextTitle: string;
    nextStepReview: string;
    nextStepEmail: string;
    nextStepSetup: string;
    howToLink: string;
    addressLabel: string;
    findCoordinates: string;
    findingCoordinates: string;
    coordinatesMatched: string;
    latitudeLabel: string;
    longitudeLabel: string;
    timezoneLabel: string;
    customTimezoneOption: string;
    customTimezoneLabel: string;
    themeColorLabel: string;
    autoFromLogo: string;
    submittingMasjid: string;
    submitMasjidButton: string;
    masjidSubmitFailed: string;
    pendingTitle: string;
    pendingBody: string;
    yourMasjidFallback: string;
    websiteLabel: string;
    websitePlaceholder: string;
    websiteHint: string;
    websiteInvalid: string;
    enterManuallyButton: string;
  };
  placeSearch: {
    label: string;
    placeholder: string;
    hint: string;
    searching: string;
    loadingDetails: string;
    noResults: string;
    lookupFailed: string;
    filledFromGoogle: string;
    filledFromMap: string;
    listboxAria: string;
  };
  setupWizard: {
    pageTitle: string;
    pageSubtitle: string;
    exitWizard: string;
    loadFailed: string;
    progressAria: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
    rulesTitle: string;
    rulesSubtitle: string;
    rulesModeAria: string;
    visualModeTab: string;
    mcpModeTab: string;
    edit: string;
    hide: string;
    moreOptions: string;
    presetsTitle: string;
    presetStandardTitle: string;
    presetStandardBody: string;
    presetPlus15Title: string;
    presetPlus15Body: string;
    advancedOptions: string;
    phoneView: string;
    masjidTvView: string;
    publicLinkLabel: string;
    tvWidgetLinkLabel: string;
    saveAndPreview: string;
    mcpRulesHeading: string;
    mcpRulesBody: string;
    mcpExamplesTitle: string;
    mcpExampleFajrTitle: string;
    mcpExampleDhuhrTitle: string;
    mcpExampleAsrTitle: string;
    mcpExampleOverrideTitle: string;
    copyPromptAria: string;
    switchToVisual: string;
    checkSavedRules: string;
    previewTitle: string;
    previewSubtitle: string;
    previewModeAria: string;
    reloadPreview: string;
    continueToPublish: string;
    publishTitle: string;
    publishSubtitle: string;
    mcpOptionalTitle: string;
    mcpOptionalBody: string;
    mcpFullGuide: string;
    mcpStep1: string;
    mcpStep2: string;
    mcpStep3: string;
    publishButton: string;
    publishing: string;
    publishFailed: string;
    publishedHeading: string;
    publishedBody: string;
    viewPublicPage: string;
    goToDashboard: string;
    openWizardLink: string;
  };
  adminHome: {
    title: string;
    subtitle: string;
    setupTitle: string;
    setupBody: string;
    resumeSetup: string;
    todayScheduleTitle: string;
    todayScheduleSubtitle: string;
    azanColumn: string;
    iqamaColumn: string;
    overrideActiveBadge: string;
    quickActionsTitle: string;
    changeIqamaAction: string;
    changeIqamaHint: string;
    addOverrideAction: string;
    addOverrideHint: string;
    shareLinksTitle: string;
    publicPageShort: string;
    tvWidgetShort: string;
    loadFailed: string;
  };
  masjidSettings: {
    title: string;
    subtitle: string;
    profileHeading: string;
    profileSubtitle: string;
    nameLabel: string;
    slugLabel: string;
    addressLabel: string;
    addressPlaceholder: string;
    findCoordinates: string;
    lookingUp: string;
    lookingUpStatus: string;
    coordinatesMatched: string;
    latitudeLabel: string;
    longitudeLabel: string;
    timezoneLabel: string;
    websiteLabel: string;
    websitePlaceholder: string;
    websiteInvalid: string;
    themeColorLabel: string;
    themeColorHint: string;
    customColor: string;
    discard: string;
    saveChanges: string;
    saving: string;
    savedNotice: string;
    loadFailed: string;
    saveFailed: string;
    unavailable: string;
    loadingAria: string;
  };
  staff: {
    title: string;
    subtitle: string;
    addUserTitle: string;
    emailPlaceholder: string;
    tempPasswordPlaceholder: string;
    roleAria: string;
    addUserButton: string;
    teamMembersTitle: string;
    loadingUsers: string;
    emptyUsers: string;
    youBadge: string;
    activeBadge: string;
    inactiveBadge: string;
    resetPassword: string;
    deactivate: string;
    activate: string;
    newPasswordPlaceholder: string;
    savePassword: string;
    roleOwner: string;
    roleAdmin: string;
    roleEditor: string;
    roleOwnerShort: string;
    roleAdminShort: string;
    roleEditorShort: string;
    loadFailed: string;
    addFailed: string;
    updateRoleFailed: string;
    updateUserFailed: string;
    resetPasswordFailed: string;
    addedNotice: string;
    updatedRoleNotice: string;
    activatedNotice: string;
    deactivatedNotice: string;
    passwordResetNotice: string;
  };
  platformTabs: {
    ariaLabel: string;
    overview: string;
    onboarding: string;
    accessRequests: string;
    masjids: string;
    users: string;
  };
  platformDelete: {
    deleteMasjid: string;
    confirmMasjidTitle: string;
    confirmMasjidBody: string;
    confirmDeleteAction: string;
    masjidDeletedNotice: string;
    deleteUser: string;
    confirmUserBody: string;
    userDeletedNotice: string;
    usersHeading: string;
    usersEmpty: string;
    usersSearchPlaceholder: string;
    unassignedMasjid: string;
    active: string;
    inactive: string;
  };
}

const en: I18nKeys = {
  nav: {
    home: 'Home',
    dailySchedule: 'Daily Schedule',
    masjidSection: 'Masjid',
    platformSection: 'Platform',
    integrationsApi: 'Integrations & API',
    iqama: 'Iqama Times',
    weeklyView: 'Weekly Schedule',
    ramadanEid: 'Ramadan & Eid',
    adhan: 'Adhan Governance',
    masjid: 'Masjid & Display Links',
    staff: 'Team',
    platform: 'Platform',
    mcp: 'Claude MCP',
    help: 'Help & How-To',
    apiDocs: 'API Documentation',
  },
  common: {
    retry: 'Retry',
    refresh: 'Refresh',
    cancel: 'Cancel',
    saving: 'Saving…',
    loading: 'Loading',
    back: 'Back',
    dismiss: 'Dismiss',
    details: 'Details',
    save: 'Save',
    confirm: 'Confirm',
    azan: 'Azan',
    iqama: 'Iqama',
  },
  hijriMonths: {
    muharram: 'Muharram',
    safar: 'Safar',
    rabiAlAwwal: 'Rabi al-Awwal',
    rabiAlThani: 'Rabi al-Thani',
    jumadaAlAwwal: 'Jumada al-Awwal',
    jumadaAlThani: 'Jumada al-Thani',
    rajab: 'Rajab',
    shaban: "Sha'ban",
    ramadan: 'Ramadan',
    shawwal: 'Shawwal',
    dhulQidah: "Dhul Qi'dah",
    dhulHijjah: 'Dhul Hijjah',
  },
  lang: {
    switchToEnglish: 'Switch to English',
    switchToArabic: 'Switch to Arabic',
  },
  gate: {
    loginTitle: 'Admin Login',
    loginSubtitle: 'Enter your password to access the admin panel.',
    password: 'Password',
    passwordPlaceholder: 'Enter password',
    signIn: 'Sign In',
    configureTitle: 'Configure API',
    configureSubtitle: 'Enter the backend API base URL to get started.',
    baseUrl: 'API Base URL',
    invalidUrl: 'Invalid URL',
    howToLink: 'Need help getting started? View the Admin How-To Guide',
    signupLink: 'Need an account? Sign up / register your masjid',
  },
  simulator: {
    activeAria: 'Simulator mode active',
    active: 'Simulator active — <d>{{date}}</d> at <t>{{time}}</t>',
    exit: 'Exit',
    exitAria: 'Exit simulator',
  },
  prayers: {
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    friday: 'Friday',
    qiyam: 'Qiyam',
    eid1: '1st Eid Prayer',
    eid2: '2nd Eid Prayer',
    firstPrayer: '1st Prayer',
    secondPrayer: '2nd Prayer',
    previewAria: 'Preview {{prayer}} prayer time',
  },
  admin: {
    back: 'Back',
    backAria: 'Back to prayer times',
    clearing: 'Clearing…',
    cacheCleared: 'Cache cleared',
    failed: 'Failed',
    clearCache: 'Clear cache',
    clearCacheTitle: 'Clear server schedule cache',
    signOut: 'Sign out',
    iqamaTabs: 'Iqama',
    overrides: 'Overrides',
    rules: 'Rules',
    unsavedDot: 'unsaved changes',
    menuSection: 'Menu',
    settingsSection: 'Administration',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    toggleSidebar: 'Toggle sidebar',
    viewPublicPage: 'View public page',
    accountMenu: 'Account settings',
    themeMenuLabel: 'Color theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    platformAdministrator: 'Platform administrator',
    masjidAdministrator: 'Masjid administrator',
    activeMasjid: 'Active masjid',
  },
  footer: {
    aria: 'Site footer',
    masjidName: 'Masjid Al-Hidayah',
    switchMasjidAria: 'Change masjid (currently {{masjid}})',
    directions: 'Directions',
    directionsAria: 'Get directions to Masjid Al-Hidayah',
    directionsToAria: 'Get directions to {{masjid}}',
    install: 'Install',
    installAria: 'Install this app on your device',
    adminAria: 'Admin panel',
  },
  offline: {
    message: 'You are offline. Prayer times may not be up to date.',
  },
  overrides: {
    title: 'Overrides',
    refresh: 'Refresh',
    refreshAria: 'Refresh overrides',
    newOverride: '+ New Override',
    emptyTitle: 'No overrides yet.',
    emptyHint: 'Create your first override to adjust iqama times.',
    deleteConfirm: 'Are you sure you want to delete this override?',
    active: 'Active',
    inactive: 'Inactive',
    upcoming: 'Upcoming',
    activeUpcomingGroup: 'Active & upcoming',
    pastGroup: 'Past overrides ({{count}})',
    clampWarning:
      '⚠ Safety limits change this time on some days (minimum gap after Azan, or Fajr before sunrise).',
    edit: 'Edit',
    delete: 'Delete',
    editAria: 'Edit override for {{prayer}}',
    deleteAria: 'Delete override for {{prayer}}',
  },
  overrideForm: {
    newTitle: 'New Override',
    editTitle: 'Edit Override',
    prayer: 'Prayer',
    type: 'Type',
    fixed: 'Fixed',
    offset: 'Offset',
    timeLabel: 'Time (HH:mm)',
    offsetLabel: 'Offset (minutes)',
    stepHint:
      'Iqama times are on a 5-minute mark. The final time can be moved further to keep the safety rules (minimum gap after Azan, Fajr before sunrise). The schedule and the warning on this page show the real time.',
    startDate: 'Start Date',
    endDate: 'End Date',
    save: 'Save',
    offsetAria: 'Offset in minutes',
    minShort: 'min',
    errors: {
      time: 'Enter a valid time (HH:mm, e.g. 05:45)',
      startRequired: 'Start date is required',
      endRequired: 'End date is required',
      endBeforeStart: 'End date must be on or after start date',
      saveFailed: 'Save failed',
    },
  },
  schedule: {
    week: 'Week',
    selectWeek: 'Select week',
    current: 'current',
    conflict: 'Conflict',
    customizedAzan: 'Customized Azan time',
    noData: 'No schedule data available.',
  },
  ramadan: {
    pageTitle: 'Ramadan & Eid',
    pageSubtitle: 'Manage moon sighting, Eid prayer times, and Qiyam.',
    readOnlyNotice:
      'Managed centrally by platform. Moon-sighting month lengths are read-only for masjid administrators.',
    moonSighting: 'Moon Sighting',
    currentHijriMonth: 'Current Hijri month',
    monthLength: 'Month length',
    astronomical: 'Astronomical',
    astronomicalSub: 'default',
    days29: '29 Days',
    days29Sub: 'moon sighted',
    days30: '30 Days',
    days30Sub: 'complete',
    resetPrompt: 'Reset to astronomical calendar?',
    savedSuccess: 'Moon sighting saved successfully.',
    saveFailed: 'Failed to save. Please try again.',
    eidPrayerTimes: 'Eid Prayer Times',
    editTimes: 'Edit times',
    noPrayerTimes: 'No prayer times saved yet',
    prayerTimesAfterOverride:
      'Prayer times will be set once the moon-sighting override is submitted',
    qiyamTitle: 'Qiyam al-Layl',
    qiyamStartTime: 'Qiyam Start Time',
    qiyamStartAria: 'Qiyam start time',
    qiyamActiveNights: 'Active nights: 20th–29th Ramadan',
    qiyamNote:
      "Shown in the app as 'Qiyam' with start time only. Applies to all 10 nights — adjust each year when Ramadan begins.",
    qiyamSaved: 'Qiyam time saved successfully.',
    saveQiyam: 'Save Qiyam time',
    eidFitrName: 'Eid al-Fitr',
    eidAdhaName: 'Eid al-Adha',
    eidFitrWillFall: 'Eid al-Fitr will fall on {{date}}',
    eidAdhaWillFall: 'Eid al-Adha will fall on {{date}}',
    monthWillBeDays_one: 'Month will be {{count}} day',
    monthWillBeDays_two: 'Month will be {{count}} days',
    monthWillBeDays_few: 'Month will be {{count}} days',
    monthWillBeDays_many: 'Month will be {{count}} days',
    monthWillBeDays_other: 'Month will be {{count}} days',
  },
  sightingCard: {
    title: 'Moon Sighting',
    prompt:
      'Today is the 29th of <month>{{currentMonth}}</month>. Has the moon for <month>{{nextMonth}}</month> been sighted?',
    monthEndsToday: 'Yes, month ends today (29 days)',
    complete30Days: 'No, complete 30 days',
  },
  dateRange: {
    from: 'From',
    to: 'To',
  },
  masjidHeader: {
    mapLinkAria: 'Open Masjid Al-Hidayah in Google Maps',
  },
  widget: {
    loading: 'Loading',
    error: 'Prayer times could not be loaded.',
    footerAria: 'Widget footer',
    footerMessage: 'Get prayer times on your mobile:',
    azan: 'Azan',
    iqama: 'Iqama',
  },
  nextPrayerBanner: {
    nextPrayer: 'Next prayer',
    iqamaAt: 'Iqama at {{time}}',
    untilAzan: 'Time until azan',
    untilIqama: 'Time until iqama',
    iqamaInProgress: 'Iqama in progress',
  },
  eidMoonSighting: {
    title: 'Eid & Moon Sighting',
    todayHijri: 'Today (Hijri):',
    overrideStatus: 'Override status:',
    overrideSubmitted: 'Override submitted',
    noOverride: 'No override yet',
    savedRecords: 'Saved Eid Records',
    noPrayerTimes: 'No prayer times saved yet',
    edit: 'Edit',
    savedSuccess: 'Moon-sighting decision saved successfully.',
    submissionFailed: 'Submission failed. Please try again.',
  },
  installPrompt: {
    alreadyInstalled: 'App is already installed! You can find it on your home screen.',
  },
  api: {
    tooManyRequests: 'Too many requests. Wait a minute and try again.',
  },
  widgetLang: {
    switch: 'عربي',
    switchAria: 'Switch to Arabic',
  },
  validation: {
    required: 'Required',
    boolean: 'Must be on or off',
    number: 'Enter a number',
    integer: 'Enter a whole number',
    min: 'Must be {{min}} or more',
    max: 'Must be {{max}} or less',
    time: 'Enter a time (HH:mm)',
    option: 'Choose one of the options',
    list: 'Must be a list',
    minItems: 'Add at least {{min}}',
    maxItems: 'At most {{max}} allowed',
    invalidItem: 'Invalid item',
    invalidValue: 'Invalid value',
    unavailablePrayer: 'Not available for this prayer',
    ruleType: 'Choose a rule type',
  },
  eidCard: {
    preliminary: 'Preliminary times — subject to moon-sighting confirmation',
  },
  eidModal: {
    fitrTitle: 'Confirm Eid al-Fitr Prayers',
    adhaTitle: 'Confirm Eid al-Adha Prayers',
    fitrMessage:
      'Based on your selection, the 1st of Shawwal will be on {{date}}. Please confirm the prayer timings.',
    adhaMessage:
      'Based on your selection, Eid al-Adha (10th of Dhul-Hijjah) will be on {{date}}. Please confirm the prayer timings.',
    first: '1st Prayer',
    second: '2nd Prayer',
    firstAria: '1st Prayer time',
    secondAria: '2nd Prayer time',
    submitFailed: 'Submission failed. Please try again.',
    confirm: 'Confirm',
  },
  adhanConfig: {
    title: 'Adhan settings',
    subtitle: 'Review prayer calculation settings and seasonal periods.',
    readOnlyNotice:
      "Adhan calculation settings are centrally governed. To update your masjid's coordinates or timezone, go to Masjid Settings.",
    overview: 'Overview',
    periods: 'Periods',
    loadingAria: 'Loading Adhan configuration',
    unsavedChanges: 'Unsaved changes',
    discard: 'Discard',
    reviewAndSave: 'Review & save',
    configVersion: 'Config v{{version}}',
    lastUpdated: 'Last updated {{date}}',
    prayerOffsets: 'Prayer Azan offsets',
    noConfiguration: 'No configuration found. Please run the seed migration.',
    generalSettings: 'General settings',
    edit: 'Edit',
    timezone: 'Timezone',
    location: 'Location',
    method: 'Method',
    madhab: 'Madhab',
    highLatitude: 'High latitude',
    readOnly: '(read-only)',
    recommended: '(recommended)',
    savedToast: 'Settings saved. The public schedule has been updated.',
    previewFailed: 'Preview failed',
    saveFailed: 'Failed to save',
    editOffsetAria: 'Edit {{prayer}} Azan offset',
    customized: '✦ Customized',
    draft: '● Draft',
  },
  adhanPeriods: {
    title: 'Periods',
    add: '+ Add period',
    emptyTitle: 'No periods yet.',
    emptyHint:
      'Periods let you apply different settings for a date range, like Ramadan or summer months.',
    edit: 'Edit',
    delete: 'Delete',
    editAria: 'Edit period {{label}}',
    deleteAria: 'Delete period {{label}}',
    deleteConfirm: 'Delete period "{{label}}"? This cannot be undone.',
    statusActive: 'Active',
    statusUpcoming: 'Upcoming',
    statusPast: 'Past',
    noChanges: 'No changes',
    methodSummary: 'Method: {{method}}',
    highLatSummary: 'High lat: {{rule}}',
    deleteFailed: 'Failed to delete period',
  },
  adhanPeriodForm: {
    editTitle: 'Edit period',
    newTitle: 'New period',
    name: 'Period name',
    namePlaceholder: 'e.g. Ramadan 1447',
    startDate: 'Start date',
    endDate: 'End date',
    offsets: 'Prayer offsets (minutes)',
    min: 'min',
    saveChanges: 'Save changes',
    create: 'Create period',
    failed: 'Failed to save period',
  },
  adhanGeneral: {
    title: 'General settings',
    close: 'Close drawer',
    calculationMethod: 'Calculation method',
    fajrAngle: 'Fajr angle (°)',
    ishaAngle: 'Isha angle (°)',
    anglesRange: 'Angles must be between 1° and 30°',
    madhab: 'Madhab (Asr timing)',
    highLatitude: 'High latitude rule',
    recommended: '(recommended)',
    recommendedForLocation: '✓ Recommended for this location',
    advanced: 'Advanced settings',
    rounding: 'Rounding',
    cancel: 'Cancel',
    addToChanges: 'Add to changes',
  },
  adhanPrayerDrawer: {
    title: '{{prayer}} · Azan offset',
    close: 'Close drawer',
    azanOffset: 'Azan offset',
    noOffset: 'No offset',
    later: '+{{n}} min later',
    earlier: '{{n}} min earlier',
    min: 'min',
    valueAria: 'Offset value: {{label}}',
    sliderAria: 'Offset slider, {{label}}',
    decrease: 'Decrease offset by 1 minute',
    increase: 'Increase offset by 1 minute',
    reset: 'Reset to 0',
    largeWarning: '⚠️ Offset above 10 min is large. Please confirm this is intentional.',
    cancel: 'Cancel',
    addToChanges: 'Add to changes',
    ruleDhuhr:
      'Iqama is fixed at 12:45 / 13:45 (DST-aware) and is not affected by the Azan offset.',
    ruleAsr:
      'Iqama follows a Friday-anchored seasonal fixed schedule (each season starts on the first Friday of its month) and is not directly affected by the Azan offset.',
  },
  adhanReview: {
    title: 'Review changes',
    proposed: 'Proposed:',
    setting: 'Setting',
    before: 'Before',
    after: 'After',
    loadingPreview: 'Loading preview…',
    noChanges: 'No changes detected.',
    warnings: 'Warnings',
    understand: 'I understand this will change the prayer times shown to the community.',
    understandAria: 'I understand this changes times shown to the community',
    cancel: 'Cancel',
    apply: 'Apply to public schedule',
    calculationMethod: 'Calculation method',
    madhab: 'Madhab',
    highLatitude: 'High latitude rule',
    rounding: 'Rounding',
    prayerOffset: '{{prayer}} offset',
    shafaq: 'Shafaq: {{value}}',
  },
  methods: {
    NorthAmerica: 'ISNA (North America)',
    MuslimWorldLeague: 'Muslim World League',
    Egyptian: 'Egyptian General Survey',
    Karachi: 'Karachi (Pakistan)',
    UmmAlQura: 'Umm al-Qura (Makkah)',
    Dubai: 'Dubai',
    MoonsightingCommittee: 'Moonsighting Committee',
    Kuwait: 'Kuwait',
    Qatar: 'Qatar',
    Singapore: 'Singapore (MUIS)',
    Tehran: 'Tehran',
    Turkey: 'Turkey (Diyanet)',
    Other: 'Custom',
  },
  highLat: {
    MiddleOfTheNight: 'Middle of the night',
    SeventhOfTheNight: 'Seventh of the night',
    TwilightAngle: 'Twilight angle',
  },
  madhabLabels: {
    shafi: "Shafi'i (earlier Asr)",
    hanafi: 'Hanafi (later Asr)',
  },
  roundingLabels: {
    Nearest: 'Round to nearest minute',
    Up: 'Always round up',
    None: 'No rounding',
  },
  shafaqLabels: {
    General: 'General',
    Ahmer: 'Ahmer (red twilight)',
    Abyad: 'Abyad (white twilight)',
  },
  ruleEditor: {
    choose: 'Choose…',
    remove: 'Remove',
    add: '+ Add',
    removeAria: 'Remove {{label}} {{index}}',
    itemAria: '{{label}} {{index}}',
    range: '{{min}} to {{max}}',
    emptyGroup: 'Set at least one value, or turn it off',
    sheetTitle: '{{prayer}} · Iqama rule',
    catalog: {
      rounding: 'Rounding',
      limits: 'Limits',
      minAfterAzan: 'At least this many minutes after Azan',
      latestBeforeSunrise: 'At most this many minutes before sunrise',
      iqamaBeforeSunrise: 'Iqama at least this many minutes before sunrise',
      direction: 'Direction',
      roundUp: 'Round up',
      roundDown: 'Round down',
      roundNearest: 'Round to nearest',
      multipleMinutes: 'To a multiple of (minutes)',
      minutes5: '5 minutes',
      minutes10: '10 minutes',
      minutes15: '15 minutes',
      minutes30: '30 minutes',
      minutes60: '60 minutes',
      weekdayAdjustment: 'Weekday adjustment',
      weekdayAdjustmentNote:
        'Minutes added on that weekday, e.g. FRI -5. Leave a weekday empty for no change.',
      weekdaySun: 'SUN',
      weekdayMon: 'MON',
      weekdayTue: 'TUE',
      weekdayWed: 'WED',
      weekdayThu: 'THU',
      weekdayFri: 'FRI',
      weekdaySat: 'SAT',
      weeklyLock: 'Hold for the Friday to Thursday week',
      offsetMinutes: 'Minutes after Azan',
      fixedClockTime: 'Fixed clock time',
      time: 'Time',
      scaledGap: 'Gap that scales with Azan time',
      scaledGapNote:
        'Azan times must be strictly increasing; the gap is held flat before the first and after the last point.',
      points: 'Points',
      whenAzanAt: 'When Azan is at',
      gapAfterAzan: 'Gap after Azan (minutes)',
      seasonalFixedTimes: 'Seasonal fixed times',
      seasonalNote:
        'Repeats every year; the last segment wraps over New Year. Start dates must be unique.',
      segments: 'Segments',
      startsOn: 'Starts on',
      calendarDate: 'A calendar date',
      firstFriday: 'The first Friday of a month',
      monthNumber: 'Month (1 = January)',
      dayOfMonth: 'Day of month',
      validDayInMonth: 'Must exist in the chosen month (February allows 29).',
      iqamaTime: 'Iqama time',
    },
    ruleType: 'Rule type',
    modifiers: 'Modifiers',
    next7Days: 'Next 7 days (Azan → Iqama)',
    loadingPreview: 'Loading preview…',
    previewRateLimited: 'Preview is temporarily rate limited.',
    adjusted: '⚠ Adjusted',
    movedBySafety: 'Moved by safety rules',
    fillRed: 'Fill in the fields marked in red',
    iqamaRule: 'Iqama rule',
    close: 'Close',
    cancel: 'Cancel',
    addToChanges: 'Add to changes',
  },
  ruleDescribe: {
    min: 'min',
    atAzan: 'At Azan',
    azan: 'Azan {{offset}}',
    fixed: 'Fixed at {{time}}',
    scaled: 'Gap after Azan scales from {{min}} to {{max}} min',
    seasonal_one: 'Seasonal fixed times ({{count}} period)',
    seasonal_two: 'Seasonal fixed times ({{count}} periods)',
    seasonal_few: 'Seasonal fixed times ({{count}} periods)',
    seasonal_many: 'Seasonal fixed times ({{count}} periods)',
    seasonal_other: 'Seasonal fixed times ({{count}} periods)',
    roundUp: 'rounded up to the next {{step}}',
    roundDown: 'rounded down to the previous {{step}}',
    roundNearest: 'rounded to the nearest {{step}}',
    minAfterAzan: 'at least {{n}} min after Azan',
    minBeforeSunrise: 'at least {{n}} min before sunrise',
    weeklyLock: 'held Friday to Thursday',
  },
  events: {
    newYear: '🗓️ Hijri New Year',
    ashura: '🤲 Day of Ashura',
    isra: "🕌 Isra' and Mi'raj",
    ramadan: '🌙 Ramadan Mubarak',
    eidFitr: '🌙 Eid al-Fitr Mubarak',
    hajj: '🕋 Hajj Season',
    arafah: '🤲 Day of Arafah',
    eidAdha: '🐑 Eid al-Adha Mubarak',
  },
  hero: {
    azanIn: 'AZAN IN',
    eidPrayerIn: 'EID PRAYER IN',
    sunriseIn: 'SUNRISE IN',
    nextPrayer: 'NEXT PRAYER',
    timeUntilIqama: 'TIME UNTIL IQAMA',
    allComplete: 'All prayers complete',
    at: '{{prayer}} · at {{time}}',
    iqamaAt: '{{prayer}} · Iqama at {{time}}',
    azanAt: '{{prayer}} · Azan at {{time}}',
    aria: 'Prayer hero banner',
  },
  prayerTable: {
    today: 'Today',
    tomorrow: 'Tomorrow',
    loadingTomorrow: 'Loading tomorrow…',
    loadingAria: 'Loading',
  },
  rules: {
    unsavedChanges: 'Unsaved changes',
    newlyMoved: 'will be moved by safety rules',
    understandFajr: 'I understand Fajr will be less than {{min}} min before sunrise on these days',
    title: 'Iqama rules',
    loadingAria: 'Loading Iqama rules',
    discard: 'Discard',
    reviewAndSave: 'Review & save',
    edited: 'Edited',
    noRules:
      'No rules are saved on the engine yet, so there is nothing to edit. Seed the engine first.',
    invalid:
      'Version {{version}} is stored but invalid ({{error}}). Editing is off until it is fixed on the engine.',
    buildOn: 'Building on version {{version}} (effective {{date}}).',
    saved: 'Rules saved and published.',
    publicScheduleNote: 'The public schedule uses these rules.',
    reloadFailed: 'Unable to load the latest rules.',
    review: {
      save: 'Save rules',
      reason: 'Reason for change',
      reasonOptional: '(optional)',
      title: 'Review changes',
      effectiveFrom: 'Effective from',
      upcomingFridays: 'Upcoming Fridays',
      fridayShort: 'Fri {{date}}',
      fridayError: '{{prayers}} can only change on a Friday. Pick a Friday.',
      checking: 'Checking the next 365 days…',
      noTimeChanges: 'No time changes',
      changesEveryDay: 'Changes every day',
      changesOn_one: 'Changes on {{count}} day',
      changesOn_other: 'Changes on {{count}} days',
      newlyMovedWarning_one: '⚠ {{count}} day will be moved by safety rules',
      newlyMovedWarning_other: '⚠ {{count}} days will be moved by safety rules',
      conflictTitle_one: 'Fajr will be too close to sunrise on {{count}} day',
      conflictTitle_other: 'Fajr will be too close to sunrise on {{count}} days',
      conflictListed: '(first {{m}} listed)',
      conflictLine: '{{date}}: iqama {{iqama}}, sunrise {{sunrise}}',
      understandLabel: 'I understand this will change the prayer times shown to the community.',
      understandAria: 'I understand this changes times shown to the community',
      staleNotice:
        'The rules changed on the engine since you opened this page. Reload to see the latest rules. Your edits are kept and applied on top of them.',
      reloadLatest: 'Reload latest rules',
      details: 'Details',
      daysChanged_one: '{{count}} day changed (of {{total}})',
      daysChanged_other: '{{count}} days changed (of {{total}})',
      daysMoved_one: '{{count}} day moved by safety rules',
      daysMoved_other: '{{count}} days moved by safety rules',
      movedSummary: 'Moved by safety rules: {{already}} already today, {{n}} new from this change.',
      tablePrayer: 'Prayer',
      tableChanged: 'Changed',
      tableMoved: 'Moved by safety rules',
      firstChanged: 'First changed:',
      firstNewlyMoved: 'First newly moved:',
      firstMoved: 'First moved by safety rules:',
      cancel: 'Cancel',
      saving: 'Saving…',
    },
    guardrails: {
      title: 'Always applied',
      minGap: 'Iqama is never earlier than {{min}} min after Azan (all prayers, overrides too).',
      fajrLimit: 'Fajr iqama is normally at least {{min}} min before sunrise.',
      fajrConflict:
        'If that clashes with the {{min}}-min minimum, the minimum wins, the day is flagged as a conflict, and you must acknowledge it before saving.',
      step: 'Every iqama lands on a {{min}}-minute mark (e.g. 9:04 becomes 9:{{example}}).',
      fridayStart: 'Rule changes for {{prayers}} must start on a Friday.',
      anyDay: '{{prayers}} can start any day.',
      footnote: 'These cannot be changed here. Times they move are marked “adjusted”.',
    },
    versions: {
      aria: 'Rule versions',
      editingOn: 'Editing on top of version {{version}} (effective {{date}}).',
      upcomingNote: 'Prayers you do not edit keep the rules of the scheduled versions below.',
      inForce: 'In force today',
      scheduled: 'Scheduled',
      history: 'Version history ({{n}})',
      version: 'Version {{id}}',
      from: 'from {{date}}',
      saved: 'Saved {{date}}',
    },
    notices: {
      overlaps: '{{prayer}} was changed by another save: your version is kept, review it.',
      useSaved: 'Use the saved version instead',
      useSavedAria: 'Use the saved version instead for {{prayer}}',
      dateMoved:
        'The effective date moved to {{date}}, because the newest version starts later than the date you chose.',
    },
    errors: {
      saveFailed: 'Failed to save',
    },
  },

  onboarding: {
    eyebrow: 'Get started',
    title: 'Set up your masjid',
    description:
      'Add your masjid details to create its prayer-time workspace. New masjids may require platform approval before public schedules become active.',
    name: 'Masjid name',
    slug: 'Public URL slug',
    slugHint: 'Lowercase letters, numbers and hyphens only.',
    address: 'Street address',
    lookingUp: 'Looking up…',
    findCoordinates: 'Find coordinates',
    latitude: 'Latitude',
    longitude: 'Longitude',
    timezone: 'IANA timezone',
    themeColor: 'Theme color',
    submitting: 'Creating workspace…',
    submit: 'Create masjid workspace',
    submitFailed: 'Unable to submit your request.',
    signOut: 'Sign out',
    requestTitle: 'Request masjid access',
    requestDescription:
      'Choose your masjid and tell the platform administrator who you are so they can approve your account and assign your role.',
    chooseMasjid: 'Choose a masjid',
    chooseMasjidPlaceholder: 'Select a masjid…',
    otherMasjidOption: 'Other (my masjid is not listed)',
    otherMasjidName: 'Masjid name',
    otherMasjidPlaceholder: 'Enter your masjid name and city',
    whoAreYou: 'Short message — who are you?',
    whoAreYouPlaceholder:
      'Share your name, your role at the masjid (e.g., Imam, board member, prayer-time volunteer), and how we can verify you.',
    whoAreYouHint: 'At least 10 characters (max 500).',
    submitRequest: 'Submit access request',
    submittingRequest: 'Submitting request…',
    pendingTitle: 'Access request pending approval',
    pendingDescription:
      'Your request has been sent to the platform administrator. Once approved and assigned to your masjid, you will have full access.',
    rejectedTitle: 'Access request was not approved',
    rejectedDescription: 'You can update your message or masjid selection below and submit again.',
    requestedMasjidLabel: 'Requested masjid',
    yourMessageLabel: 'Your message',
    checkStatus: 'Check approval status',
    checkingStatus: 'Checking…',
    stillPending: 'Your request is still awaiting administrator approval.',
    editRequest: 'Update request',
    loadingMasjids: 'Loading masjids…',
    howToLink: 'Need help getting started? View the Admin How-To Guide',
  },
  auth: {
    googleSignupDisabled:
      'Google sign-up is not enabled for new accounts. Ask your platform administrator for access.',
    googleFallback: 'Google sign-in could not load. Use your email and password instead.',
    googleCredentialMissing: 'Google did not return a sign-in credential.',
    googleLoading: 'Loading Google sign-in…',
    permissionDenied: 'You do not have permission to view this section.',
    signInWithAccount: 'or sign in with your account',
  },
  masjidStatus: {
    pendingTitle: 'Awaiting platform approval',
    pendingDescription:
      'Your masjid workspace is ready for configuration, but public schedules and API credentials remain inactive until a platform administrator approves it.',
    suspendedTitle: 'Masjid workspace suspended',
    suspendedDescription:
      'This workspace is read-only while it is suspended. Contact the platform administrator if you believe this is a mistake.',
    active: 'Active',
    pending: 'Pending approval',
    suspended: 'Deactivated',
    approve: 'Approve',
    suspend: 'Deactivate',
    activate: 'Activate',
    unpublish: 'Unpublish',
    filterLabel: 'Filter by status',
    filterAll: 'All statuses',
  },
  logo: {
    title: 'Masjid logo',
    description: 'Upload a PNG, JPEG or WebP image. The engine optimizes it before storage.',
    choose: 'Choose image',
    upload: 'Upload logo',
    remove: 'Remove logo',
    cancel: 'Cancel',
    uploading: 'Uploading…',
    removing: 'Removing…',
    invalidType: 'Choose a PNG, JPEG or WebP image.',
    tooLarge: 'The image must be 2 MB or smaller.',
    uploadFailed: 'Unable to upload the logo.',
    removeConfirm: 'Remove the current masjid logo?',
    uploaded: 'Logo updated.',
    removed: 'Logo removed.',
  },
  mcpSetup: {
    title: 'Claude Remote MCP',
    subtitle:
      'Connect Claude Code or Claude Desktop to inspect schedules and manage Masjid al-Hidayah rules, overrides, Qiyam, and Eid times.',
    statusReady: 'Token configured & ready',
    statusUnconfigured: 'Token not configured',
    statusTooShort: 'Token too short (min {{min}} chars)',
    statusMatchesAdmin: 'Token must differ from ADMIN_PASSWORD',
    statusHelpUnconfigured:
      'Set MCP_SUPERADMIN_TOKEN in the iqama-engine server environment and restart the server before connecting Claude.',
    statusHelpTooShort:
      'Update MCP_SUPERADMIN_TOKEN on the server to at least {{min}} characters and restart.',
    statusHelpMatchesAdmin:
      'MCP_SUPERADMIN_TOKEN currently matches ADMIN_PASSWORD. Set a separate secret token and restart the server.',
    statusHelpReady:
      'The Remote MCP endpoint is active. Use your server MCP_SUPERADMIN_TOKEN value when adding the connector in Claude.',
    endpointLabel: 'MCP Endpoint URL',
    transportLabel: 'Transport',
    rateLimitLabel: 'Admin rate limit',
    rateLimitValue: '{{limit}} req/min',
    writeScopeLabel: 'Write scope',
    copy: 'Copy',
    copied: 'Copied',
    step1Title: '1. Generate & set the server token',
    step1Body:
      'Run this command to generate a 64-character token, set it as {{envVar}} in iqama-engine, and restart the API server. Never reuse ADMIN_PASSWORD or share this token outside superadmin devices.',
    step2Title: '2. Connect Claude',
    step2Body:
      'Choose either Claude Code (native HTTP transport) or Claude Desktop (via mcp-remote bridge). Replace <MCP_SUPERADMIN_TOKEN> with the secret configured on the server.',
    claudeCodeTab: 'Claude Code CLI',
    claudeDesktopTab: 'Claude Desktop (claude_desktop_config.json)',
    step3Title: '3. Create the Claude Project instructions',
    projectInstructionsTitle: 'Project instructions',
    step3Body:
      'Create a Claude Project named "{{name}}" and paste these instructions so chats stay focused on Masjid al-Hidayah conventions.',
    step4Title: '4. How to use it safely',
    safetyBullets: {
      preview:
        'Claude always inspects current live times and shows a Proposed Change Markdown table with 12-hour times before changing anything.',
      confirm:
        'Every write requires your explicit "Yes" or "Confirm" reply in chat, then immediately displays a Published & Verified live schedule table.',
      scope:
        'Read tools can inspect any masjid; all write tools are strictly pinned to Masjid al-Hidayah (ID 1), except platform-wide Hijri moon-sighting overrides.',
      audit:
        'Every MCP mutation is recorded in the AuditLog under MCP_SUPERADMIN and clears the affected schedule cache automatically.',
    },
    promptsTitle: 'Built-in starter prompts',
    readToolsTitle: 'Read & preview tools ({{count}})',
    writeToolsTitle: 'Guarded write tools ({{count}})',
    loadFailed: 'Unable to load MCP setup status from the engine.',
  },
  apiDocs: {
    eyebrow: 'DEVELOPER REFERENCE',
    title: 'API Documentation',
    intro:
      'Integrate partner masjids with the Iqama Engine and manage platform-level integrations.',
    base: 'API base URL',
    baseHint: 'All paths below are relative to your deployed Iqama Engine origin.',
    copyBaseUrl: 'Copy API base URL',
    copyCurl: 'Copy curl example',
    copy: 'Copy',
    copied: 'Copied',
    partnerTitle: 'Partner masjid integrations',
    partnerDesc:
      'Use a masjid-specific API key for display/read integrations. These credentials are intended for server-to-server clients and do not grant admin access.',
    keyTitle: 'API credentials',
    keyDesc:
      'A platform administrator issues a key from the Platform page. Keys are hashed at rest and the full value is shown only once when created or rotated.',
    header:
      'Send the key in the x-api-key header. Never embed it in a public browser app, Git repository, or VITE_* environment variable.',
    scopes: 'Currently available scopes',
    scheduleScope:
      'schedule:read — Read the prayer and iqama schedule for the masjid assigned to the credential.',
    hijriScope: 'hijri:read — Read the Hijri calendar data exposed to partner integrations.',
    schedule: 'Read the partner schedule',
    scheduleDesc: 'Documented partner schedule endpoint using a read-only partner credential.',
    partnerScheduleEndpoint: 'Partner schedule read; requires x-api-key with schedule:read.',
    example: 'curl example',
    adminTitle: 'Admin portal sessions',
    adminDesc:
      'Partner administrators and platform administrators use a browser session, not a display API key. The engine resolves the masjid, role, and permissions from the authenticated session.',
    auth: 'Authentication and sessions',
    login: 'Sign in and establish HttpOnly session and CSRF cookies.',
    me: 'Restore the current account, role, and masjid context.',
    logout: 'End the current session.',
    csrf: 'Mutating requests send browser credentials and the x-csrf-token header. Configure CORS for the exact UI origin; do not use a wildcard origin with cookie sessions.',
    partnerAdmin: 'Partner masjid administration endpoints',
    partnerAdminDesc:
      'These routes use the signed-in masjid administrator session. The engine derives tenant scope from the account; do not supply a masjidId to override it.',
    profile: 'Read and update the current masjid profile and location.',
    staff: 'Manage users and roles within the masjid, subject to account permissions.',
    logo: 'Upload or remove the masjid logo.',
    platformTitle: 'Platform superadmin endpoints',
    platformDesc:
      'These operations require the PLATFORM_ADMIN role. Platform administrators provision masjids, manage admin accounts, and issue or revoke integration credentials.',
    list: 'List masjids.',
    create: 'Create a masjid, its initial administrator, and an initial display credential.',
    update: 'Update masjid details or status.',
    admins: 'Manage administrator accounts for a masjid.',
    credentials: 'Issue a new read-only masjid credential. The complete key is returned once.',
    revoke: 'Revoke an integration credential.',
    selected:
      'When a platform administrator calls /partner/admin routes for a selected masjid, the UI sends x-masjid-id for that context. This header is not a substitute for backend permission checks.',
    rolesTitle: 'Roles and permissions',
    platformRole:
      'PLATFORM_ADMIN: manage all masjids, central governance, and integration credentials.',
    ownerRole: 'MASJID_OWNER: manage one masjid, including staff and permitted API credentials.',
    adminRole: 'MASJID_ADMIN: manage operational settings and the masjid profile.',
    editorRole: 'MASJID_EDITOR: limited editing permissions.',
    pendingRole: 'PENDING_USER: no permissions until approved and assigned a role.',
    securityTitle: 'Security essentials',
    security1:
      'Never use a display API key to access admin endpoints, or an admin session as a public display credential.',
    security2:
      'Do not trust a client-supplied masjidId. The engine derives tenant scope from the session or API credential record.',
    security3:
      'Do not share a key after creation. Store it in a secrets manager and rotate it immediately if exposure is suspected.',
    security4:
      'Hiding UI controls is not authorization. The engine enforces permissions and tenant scope on every request.',
    errorsTitle: 'Responses and errors',
    errors:
      'Handle 400 for invalid input, 401 for missing or invalid authentication, 403 for insufficient permissions or tenant scope, 404 for missing resources, 429 for rate limits, and 5xx for server errors. Inspect the response body for the specific error code.',
    noteTitle: 'Compatibility notes',
    note: 'This guide documents the current multi-masjid contract described by the engine and UI. Legacy public display endpoints remain bound to the initial tenant for backward compatibility. Do not treat legacy /api/v1/admin routes as a replacement for partner routes or session-based administration.',
    agentDocTitle: 'AI agent skill & steering file',
    agentDocDesc:
      'Download or copy a ready-to-use Markdown guide pre-filled with your API base URL so coding agents (Claude Code, Codex, Antigravity, Cursor, Kiro) follow the exact Iqama Engine contract and security rules.',
    agentDocTablistAria: 'Agent documentation format',
    agentDocSkillTab: 'Agent Skill (SKILL.md)',
    agentDocSteeringTab: 'Steering file (.md)',
    agentDocSkillHint:
      'Save as .agents/skills/iqama-engine-api/SKILL.md or .claude/skills/iqama-engine-api/SKILL.md.',
    agentDocSteeringHint:
      'Save in .kiro/steering/iqama-api-steering.md, .cursor/rules/, or merge into AGENTS.md / CLAUDE.md.',
    agentDocDownload: 'Download {{filename}}',
    agentDocCopyAria: 'Copy {{filename}}',
    agentDocShowPreview: 'Preview Markdown',
    agentDocHidePreview: 'Hide preview',
  },
  masjidSwitcher: {
    title: 'Select Masjid',
    closeAria: 'Close masjid selector',
    searchPlaceholder: 'Search by masjid name or location…',
    searchAria: 'Search masjids',
    nearest: 'Nearest',
    selected: 'Selected',
    locating: 'Finding nearest masjid…',
    locationDenied: 'Location access off — showing all masjids.',
    distanceKm: '{{value}} km',
    distanceM: '{{value}} m',
    loading: 'Loading masjids…',
    loadFailed: 'Could not load the masjid list.',
    empty: 'No masjids match your search.',
    notFoundTitle: 'Masjid not found',
    notFoundBody: 'We could not find an active masjid for "{{slug}}".',
    chooseAnother: 'Choose a masjid',
    goToDefault: 'Go to default masjid',
  },
  masjidOnboarding: {
    ctaButton: '+ Onboard your masjid',
    formTitle: 'Onboard your masjid',
    masjidNamePlaceholder: 'Masjid name',
    addressPlaceholder: 'Address',
    adminEmailPlaceholder: 'Admin email',
    submitError: 'Could not submit your request. Please try again.',
    submitting: 'Submitting…',
    submitButton: 'Submit request',
    successTitle: 'Request submitted',
    successBody:
      'Our platform team will review your request. No masjid or admin account has been created yet.',
    done: 'Done',
    panelTitle: 'Masjid onboarding requests',
    panelSubtitle: 'Review requests before manually provisioning a masjid.',
    pendingBadge: '{{count}} pending',
    loadError: 'Unable to load onboarding requests.',
    updateError: 'Unable to update request.',
    loading: 'Loading requests…',
    empty: 'No onboarding requests yet.',
    statusPending: 'Awaiting review',
    statusReviewed: 'Reviewed',
    markReviewed: 'Mark reviewed',
  },
  notifications: {
    ariaLabel: 'Notifications',
    ariaLabelUnread: 'Notifications, {{count}} unread',
    title: 'Notifications',
    markAllRead: 'Mark all read',
    loading: 'Loading notifications…',
    empty: "You're all caught up.",
    actionFailed: 'Notifications could not be updated. Please try again.',
  },
  mcpAuthorize: {
    eyebrow: 'Claude Remote MCP',
    title: 'Connect Claude to Iqama',
    verifying: 'Verifying connection request…',
    pendingTitle: 'Account approval required',
    pendingBody:
      'You are signed in as {{email}}, which is currently pending administrator approval and cannot authorize Claude MCP yet.',
    forbiddenError:
      'You do not have permission to authorize this connection. Your masjid may be suspended or your account is not eligible.',
    invalidRequest: 'This Claude connection request is invalid or has expired.',
    approveFailed: 'Unable to approve Claude connection.',
    partnerConsentIntro:
      'Authorize {{clientName}} ({{origin}}) to view and adjust non-destructive prayer settings for {{masjidName}} using your account {{email}}.',
    superadminConsentIntro:
      '{{clientName}} ({{origin}}) is requesting permission to connect using your Super Admin account {{email}}.',
    partnerScopeTitle: 'Scope & permissions for {{masjidName}}:',
    partnerScopeBullets: {
      masjidOnly: 'Scoped strictly to {{masjidName}} only.',
      prayerSettings:
        'View and adjust non-destructive prayer settings (schedules, rules, overrides, Qiyam, and Eid times).',
      previewConfirm: 'Preview proposed changes and wait for your confirmation before saving.',
      excluded:
        'No access to other masjids, staff or invites, API keys, logos, or moon-sighting overrides.',
    },
    superadminScopeTitle: 'This allows Claude to:',
    superadminScopeBullets: {
      read: 'Read live Azan and Iqama schedules, rules, overrides, Qiyam, and Eid times.',
      preview: 'Preview proposed prayer-time changes before anything is published.',
      publish: 'Publish schedule updates for {{masjidName}} after you confirm in chat.',
    },
    approveButton: 'Approve & Connect Claude',
    approvingButton: 'Connecting…',
    cancelButton: 'Cancel',
  },
  partnerMcp: {
    title: 'Claude Remote MCP',
    subtitle:
      'Connect Claude to {{masjidName}} using OAuth 2.1 to inspect schedules and manage prayer settings in plain language.',
    pendingApprovalTitle: 'Masjid awaiting approval',
    pendingApprovalBody:
      'Your masjid is currently pending approval. You can still connect Claude now to configure draft prayer schedules while awaiting approval.',
    connectorTitle: '1. Connect with OAuth 2.1 Connector URL',
    connectorBody:
      'No static token is required. Claude signs you in securely with your masjid admin account.',
    connectorSteps: {
      webMobile:
        'Claude.ai (Web & Mobile): Open Settings → Connectors → Add custom connector, paste this URL, and sign in.',
      desktop:
        'Claude Desktop: Open Settings → Connectors → Add custom connector, paste this URL, and complete the browser sign-in.',
      oauthNote: 'Auth method: {{authMethod}} · Scope: {{scope}}',
    },
    copyConnectorAria: 'Copy OAuth 2.1 Connector URL',
    claudeCodeTitle: '2. Connect with Claude Code CLI',
    claudeCodeBody:
      'Run this command in your terminal to add the remote MCP server to Claude Code:',
    copyClaudeCodeAria: 'Copy Claude Code command',
    projectTitle: '3. Claude Project Instructions',
    projectBody:
      'Create a Claude Project named "{{name}}" and paste these instructions so Claude follows {{masjidName}} conventions.',
    projectNameLabel: 'Project name: {{name}}',
    copyProjectPromptAria: 'Copy Claude Project system prompt',
    promptsTitle: 'Starter prompts',
    toolsTitle: 'Available tools for your role',
    readToolsTitle: 'Read & preview tools ({{count}})',
    writeToolsTitle: 'Write tools ({{count}})',
    noWriteTools: 'Your role has read-only MCP access (no write tools available).',
    loadFailed: 'Unable to load Partner MCP setup from the engine.',
    scopeLabel: 'Scope',
    authMethodLabel: 'Authentication',
    rateLimitLabel: 'Rate limit',
  },
  mcpConnections: {
    title: 'Connected MCP Sessions',
    subtitle: 'Active Claude OAuth 2.1 sessions authorized under your account.',
    loading: 'Loading connected sessions…',
    empty: 'No active Claude MCP sessions connected.',
    loadFailed: 'Unable to load connected MCP sessions.',
    revokeButton: 'Disconnect / Revoke',
    revokingButton: 'Disconnecting…',
    revokeFailed: 'Unable to disconnect MCP session.',
    createdLabel: 'Connected',
    lastUsedLabel: 'Last used',
    lastUsedNever: 'Never',
    expiresLabel: 'Expires',
  },
  masjidLinks: {
    title: 'Public links & embed',
    subtitle:
      'Share your prayer times page, run the widget on a masjid TV, or embed it on your website.',
    publicPageLabel: 'Public prayer page',
    publicPageHint: 'Share with your community or add to phone home screens.',
    widgetLabel: 'TV & website widget',
    widgetHint: 'Non-interactive full-screen display that auto-refreshes and retries if offline.',
    embedLabel: 'Website embed code',
    embedHint: 'Paste into a Custom HTML block (WordPress, Wix, Squarespace).',
    openLink: 'Open',
    copyPublicAria: 'Copy public prayer page URL',
    copyWidgetAria: 'Copy TV and website widget URL',
    copyEmbedAria: 'Copy website iframe embed code',
    inactiveWarningPending:
      'This masjid is pending approval. Public links will go live once approved.',
    inactiveWarningSuspended: 'This masjid is currently suspended. Public links are not live.',
    tipsSummary: 'Quick setup tips (Website, TV & Phone)',
    tipWebsite: 'Website: paste the embed code into a Custom HTML block on your homepage.',
    tipTv: 'Masjid TV: open the widget URL in full-screen/kiosk mode — it updates automatically.',
    tipPhone: 'Mobile: open the public page and choose "Add to Home Screen".',
  },
  adminHelp: {
    breadcrumb: 'Admin / Help',
    title: 'Admin Help',
    subtitle: 'Short guide to setting up and managing your masjid prayer times.',
    quickStartTitle: 'Quick start',
    step1Title: '1. Check masjid profile',
    step1Body:
      'Verify address, coordinates, timezone, and logo. Coordinates and timezone drive daily Azan times.',
    step1Link: 'Masjid settings',
    step2Title: '2. Set Iqama rules',
    step2Body:
      'Configure recurring Iqama rules and Jumuah times. Review the preview before saving.',
    step2Link: 'Iqama rules',
    step3Title: '3. Verify the schedule',
    step3Body: 'Check the upcoming week to confirm every Azan and Iqama time looks right.',
    step3Link: 'Weekly view',
    step4Title: '4. Publish links & TV widget',
    step4Body: 'Copy your public page URL, TV widget URL, or website embed code.',
    step4Link: 'Public links & embed',
    sectionsTitle: 'Key concepts',
    rulesVsOverridesTitle: 'Rules vs. Overrides',
    rulesVsOverridesBody:
      'Use Iqama Rules for your regular schedule (fixed times, offsets, or Jumuah). Use Overrides for one-off date exceptions.',
    weeklyViewTitle: 'Weekly View',
    weeklyViewBody:
      'Shows the exact schedule visitors will see for any date range, including active overrides.',
    ramadanEidTitle: 'Ramadan & Eid',
    ramadanEidBody:
      'Confirm Hijri month sightings, set Eid prayer times, and configure Qiyam during Ramadan.',
    staffTitle: 'Users & Roles',
    staffBody:
      'Owners and Admins manage settings and staff; Editors can update Iqama schedules and overrides.',
    tvAndEmbedTitle: 'Display & troubleshooting',
    tvTitle: 'Masjid TV display',
    tvBody:
      'Open /widget/<your-slug> in full-screen/kiosk mode. It refreshes automatically and retries every 30s if Wi-Fi drops.',
    embedTitle: 'Website embed',
    embedBody:
      'Copy the iframe snippet from Masjid settings into a Custom HTML block on WordPress, Wix, or Squarespace.',
    wrongTimesTitle: 'Prayer times look off?',
    wrongTimesBody:
      'Check Latitude, Longitude, and IANA Timezone (e.g. America/Vancouver) in Masjid settings.',
    howToBannerTitle: 'New partner masjid?',
    howToBannerBody: 'View the step-by-step visual guide with screenshots and a printable PDF.',
    howToBannerLink: 'Open Admin How-To Guide',
  },
  signup: {
    progressAria: 'Signup progress',
    stepAccount: 'Account',
    stepMasjid: 'Masjid',
    stepApproval: 'Approval',
    accountTitle: 'Request access',
    accountSubtitle:
      'Create an account to join an existing masjid team or register a new masjid on Iqama.',
    orEmail: 'Or continue with email',
    fullNameLabel: 'Full name',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    creatingAccount: 'Creating account…',
    continueButton: 'Continue',
    emailRegisterUnavailable:
      'Email registration is not enabled on this server yet. Please use Google Sign-In or contact admin@theisbc.ca.',
    registerFailed: 'Unable to create your account. Please try again.',
    verifyTitle: 'Verify your email',
    verifySubtitle:
      'We sent a verification code from {{sender}} to {{email}}. Enter the code below to continue.',
    verifyCodeLabel: 'Verification code',
    verifyCodePlaceholder: '123456',
    verifyButton: 'Verify email',
    verifying: 'Verifying…',
    verifyFailed: 'Invalid or expired verification code. Please try again.',
    resendCode: 'Resend code',
    resendCooldown: 'Resend in {{seconds}}s',
    resendSent: 'A new verification code was sent to {{email}}.',
    resendFailed: 'Unable to resend verification code.',
    masjidTitle: 'Associate your masjid',
    masjidSubtitle:
      'Select your masjid from the list, or register a new masjid for platform manager approval.',
    masjidModeAria: 'Masjid association mode',
    joinExistingTab: 'Join existing masjid',
    registerNewTab: 'Register a new masjid',
    logoLabel: 'Masjid logo (optional)',
    masjidNameLabel: 'Name',
    slugLabel: 'Slug',
    publicUrlLabel: 'Public page URL',
    editUrl: 'Edit URL',
    hideUrlEditor: 'Done',
    customUrlLabel: 'Custom page URL',
    uploadLogoButton: 'Choose a logo',
    changeLogoButton: 'Change logo',
    logoHint: 'PNG, JPEG or WebP, up to 2 MB.',
    locationDetailsTitle: 'Location details (auto-detected)',
    whatHappensNextTitle: 'What happens next',
    nextStepReview: 'Our team reviews your masjid request.',
    nextStepEmail: 'We email you when your request is approved.',
    nextStepSetup: 'Sign in to finish setup and share your display.',
    howToLink: 'Open the admin how-to guide',
    addressLabel: 'Address',
    findCoordinates: 'Find coordinates',
    findingCoordinates: 'Finding…',
    coordinatesMatched: 'Coordinates updated from: {{name}}',
    latitudeLabel: 'Latitude',
    longitudeLabel: 'Longitude',
    timezoneLabel: 'Timezone',
    customTimezoneOption: 'Custom IANA timezone…',
    customTimezoneLabel: 'Custom IANA timezone',
    themeColorLabel: 'Theme color',
    autoFromLogo: 'Auto from logo',
    submittingMasjid: 'Submitting masjid…',
    submitMasjidButton: 'Submit masjid for approval',
    masjidSubmitFailed: 'Unable to submit masjid registration. Please try again.',
    pendingTitle: 'Request pending approval',
    pendingBody:
      'Your request for {{masjid}} has been submitted. Once a platform manager approves it, you will receive an email from {{email}} with a link to sign in.',
    yourMasjidFallback: 'your masjid',
    websiteLabel: 'Masjid website (optional)',
    websitePlaceholder: 'https://yourmasjid.org',
    websiteHint: 'Auto-filled from Google Maps when available.',
    websiteInvalid: 'Enter a valid website URL (for example, https://yourmasjid.org).',
    enterManuallyButton: "Can't find your masjid? Enter details manually",
  },
  placeSearch: {
    label: 'Find your masjid on Google Maps',
    placeholder: 'Search by masjid name or street address…',
    hint: 'Selecting your masjid auto-fills its name, address, coordinates, and website.',
    searching: 'Searching…',
    loadingDetails: 'Loading masjid details…',
    noResults: 'No matching masjids or addresses found. You can enter details manually below.',
    lookupFailed: 'Unable to search right now. You can enter details manually below.',
    filledFromGoogle: 'Filled from Google Maps: {{name}}',
    filledFromMap: 'Filled from map search: {{name}}',
    listboxAria: 'Matching masjids and addresses',
  },
  setupWizard: {
    pageTitle: 'Set up {{masjid}}',
    pageSubtitle: 'Configure your initial iqama rules, preview live times, and publish.',
    exitWizard: 'Exit wizard',
    loadFailed: 'Unable to load setup wizard.',
    progressAria: 'Setup wizard progress',
    step1Label: 'Iqama rules',
    step2Label: 'Live preview',
    step3Label: 'Publish',
    rulesTitle: 'Configure iqama rules',
    rulesSubtitle:
      'Choose a starting schedule for {{masjid}}. You can fine-tune individual prayer times in Advanced options.',
    rulesModeAria: 'Rule setup method',
    visualModeTab: 'Visual setup',
    mcpModeTab: 'Set up with Claude MCP',
    edit: 'Edit',
    hide: 'Hide',
    moreOptions: 'More options',
    presetsTitle: 'Start with a simple schedule',
    presetStandardTitle: 'Standard masjid schedule',
    presetStandardBody: 'Fajr +20 min, most prayers +15 min, Maghrib +5 min after Azan.',
    presetPlus15Title: '15 minutes after Azan',
    presetPlus15Body: 'Use a consistent 15-minute gap for every prayer.',
    advancedOptions: 'Advanced options',
    phoneView: 'Phone view',
    masjidTvView: 'Masjid TV view',
    publicLinkLabel: 'Public link',
    tvWidgetLinkLabel: 'TV widget link',
    saveAndPreview: 'Save rules & preview',
    mcpRulesHeading: 'Create rules or overrides with Claude',
    mcpRulesBody:
      'Connect Claude to your masjid using the URL below, then ask Claude to set up your rules or add date overrides.',
    mcpExamplesTitle: 'Example prompts you can copy',
    mcpExampleFajrTitle: 'Fajr offset with rounding',
    mcpExampleDhuhrTitle: 'Dhuhr fixed time + Friday adjustment',
    mcpExampleAsrTitle: 'Seasonal Asr schedule',
    mcpExampleOverrideTitle: 'One-off Friday override',
    copyPromptAria: 'Copy prompt',
    switchToVisual: 'Switch to visual setup',
    checkSavedRules: 'Check for saved rules',
    previewTitle: 'Preview live updates',
    previewSubtitle:
      'Verify how your public display and embeddable widget look with your saved iqama rules.',
    previewModeAria: 'Preview target',
    reloadPreview: 'Reload preview',
    continueToPublish: 'Continue to publish',
    publishTitle: 'Publish your masjid',
    publishSubtitle:
      'Make your prayer times available on the public page and the masjid TV display.',
    mcpOptionalTitle: 'Connect Claude MCP (optional)',
    mcpOptionalBody:
      'Manage iqama rules and overrides from Claude Desktop, Claude Web, or Claude Code.',
    mcpFullGuide: 'Full MCP guide',
    mcpStep1: 'Copy your masjid Connector URL below.',
    mcpStep2: 'In Claude, open Settings → Connectors → Add custom connector and paste the URL.',
    mcpStep3: 'Ask Claude: "Show my masjid iqama rules for this week."',
    publishButton: 'Publish masjid',
    publishing: 'Publishing…',
    publishFailed: 'Unable to publish masjid. Please try again.',
    publishedHeading: '{{masjid}} is now published',
    publishedBody:
      'Your masjid now appears in the public masjid dropdown so anyone can view your prayer times.',
    viewPublicPage: 'View public page',
    goToDashboard: 'Go to admin dashboard',
    openWizardLink: 'Open setup wizard',
  },
  adminHome: {
    title: 'Today at a glance',
    subtitle: 'Review today’s live prayer times, update iqama rules, or share your display.',
    setupTitle: 'Finish setting up your masjid',
    setupBody: 'Confirm your initial iqama schedule and publish your masjid display.',
    resumeSetup: 'Resume setup wizard',
    todayScheduleTitle: 'Today’s live schedule',
    todayScheduleSubtitle: 'Times served by the engine for today.',
    azanColumn: 'Azan',
    iqamaColumn: 'Iqama',
    overrideActiveBadge: 'Override',
    quickActionsTitle: 'Quick actions',
    changeIqamaAction: 'Change an Iqama time',
    changeIqamaHint: 'Update your regular recurring schedule.',
    addOverrideAction: 'Add temporary override',
    addOverrideHint: 'Set a short-term exception for specific dates.',
    shareLinksTitle: 'Share your display',
    publicPageShort: 'Public page',
    tvWidgetShort: 'TV widget',
    loadFailed: 'Unable to load today’s schedule.',
  },
  masjidSettings: {
    title: 'Masjid settings',
    subtitle: 'Manage your masjid profile, website, and location coordinates.',
    profileHeading: 'Profile & location',
    profileSubtitle: 'Coordinates are used by the engine to compute daily prayer schedules.',
    nameLabel: 'Name',
    slugLabel: 'Slug',
    addressLabel: 'Address',
    addressPlaceholder: 'e.g. 123 Main St, Vancouver, BC',
    findCoordinates: 'Find coordinates',
    lookingUp: 'Looking up…',
    lookingUpStatus: 'Looking up latitude and longitude…',
    coordinatesMatched: 'Coordinates updated from: {{name}}',
    latitudeLabel: 'Latitude',
    longitudeLabel: 'Longitude',
    timezoneLabel: 'Timezone',
    websiteLabel: 'Website (optional)',
    websitePlaceholder: 'https://yourmasjid.org',
    websiteInvalid: 'Enter a valid website URL (for example, https://yourmasjid.org).',
    themeColorLabel: 'Theme color',
    themeColorHint: "Accent color used across this masjid's admin interface.",
    customColor: 'Custom',
    discard: 'Discard',
    saveChanges: 'Save changes',
    saving: 'Saving…',
    savedNotice: 'Masjid settings saved. The schedule cache was refreshed automatically.',
    loadFailed: 'Unable to load masjid settings.',
    saveFailed: 'Unable to save settings.',
    unavailable: 'Masjid settings are unavailable.',
    loadingAria: 'Loading masjid settings…',
  },
  staff: {
    title: 'Users & Roles',
    subtitle: 'Manage masjid staff accounts by email and assign their permissions.',
    addUserTitle: 'Add user',
    emailPlaceholder: 'Email address',
    tempPasswordPlaceholder: 'Temporary password (11+ chars)',
    roleAria: 'Role',
    addUserButton: 'Add user',
    teamMembersTitle: 'Team members',
    loadingUsers: 'Loading users…',
    emptyUsers: 'No users found for this masjid.',
    youBadge: 'You',
    activeBadge: 'Active',
    inactiveBadge: 'Inactive',
    resetPassword: 'Reset password',
    deactivate: 'Deactivate',
    activate: 'Activate',
    newPasswordPlaceholder: 'New password (11+ chars)',
    savePassword: 'Save password',
    roleOwner: 'Owner (full masjid access)',
    roleAdmin: 'Admin (schedules, settings & staff)',
    roleEditor: 'Editor (overrides & Ramadan/Eid)',
    roleOwnerShort: 'Owner',
    roleAdminShort: 'Admin',
    roleEditorShort: 'Editor',
    loadFailed: 'Unable to load masjid users.',
    addFailed: 'Unable to add user.',
    updateRoleFailed: 'Unable to update role.',
    updateUserFailed: 'Unable to update user.',
    resetPasswordFailed: 'Unable to reset password.',
    addedNotice: 'Added {{email}} as {{role}}.',
    updatedRoleNotice: 'Updated role for {{email}}.',
    activatedNotice: '{{email}} activated.',
    deactivatedNotice: '{{email}} deactivated.',
    passwordResetNotice: 'Password reset for {{email}}.',
  },
  platformTabs: {
    ariaLabel: 'Platform administration sections',
    overview: 'Overview',
    onboarding: 'Onboarding',
    accessRequests: 'Access requests',
    masjids: 'Masjids',
    users: 'Users',
  },
  platformDelete: {
    deleteMasjid: 'Delete',
    confirmMasjidTitle: 'Permanently delete {{name}}?',
    confirmMasjidBody:
      'This will permanently delete the masjid, its prayer schedules, overrides, iqama rules, API keys, and all associated data. This cannot be undone.',
    confirmDeleteAction: 'Confirm delete',
    masjidDeletedNotice: '{{name}} permanently deleted.',
    deleteUser: 'Delete',
    confirmUserBody: 'Permanently delete {{email}}? This cannot be undone.',
    userDeletedNotice: '{{email}} permanently deleted.',
    usersHeading: 'All users',
    usersEmpty: 'No users found.',
    usersSearchPlaceholder: 'Search users by email or masjid...',
    unassignedMasjid: 'Platform-wide',
    active: 'Active',
    inactive: 'Inactive',
  },
};

export default en;
