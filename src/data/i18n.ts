import { AppLanguage } from '../types/browser';

export interface Translations {
  tagline: string;
  splashSubtitle: string;
  skipIntro: string;
  speedDial: string;
  shortcutsCount: (n: number) => string;
  addSite: string;
  customShortcut: string;
  search: string;
  keyboard: string;
  searchPlaceholder: (engineName: string) => string;
  reopenTab: string;
  newTab: string;
  back: string;
  forward: string;
  reload: string;
  home: string;
  fullscreen: string;
  exitFullscreen: string;
  bookmarkPage: string;
  bookmarked: string;
  openExternal: string;
  backToSpeedDial: string;
  copyUrl: string;
  copied: string;
  tryInlineFrame: string;
  exitFrame: string;
  loadingPage: string;
  readerUnavailable: string;
  openInBrowser: string;
  liveSearchResults: string;
  noSearchResults: string;
  tryOtherEngine: string;
  linksOnDomain: (domain: string) => string;
  // Sidebar drawers
  steamTab: string;
  mailTab: string;
  bookmarksTab: string;
  historyTab: string;
  downloadsTab: string;
  extensionsTab: string;
  deckyTab: string;
  controlsTab: string;
  packagingTab: string;
  settingsTab: string;
  // Steam panel
  steamSignInTitle: string;
  steamSignInNotice: string;
  steamLoginLabel: string;
  steamPasswordLabel: string;
  steamRegionLabel: string;
  steamSignInBtn: string;
  steamOpenOfficialBtn: string;
  steamWalletLabel: string;
  steamLevelLabel: string;
  steamDealsTitle: string;
  steamNewTitle: string;
  goToSteam: string;
  steamSignOut: string;
  steamErrorEmpty: string;
  // Mail panel
  mailTitle: string;
  mailSignInTitle: string;
  mailNotice: string;
  mailEmailLabel: string;
  mailNameLabel: string;
  mailPasswordLabel: string;
  mailRegisterBtn: string;
  mailErrorEmail: string;
  mailErrorPass: string;
  mailOpenWebmail: (provider: string) => string;
  mailInbox: string;
  mailSent: string;
  mailStarred: string;
  mailCompose: string;
  mailToLabel: string;
  mailSubjectLabel: string;
  mailBodyLabel: string;
  mailSendBtn: string;
  mailSearchPlaceholder: string;
  mailEmpty: string;
  mailSwitchAccount: string;
  mailAddAccount: string;
  mailBackToList: string;
  mailOpenLink: string;
  mailSignOut: string;
  mailSentToast: string;
  mailRegisteredToast: (email: string) => string;
  mailOpenedToast: (email: string) => string;
  // Decky QAM
  deckyTitle: string;
  deckySubtitle: string;
  deckyDealsTab: string;
  deckyNewTab: string;
  deckyMailTab: string;
  deckyNoMail: string;
  deckyOpenMail: string;
  deckyPluginFiles: string;
  // Controller diagnostics
  controllerLiveTester: string;
  controllerMappingLabel: string;
  controllerRawHint: string;
  // Home feed sections
  feedDealsHeading: string;
  feedDealsSub: string;
  feedNewHeading: string;
  feedFreeHeading: string;
  feedFreeSub: string;
  feedRomsHeading: string;
  feedRomsSub: string;
  feedNewsHeading: string;
  feedNewsSub: string;
  readInDeckBrowse: string;
  openStorePage: string;
  // Downloads
  downloadsAddPlaceholder: string;
  downloadsAddUrlPlaceholder: string;
  downloadsAddBtn: string;
  downloadsClearCompleted: string;
  downloadsEmpty: string;
  statusCompleted: string;
  statusQueued: string;
  statusPaused: string;
  // Extensions
  extensionsIntro: string;
  enabled: string;
  disabled: string;
  // Settings
  languageLabel: string;
  defaultEngineLabel: string;
  zoomLabel: string;
  showSplashLabel: string;
  showHintsLabel: string;
  reduceMotionLabel: string;
  userAgentLabel: string;
  replaySplash: string;
  resetData: string;
  // Controls hints
  hintTabs: string;
  hintSearch: string;
  hintNewTab: string;
  hintBack: string;
  hintNavigate: string;
  hintKeyboard: string;
  // Keyboard
  typingInto: string;
  kbClear: string;
  kbHide: string;
  kbSpace: string;
  kbGo: string;
  kbShift: string;
  kbGamepadHint: string;
  // Controller drawer
  controllerInputTitle: string;
  controllerDetected: string;
  controllerWaiting: string;
  controllerWaitingDesc: string;
  lastButton: string;
  // Bookmarks / History
  filterBookmarks: string;
  addBookmark: string;
  save: string;
  cancel: string;
  clear: string;
  searchHistory: string;
  noBookmarks: string;
  noHistory: string;
  noHistorySub: string;
  // Modal
  editTile: string;
  addCustomSite: string;
  siteName: string;
  websiteUrl: string;
  shortLabelOpt: string;
  tileAccent: string;
  quickPresets: string;
  saveChanges: string;
  addTile: string;
}

export const I18N: Record<AppLanguage, Translations> = {
  en: {
    tagline: 'Ready for handheld browsing at 1280×800',
    splashSubtitle: 'Gaming Browser for SteamOS & Gamescope',
    skipIntro: 'Skip intro',
    speedDial: 'Speed Dial',
    shortcutsCount: (n) => `${n} ${n === 1 ? 'shortcut' : 'shortcuts'}`,
    addSite: 'Add Site',
    customShortcut: 'Custom shortcut',
    search: 'Search',
    keyboard: 'Keyboard',
    searchPlaceholder: (name) => `Search with ${name} or enter a URL...`,
    reopenTab: 'Reopen tab',
    newTab: 'Open new tab',
    back: 'Go back',
    forward: 'Go forward',
    reload: 'Reload page',
    home: 'Speed Dial',
    fullscreen: 'Enter borderless fullscreen',
    exitFullscreen: 'Exit fullscreen',
    bookmarkPage: 'Bookmark Page',
    bookmarked: 'Bookmarked',
    openExternal: 'Open External',
    backToSpeedDial: 'Back to Speed Dial',
    copyUrl: 'Copy',
    copied: 'Copied',
    tryInlineFrame: 'Web Frame',
    exitFrame: 'Reader View',
    loadingPage: 'Loading inside DeckBrowse…',
    readerUnavailable: 'This site restricts direct reading from the preview server. Open it natively inside the Electron AppImage or in a separate browser tab.',
    openInBrowser: 'Open Directly',
    liveSearchResults: 'In-app search results',
    noSearchResults: 'Live search results are temporarily unavailable from this network.',
    tryOtherEngine: 'Switch search engine',
    linksOnDomain: (domain) => `Links on ${domain}`,
    steamTab: 'Steam',
    mailTab: 'Mail',
    bookmarksTab: 'Bookmarks',
    historyTab: 'History',
    downloadsTab: 'Downloads',
    extensionsTab: 'Extensions',
    deckyTab: 'Decky Plugin',
    controlsTab: 'Controls (Xbox / Deck)',
    packagingTab: 'SteamOS Package',
    settingsTab: 'Settings',
    steamSignInTitle: 'Sign in to Steam',
    steamSignInNotice: 'Local profile mode: your password is never sent to any server or saved. Use “Open Official Steam” to sign into your real Steam account inside the browser.',
    steamLoginLabel: 'Steam Account Name',
    steamPasswordLabel: 'Password',
    steamRegionLabel: 'Store Region',
    steamSignInBtn: 'Sign in',
    steamOpenOfficialBtn: 'Open Official Steam',
    steamWalletLabel: 'Steam Wallet',
    steamLevelLabel: 'Profile Level',
    steamDealsTitle: 'Games on Sale',
    steamNewTitle: 'New Releases',
    goToSteam: 'Go to Steam',
    steamSignOut: 'Sign out',
    steamErrorEmpty: 'Enter your Steam account name and password.',
    mailTitle: 'DeckBrowse Mail',
    mailSignInTitle: 'Register or Sign In to Mail',
    mailNotice: 'Local DeckBrowse mailbox: passwords are never stored or sent. Third-party accounts (Gmail, Yandex, Mail.ru) cannot be read without owner login — use the Webmail button to open your real inbox inside DeckBrowse.',
    mailEmailLabel: 'Email Address',
    mailNameLabel: 'Display Name (for registration)',
    mailPasswordLabel: 'Password',
    mailRegisterBtn: 'Open / Register Mailbox',
    mailErrorEmail: 'Enter a valid email address (e.g. player@gmail.com).',
    mailErrorPass: 'Enter a password for local registration.',
    mailOpenWebmail: (provider) => `Open ${provider} inside DeckBrowse`,
    mailInbox: 'Inbox',
    mailSent: 'Sent',
    mailStarred: 'Starred',
    mailCompose: 'Compose',
    mailToLabel: 'To',
    mailSubjectLabel: 'Subject',
    mailBodyLabel: 'Message',
    mailSendBtn: 'Send',
    mailSearchPlaceholder: 'Search messages...',
    mailEmpty: 'No messages in this folder.',
    mailSwitchAccount: 'Accounts',
    mailAddAccount: 'Add / Register',
    mailBackToList: 'Back to messages',
    mailOpenLink: 'Open inside DeckBrowse',
    mailSignOut: 'Lock',
    mailSentToast: 'Message sent',
    mailRegisteredToast: (email) => `Registered ${email}`,
    mailOpenedToast: (email) => `Opened ${email}`,
    deckyTitle: 'Decky · DeckBrowse',
    deckySubtitle: 'SteamOS Quick Access Menu',
    deckyDealsTab: 'Deals',
    deckyNewTab: 'New',
    deckyMailTab: 'Mail',
    deckyNoMail: 'Register a mailbox to read notifications here.',
    deckyOpenMail: 'Open Mail',
    deckyPluginFiles: 'Get Decky Plugin Files',
    controllerLiveTester: 'Live Button Tester',
    controllerMappingLabel: 'Mapping',
    controllerRawHint: 'Press any button on your Xbox / Steam Deck controller. All controls support D-Pad focus + A to activate.',
    feedDealsHeading: 'Steam Deals',
    feedDealsSub: 'Discounts tailored for Steam Deck — tap to open the Steam store page inside DeckBrowse.',
    feedNewHeading: 'New on Steam',
    feedFreeHeading: 'Free & Open-Source Games',
    feedFreeSub: 'Legal free-to-play Steam Deck hits and open-source Linux classics.',
    feedRomsHeading: 'Emulators & Homebrew ROMs',
    feedRomsSub: 'Legal open-source emulators and free public-domain indie ROM games for EmuDeck & RetroArch.',
    feedNewsHeading: 'SteamDeckBase News',
    feedNewsSub: 'Latest guides, updates, and tips from steamdeckbase.org.',
    readInDeckBrowse: 'Read in DeckBrowse',
    openStorePage: 'Open in Steam',
    downloadsAddPlaceholder: 'File name (e.g. EmuDeck.desktop)',
    downloadsAddUrlPlaceholder: 'https://...',
    downloadsAddBtn: 'Add',
    downloadsClearCompleted: 'Clear completed',
    downloadsEmpty: 'Download queue is empty.',
    statusCompleted: 'Saved',
    statusQueued: 'Queued',
    statusPaused: 'Paused',
    extensionsIntro: 'Toggle built-in DeckBrowse themes and browser utilities. Changes apply immediately.',
    enabled: 'Active',
    disabled: 'Off',
    languageLabel: 'Interface Language',
    defaultEngineLabel: 'Default Search Engine',
    zoomLabel: 'Display Zoom (1280×800)',
    showSplashLabel: 'Show startup splash screen',
    showHintsLabel: 'Show bottom controller hints',
    reduceMotionLabel: 'Reduce UI animations',
    userAgentLabel: 'Electron User-Agent Profile',
    replaySplash: 'Replay Splash Screen',
    resetData: 'Reset Speed Dial & History',
    hintTabs: 'Tabs',
    hintSearch: 'Search',
    hintNewTab: 'New Tab',
    hintBack: 'Back',
    hintNavigate: 'Navigate',
    hintKeyboard: 'Keyboard',
    typingInto: 'Typing into',
    kbClear: 'Clear',
    kbHide: 'Hide',
    kbSpace: 'Space',
    kbGo: 'Go',
    kbShift: 'Shift',
    kbGamepadHint: 'D-Pad: Move · A: Type · X: Delete · Y: Space · B: Hide',
    controllerInputTitle: 'Controller Input',
    controllerDetected: 'Detected',
    controllerWaiting: 'Waiting for gamepad',
    controllerWaitingDesc: 'Connect a Steam Deck controller or press any button to enable D-Pad focus across tiles, tabs, drawers, and the virtual keyboard.',
    lastButton: 'Last button',
    filterBookmarks: 'Filter bookmarks...',
    addBookmark: 'Add bookmark',
    save: 'Save',
    cancel: 'Cancel',
    clear: 'Clear',
    searchHistory: 'Search history...',
    noBookmarks: 'No matching bookmarks yet.',
    noHistory: 'No browsing history',
    noHistorySub: 'Pages and searches you open appear here automatically.',
    editTile: 'Edit Speed Dial Tile',
    addCustomSite: 'Add Custom Site',
    siteName: 'Site Name',
    websiteUrl: 'Website URL',
    shortLabelOpt: 'Short Label (optional)',
    tileAccent: 'Tile Accent',
    quickPresets: 'Quick presets',
    saveChanges: 'Save Changes',
    addTile: 'Add Tile',
  },
  ru: {
    tagline: 'Создано для Steam Deck · 1280×800',
    splashSubtitle: 'Игровой браузер для SteamOS и Gamescope',
    skipIntro: 'Пропустить',
    speedDial: 'Быстрый доступ',
    shortcutsCount: (n) => `${n} ${n === 1 ? 'сайт' : n >= 2 && n <= 4 ? 'сайта' : 'сайтов'}`,
    addSite: 'Добавить сайт',
    customShortcut: 'Свой ярлык',
    search: 'Найти',
    keyboard: 'Клавиатура',
    searchPlaceholder: (name) => `Поиск в ${name} или адрес сайта...`,
    reopenTab: 'Вернуть вкладку',
    newTab: 'Новая вкладка',
    back: 'Назад',
    forward: 'Вперёд',
    reload: 'Обновить',
    home: 'Главная',
    fullscreen: 'Полный экран без рамок',
    exitFullscreen: 'Выйти из полного экрана',
    bookmarkPage: 'В закладки',
    bookmarked: 'В закладках',
    openExternal: 'Открыть снаружи',
    backToSpeedDial: 'На главную',
    copyUrl: 'Копировать',
    copied: 'Скопировано',
    tryInlineFrame: 'Окно сайта',
    exitFrame: 'Режим чтения',
    loadingPage: 'Загрузка внутри DeckBrowse…',
    readerUnavailable: 'Этот сайт ограничивает встроенный просмотр. В SteamOS AppImage он открывается напрямую, либо можно открыть его в отдельной вкладке.',
    openInBrowser: 'Открыть напрямую',
    liveSearchResults: 'Результаты поиска внутри программы',
    noSearchResults: 'Поиск временно недоступен из этой сети.',
    tryOtherEngine: 'Сменить поисковик',
    linksOnDomain: (domain) => `Ссылки на ${domain}`,
    steamTab: 'Steam',
    mailTab: 'Почта',
    bookmarksTab: 'Закладки',
    historyTab: 'История',
    downloadsTab: 'Загрузки',
    extensionsTab: 'Расширения',
    deckyTab: 'Плагин Decky',
    controlsTab: 'Геймпад (Xbox / Deck)',
    packagingTab: 'Пакет SteamOS',
    settingsTab: 'Настройки',
    steamSignInTitle: 'Войдите в Steam',
    steamSignInNotice: 'Локальный режим профиля: пароль никуда не отправляется и не сохраняется. Для входа в настоящий аккаунт нажмите «Открыть официальный Steam».',
    steamLoginLabel: 'Логин Steam',
    steamPasswordLabel: 'Пароль',
    steamRegionLabel: 'Регион магазина',
    steamSignInBtn: 'Войти',
    steamOpenOfficialBtn: 'Открыть официальный Steam',
    steamWalletLabel: 'Баланс Steam',
    steamLevelLabel: 'Уровень профиля',
    steamDealsTitle: 'Игры со скидкой',
    steamNewTitle: 'Новинки Steam',
    goToSteam: 'Перейти в Steam',
    steamSignOut: 'Выйти',
    steamErrorEmpty: 'Введите логин и пароль Steam.',
    mailTitle: 'Почта DeckBrowse',
    mailSignInTitle: 'Вход и регистрация почты',
    mailNotice: 'Локальный почтовый ящик DeckBrowse: пароль никуда не отправляется и не сохраняется. Сторонние ящики (Gmail, Yandex, Mail.ru) без авторизации владельца не читаются — нажмите кнопку ниже, чтобы открыть веб-почту внутри браузера.',
    mailEmailLabel: 'Email-адрес',
    mailNameLabel: 'Имя (для регистрации)',
    mailPasswordLabel: 'Пароль',
    mailRegisterBtn: 'Войти / Зарегистрировать',
    mailErrorEmail: 'Введите корректный email (например, player@gmail.com).',
    mailErrorPass: 'Введите пароль для локальной регистрации.',
    mailOpenWebmail: (provider) => `Открыть ${provider} в DeckBrowse`,
    mailInbox: 'Входящие',
    mailSent: 'Исходящие',
    mailStarred: 'Избранное',
    mailCompose: 'Написать',
    mailToLabel: 'Кому',
    mailSubjectLabel: 'Тема',
    mailBodyLabel: 'Сообщение',
    mailSendBtn: 'Отправить',
    mailSearchPlaceholder: 'Поиск писем...',
    mailEmpty: 'В этой папке пока нет писем.',
    mailSwitchAccount: 'Аккаунты',
    mailAddAccount: 'Добавить',
    mailBackToList: 'К списку писем',
    mailOpenLink: 'Открыть в DeckBrowse',
    mailSignOut: 'Сменить',
    mailSentToast: 'Письмо отправлено',
    mailRegisteredToast: (email) => `Зарегистрирован ${email}`,
    mailOpenedToast: (email) => `Открыт ${email}`,
    deckyTitle: 'Decky · DeckBrowse',
    deckySubtitle: 'Быстрое меню SteamOS',
    deckyDealsTab: 'Скидки',
    deckyNewTab: 'Новинки',
    deckyMailTab: 'Почта',
    deckyNoMail: 'Зарегистрируйте почту, чтобы видеть письма здесь.',
    deckyOpenMail: 'Открыть почту',
    deckyPluginFiles: 'Файлы плагина Decky',
    controllerLiveTester: 'Тест кнопок геймпада',
    controllerMappingLabel: 'Профиль',
    controllerRawHint: 'Нажмите любую кнопку на Xbox / Steam Deck геймпаде. Крестовина двигает фокус по всем кнопкам, A — нажимает.',
    feedDealsHeading: 'Скидки в Steam',
    feedDealsSub: 'Нажмите на игру — страница магазина откроется прямо внутри DeckBrowse.',
    feedNewHeading: 'Новинки в Steam',
    feedFreeHeading: 'Бесплатные и Open-Source игры',
    feedFreeSub: 'Легальные бесплатные хиты и открытые Linux-игры для Steam Deck.',
    feedRomsHeading: 'Эмуляторы и Homebrew ROM-игры',
    feedRomsSub: 'Легальные эмуляторы и бесплатные авторские ROM-игры для EmuDeck и RetroArch.',
    feedNewsHeading: 'Новости SteamDeckBase',
    feedNewsSub: 'Свежие новости, гайды и обзоры с сайта steamdeckbase.org.',
    readInDeckBrowse: 'Читать внутри DeckBrowse',
    openStorePage: 'Открыть в Steam',
    downloadsAddPlaceholder: 'Имя файла (напр. EmuDeck.desktop)',
    downloadsAddUrlPlaceholder: 'https://...',
    downloadsAddBtn: 'Добавить',
    downloadsClearCompleted: 'Очистить готовые',
    downloadsEmpty: 'Очередь загрузок пуста.',
    statusCompleted: 'Готово',
    statusQueued: 'В очереди',
    statusPaused: 'Пауза',
    extensionsIntro: 'Включайте встроенные темы и модули DeckBrowse — всё применяется мгновенно.',
    enabled: 'Вкл',
    disabled: 'Выкл',
    languageLabel: 'Язык интерфейса',
    defaultEngineLabel: 'Поисковик по умолчанию',
    zoomLabel: 'Масштаб экрана (1280×800)',
    showSplashLabel: 'Показывать заставку при запуске',
    showHintsLabel: 'Подсказки кнопок внизу',
    reduceMotionLabel: 'Уменьшить анимации',
    userAgentLabel: 'Профиль User-Agent (Electron)',
    replaySplash: 'Повторить заставку',
    resetData: 'Сбросить сайты и историю',
    hintTabs: 'Вкладки',
    hintSearch: 'Поиск',
    hintNewTab: 'Новая',
    hintBack: 'Назад',
    hintNavigate: 'Выбор',
    hintKeyboard: 'Клавиатура',
    typingInto: 'Ввод в поле:',
    kbClear: 'Очистить',
    kbHide: 'Скрыть',
    kbSpace: 'Пробел',
    kbGo: 'Ввод',
    kbShift: 'Shift',
    kbGamepadHint: 'Крестовина: Выбор · A: Нажать · X: Стереть · Y: Пробел · B: Скрыть',
    controllerInputTitle: 'Подключение геймпада',
    controllerDetected: 'Подключён',
    controllerWaiting: 'Ожидание контроллера',
    controllerWaitingDesc: 'Подключите Steam Deck или нажмите кнопку геймпада, чтобы управлять сайтами, вкладками, меню и клавиатурой с контроллера.',
    lastButton: 'Последняя кнопка',
    filterBookmarks: 'Поиск закладок...',
    addBookmark: 'Добавить закладку',
    save: 'Сохранить',
    cancel: 'Отмена',
    clear: 'Очистить',
    searchHistory: 'Поиск по истории...',
    noBookmarks: 'Закладки не найдены.',
    noHistory: 'История пуста',
    noHistorySub: 'Посещённые страницы и запросы будут появляться здесь.',
    editTile: 'Изменить сайт',
    addCustomSite: 'Добавить сайт',
    siteName: 'Название',
    websiteUrl: 'Адрес сайта (URL)',
    shortLabelOpt: 'Подпись (необязательно)',
    tileAccent: 'Цвет иконки',
    quickPresets: 'Популярные сайты',
    saveChanges: 'Сохранить',
    addTile: 'Добавить',
  },
};
