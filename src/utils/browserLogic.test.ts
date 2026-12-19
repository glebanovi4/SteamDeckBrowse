import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSearchUrl,
  detectSearchQueryFromUrl,
  extractDomain,
  inferTitleFromUrl,
  resolveOmniboxInput,
  sanitizeExternalUrl,
  validateTileInput,
} from './url';
import {
  canGoBack,
  canGoForward,
  closeTabById,
  createTab,
  cycleActiveTab,
  filterByQuery,
  goTabBack,
  goTabForward,
  navigateTab,
  recordHistoryEntry,
  removeSpeedDialTile,
  toggleBookmarkEntry,
  upsertSpeedDialTile,
} from './browserState';
import { SearchEngineId } from '../types/browser';
import {
  countUnreadForMailbox,
  createEmptyMailState,
  deleteMailMessage,
  detectWebmailProvider,
  isValidEmail,
  markMessageRead,
  registerOrOpenMailbox,
  sendLocalMailMessage,
  toggleMessageStar,
} from './mail';
import { chooseNextSpatialCandidate, decodeDpadFromAxes } from './gamepadMath';

test('URL sanitization blocks unsafe schemes and normalizes domains', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<h1>x</h1>'), null);
  assert.equal(sanitizeExternalUrl('vbscript:msgbox(1)'), null);
  assert.equal(sanitizeExternalUrl('protondb.com'), 'https://protondb.com/');
  assert.equal(sanitizeExternalUrl('http://localhost:8080/ui'), 'http://localhost:8080/ui');
  assert.equal(extractDomain('https://www.steamdb.info/sales/'), 'steamdb.info');
  assert.equal(inferTitleFromUrl('https://www.protondb.com/explore'), 'ProtonDB');
});

test('Multi-engine search builds exact URLs for Google, Yandex, and DuckDuckGo', () => {
  assert.equal(
    buildSearchUrl('steam deck oled', SearchEngineId.Google),
    'https://www.google.com/search?q=steam%20deck%20oled',
  );
  assert.equal(
    buildSearchUrl('proton ge', SearchEngineId.Yandex),
    'https://yandex.com/search/?text=proton%20ge',
  );
  assert.equal(
    buildSearchUrl('decky loader', SearchEngineId.DuckDuckGo),
    'https://duckduckgo.com/?q=decky%20loader',
  );

  const detected = detectSearchQueryFromUrl('https://duckduckgo.com/?q=steam+deck+oled');
  assert.deepEqual(detected, { query: 'steam deck oled', engineId: SearchEngineId.DuckDuckGo });
});

test('resolveOmniboxInput distinguishes Speed Dial, direct URL, search query, and blocked URI', () => {
  assert.equal(resolveOmniboxInput('   ', SearchEngineId.Google).kind, 'speed-dial');
  assert.equal(resolveOmniboxInput('steamdb.info', SearchEngineId.Google).kind, 'url');
  assert.equal(resolveOmniboxInput('best rpg steam deck', SearchEngineId.Yandex).kind, 'search');
  assert.equal(resolveOmniboxInput('javascript:void(0)', SearchEngineId.Google).kind, 'blocked');
});

test('Speed Dial tile validation rejects empty fields and unsafe URLs', () => {
  const emptyRes = validateTileInput('', '');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.title);
  assert.ok(emptyRes.errors.url);

  const badProto = validateTileInput('Bad', 'javascript:alert(1)');
  assert.equal(badProto.valid, false);
  assert.ok(badProto.errors.url);

  const ok = validateTileInput('GamingOnLinux', 'gamingonlinux.com');
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitizedUrl, 'https://gamingonlinux.com/');
});

test('Tab navigation history stack supports back, forward, and branching', () => {
  const tab = createTab({}, 't1');
  let tabs = [tab];

  const step1 = navigateTab(tabs, 't1', 'steamdb.info', SearchEngineId.Google);
  tabs = step1.tabs;
  assert.equal(tabs[0].url, 'https://steamdb.info/');
  assert.equal(canGoBack(tabs[0]), true);
  assert.equal(canGoForward(tabs[0]), false);

  const step2 = navigateTab(tabs, 't1', 'protondb.com', SearchEngineId.Google);
  tabs = step2.tabs;
  assert.equal(tabs[0].url, 'https://protondb.com/');

  tabs = goTabBack(tabs, 't1');
  assert.equal(tabs[0].url, 'https://steamdb.info/');
  assert.equal(canGoForward(tabs[0]), true);

  tabs = goTabForward(tabs, 't1');
  assert.equal(tabs[0].url, 'https://protondb.com/');

  tabs = goTabBack(tabs, 't1');
  const branch = navigateTab(tabs, 't1', 'twitch.tv', SearchEngineId.Google);
  tabs = branch.tabs;
  assert.equal(canGoForward(tabs[0]), false);
  assert.equal(tabs[0].historyStack.length, 3);
});

test('Closing and cycling tabs handles single and multiple tabs', () => {
  const t1 = createTab({ title: 'One' }, 't1');
  const t2 = createTab({ title: 'Two' }, 't2');
  const t3 = createTab({ title: 'Three' }, 't3');
  const list = [t1, t2, t3];

  assert.equal(cycleActiveTab(list, 't1', 1), 't2');
  assert.equal(cycleActiveTab(list, 't1', -1), 't3');

  const afterClose = closeTabById(list, 't2', 't2');
  assert.equal(afterClose.tabs.length, 2);
  assert.equal(afterClose.activeTabId, 't3');
  assert.equal(afterClose.closedTab?.id, 't2');

  const singleClose = closeTabById([t1], 't1', 't1');
  assert.equal(singleClose.tabs.length, 1);
  assert.equal(singleClose.tabs[0].url, '');
});

test('Bookmarks, history deduplication, Speed Dial CRUD, and search filtering work cleanly', () => {
  const addRes = toggleBookmarkEntry([], 'https://steamdb.info/', 'SteamDB');
  assert.equal(addRes.added, true);
  assert.equal(addRes.bookmarks.length, 1);

  const removeRes = toggleBookmarkEntry(addRes.bookmarks, 'https://steamdb.info/', 'SteamDB');
  assert.equal(removeRes.added, false);
  assert.equal(removeRes.bookmarks.length, 0);

  let hist = recordHistoryEntry([], 'https://steamdb.info/', 'SteamDB');
  hist = recordHistoryEntry(hist, 'https://protondb.com/', 'ProtonDB');
  hist = recordHistoryEntry(hist, 'https://steamdb.info/', 'SteamDB Sales');
  assert.equal(hist.length, 2);
  assert.equal(hist[0].title, 'SteamDB Sales');

  const filtered = filterByQuery(hist, 'proton');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].url, 'https://protondb.com/');

  let tiles = upsertSpeedDialTile([], {
    id: 'tile-1',
    title: 'SteamDB',
    url: 'https://steamdb.info',
    category: 'Steam',
    accentHex: '#00D4FF',
    iconKey: 'steamdb',
  });
  tiles = upsertSpeedDialTile(tiles, {
    id: 'tile-1',
    title: 'SteamDB Pro',
    url: 'https://steamdb.info/charts/',
    category: 'Steam',
    accentHex: '#00D4FF',
    iconKey: 'steamdb',
  });
  assert.equal(tiles.length, 1);
  assert.equal(tiles[0].title, 'SteamDB Pro');
  assert.equal(removeSpeedDialTile(tiles, 'tile-1').length, 0);
});

test('Mail registration, provider detection, local delivery, star/read/delete work cleanly', () => {
  assert.equal(isValidEmail('player@gmail.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(detectWebmailProvider('user@yandex.ru')?.name, 'Yandex Mail');
  assert.equal(detectWebmailProvider('user@gmail.com')?.name, 'Gmail');
  assert.equal(detectWebmailProvider('user@custom-domain.org'), null);

  let state = createEmptyMailState();
  const reg = registerOrOpenMailbox(
    state,
    'Gleb.Test@gmail.com',
    'Gleb',
    [
      {
        id: 10,
        name: 'Hades',
        discountPercent: 50,
        originalPrice: '$20',
        finalPrice: '$10',
        storeUrl: 'https://store.steampowered.com/app/10/',
        platforms: 'Verified',
      },
    ],
    [],
    'ru',
  );
  assert.equal(reg.isNew, true);
  assert.equal(reg.account.email, 'gleb.test@gmail.com');
  state = reg.state;
  assert.equal(countUnreadForMailbox(state, 'gleb.test@gmail.com'), 2);

  // Sending to self creates both Sent and Inbox copy
  const sendRes = sendLocalMailMessage(state, 'gleb.test@gmail.com', 'gleb.test@gmail.com', 'Ping', 'Hello Deck');
  state = sendRes.state;
  assert.equal(countUnreadForMailbox(state, 'gleb.test@gmail.com'), 3);

  const firstMsg = state.messages.find((m) => m.folder === 'inbox' && m.subject === 'Ping');
  assert.ok(firstMsg);
  state = markMessageRead(state, firstMsg.id, true);
  assert.equal(countUnreadForMailbox(state, 'gleb.test@gmail.com'), 2);

  state = toggleMessageStar(state, firstMsg.id);
  assert.equal(state.messages.find((m) => m.id === firstMsg.id)?.starred, true);

  state = deleteMailMessage(state, firstMsg.id);
  assert.equal(state.messages.find((m) => m.id === firstMsg.id), undefined);
});

test('Gamepad POV/axis D-Pad decoder handles non-standard Xbox PC drivers', () => {
  const neutral = decodeDpadFromAxes([0, 0, 0, 0, 0, 0, 0, 0, 0, 3.28], '');
  assert.deepEqual(neutral, { up: false, down: false, left: false, right: false });

  const axDown = decodeDpadFromAxes([0, 0, 0, 0, 0, 0, 0, 1], '');
  assert.equal(axDown.down, true);
  assert.equal(axDown.up, false);

  const povUp = decodeDpadFromAxes([0, 0, 0, 0, 0, 0, 0, 0, 0, -1], '');
  assert.equal(povUp.up, true);

  const povLeft = decodeDpadFromAxes([0, 0, 0, 0, 0, 0, 0, 0, 0, 0.71], '');
  assert.equal(povLeft.left, true);
});

test('Spatial gamepad focus picks aligned neighbors in 2D grid', () => {
  const rects = [
    { left: 0, top: 0, right: 100, bottom: 50, width: 100, height: 50 },
    { left: 120, top: 0, right: 220, bottom: 50, width: 100, height: 50 },
    { left: 0, top: 70, right: 100, bottom: 120, width: 100, height: 50 },
    { left: 120, top: 70, right: 220, bottom: 120, width: 100, height: 50 },
  ];
  assert.equal(chooseNextSpatialCandidate(rects[0], rects, 'right', 0), 1);
  assert.equal(chooseNextSpatialCandidate(rects[0], rects, 'down', 0), 2);
  assert.equal(chooseNextSpatialCandidate(rects[3], rects, 'left', 3), 2);
  assert.equal(chooseNextSpatialCandidate(rects[3], rects, 'up', 3), 1);
});
