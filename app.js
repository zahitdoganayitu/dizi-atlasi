(() => {
  'use strict';

  const STORAGE_USER = 'dizi_user_state_v1';
  const STORAGE_POSTERS = 'dizi_posters_v1';

  const NEGATIVE_VIBES = new Set([
    'kasvetli-gercekci-felaket',
    'yerli-genclik-melodram',
    'sulu-karikatur-parodi',
    'belgesel-drama',
    'burokratik-kasvet',
    'genclik-melodram'
  ]);

  const TVMAZE_GENRE_MAP = {
    'Drama': 'Dram',
    'Action': 'Aksiyon',
    'Science-Fiction': 'Bilimkurgu',
    'Crime': 'Suç',
    'Thriller': 'Gerilim',
    'Mystery': 'Gizem',
    'Fantasy': 'Fantastik',
    'Adventure': 'Macera',
    'History': 'Tarih',
    'War': 'Savaş',
    'Comedy': 'Komedi',
    'Romance': 'Romantik',
    'Anime': 'Anime',
    'Animation': 'Animasyon',
    'Horror': 'Korku',
    'Documentary': 'Belgesel',
    'Sports': 'Spor',
    'Family': 'Gençlik'
  };

  const GENRE_TO_VIBE = {
    'Tarih': 'tarihsel-destan',
    'Savaş': 'savas-strateji',
    'Gizem': 'zeka-oyunu',
    'Suç': 'anti-kahraman',
    'Gerilim': 'seri-katil-gizem',
    'Bilimkurgu': 'yuksek-konsept-bilimkurgu',
    'Fantastik': 'epik-dunya',
    'Animasyon': 'stilize-animasyon',
    'Anime': 'stilize-animasyon',
    'Komedi': 'kuru-zeki-mizah',
    'Aksiyon': 'intikam-adalet'
  };

  const POSTER_GRADIENTS = {
    'Tarih': 'linear-gradient(155deg, #F6EBD8 0%, #EAD6B8 100%)',
    'Savaş': 'linear-gradient(155deg, #F3E5D8 0%, #E4CCB6 100%)',
    'Gizem': 'linear-gradient(155deg, #E3ECF8 0%, #CFDEF2 100%)',
    'Suç': 'linear-gradient(155deg, #E6E9F2 0%, #D2D8E8 100%)',
    'Bilimkurgu': 'linear-gradient(155deg, #E4EFF7 0%, #CCE0F0 100%)',
    'Fantastik': 'linear-gradient(155deg, #ECE7F8 0%, #DCD3F2 100%)',
    'Komedi': 'linear-gradient(155deg, #E4F3EC 0%, #CBE6DA 100%)',
    'Animasyon': 'linear-gradient(155deg, #F7E6EC 0%, #EBD0DB 100%)',
    'Anime': 'linear-gradient(155deg, #F7E6EC 0%, #EBD0DB 100%)',
    'Aksiyon': 'linear-gradient(155deg, #EAECE8 0%, #D8DDD5 100%)',
    'Dram': 'linear-gradient(155deg, #EFECE6 0%, #E0DBD1 100%)'
  };

  const FORYOU_TABS = [
    { id: 'all', label: 'Tümü' },
    { id: 'zirve-uyum', label: 'Zirve Uyum' },
    { id: 'zeka-gizem', label: 'Zeka & Gizem' },
    { id: 'destan-dunya', label: 'Destan & Dünya' },
    { id: 'bilimkurgu-kurgusal', label: 'Bilimkurgu' },
    { id: 'sicak-mola', label: 'Sıcak Mola' }
  ];

  const TR_PLATFORMS = ['Netflix', 'Max', 'Prime Video', 'Disney+', 'Apple TV+', 'GAİN', 'Exxen', 'TOD'];

  const COMMITMENT_FILTERS = [
    { id: 'all', label: 'Tüm Modlar' },
    { id: 'ended', label: '✓ Finali Belli (Bitmiş)' },
    { id: 'short', label: '☕ Çerezlik (≤35 dk)' },
    { id: 'mini', label: '🎯 Tek Oturuş (1 Sezon)' },
    { id: 'fast', label: '⚡ Hızlı Tempo' }
  ];

  const DNF_REASONS = ['S1 sarmadı', 'Sonradan bozdu', 'Ağır ilerledi', 'Ton uymadı'];

  // --- Yardımcılar ---
  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Depolama dolu veya gizli mod — sessizce geç
    }
  }

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function trNorm(str) {
    if (!str) return '';
    return String(str)
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i')
      .replace(/ō/g, 'o')
      .trim();
  }

  function formatRating(r) {
    if (r === null || r === undefined) return '—';
    return Number.isInteger(r) ? r.toFixed(1) : String(r);
  }

  function getTierInfo(r) {
    if (r === null || r === undefined) {
      return { cls: 'tier-unrated', label: 'İzlenecek', color: '#1B4FD8', star: '#1B4FD8', pill: '#EBF0FC' };
    }
    if (r >= 5.0) {
      return { cls: 'tier-5', label: 'Efsane', color: '#9A5B00', star: '#D97706', pill: '#FEF3C7' };
    }
    if (r >= 4.0) {
      return { cls: 'tier-4', label: 'Çok İyi', color: '#0D6852', star: '#107C60', pill: '#E1F5EE' };
    }
    if (r >= 3.0) {
      return { cls: 'tier-3', label: 'İdare Eder', color: '#2E5484', star: '#4672A6', pill: '#EBF2FA' };
    }
    return { cls: 'tier-1', label: 'Bana Göre Değil', color: '#9E2F46', star: '#C2415C', pill: '#FCECEF' };
  }

  function getMonogram(title) {
    const clean = String(title || '?').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toLocaleUpperCase('tr-TR');
    }
    return clean.slice(0, 2).toLocaleUpperCase('tr-TR') || 'DZ';
  }

  function getPosterGrad(genres) {
    if (Array.isArray(genres)) {
      for (const g of genres) {
        if (POSTER_GRADIENTS[g]) return POSTER_GRADIENTS[g];
      }
    }
    return 'linear-gradient(155deg, #E8EEF8 0%, #D8E1EE 100%)';
  }

  function toHttps(url) {
    if (!url || typeof url !== 'string') return '';
    return url.replace(/^http:\/\//i, 'https://');
  }

  // --- Durum Yönetimi ---
  const rawData = window.DIZI_DATA || { watchedShows: [], tasteAxes: [], discoverShows: [] };

  let userState = safeReadJSON(STORAGE_USER, {
    overrides: {},
    customShows: [],
    duelElo: {},
    duelCount: 0,
    myPlatforms: [],
    onlyMyPlatforms: false,
    seenSeasons: {},
    theme: 'light'
  });
  if (!userState || typeof userState !== 'object') userState = {};
  if (!userState.overrides) userState.overrides = {};
  if (!Array.isArray(userState.customShows)) userState.customShows = [];
  if (!userState.duelElo || typeof userState.duelElo !== 'object') userState.duelElo = {};
  if (typeof userState.duelCount !== 'number') userState.duelCount = 0;
  if (!Array.isArray(userState.myPlatforms)) userState.myPlatforms = [];
  if (typeof userState.onlyMyPlatforms !== 'boolean') userState.onlyMyPlatforms = false;
  if (!userState.seenSeasons || typeof userState.seenSeasons !== 'object') userState.seenSeasons = {};
  if (!userState.theme) userState.theme = 'light';

  const posterCache = safeReadJSON(STORAGE_POSTERS, {});
  const posterFailed = new Set();

  const ui = {
    activeTab: 'archive',
    archiveQuery: '',
    archiveSort: 'rating-desc',
    archiveView: 'grid', // 'grid' | 'list'
    archiveTier: 'all',  // 'all' | '5' | '4' | '3' | '1' | 'unrated'
    archiveGenre: 'all',
    forYouCat: 'all',
    forYouCommit: 'all',
    seasonScope: 'mine',
    seasonWindowDays: 365,
    liveWebDrops: [],
    liveRefreshing: false,
    discoverQuery: '',
    discoverRemoteResults: [],
    discoverLoading: false,
    rouletteMood: 'all',
    roulettePickId: null,
    openShowId: null,
    confirmingReset: false
  };

  let allShows = [];
  let showById = new Map();
  const ephemeralShows = new Map();
  let tasteModel = null;

  function persistUserState() {
    safeWriteJSON(STORAGE_USER, userState);
  }

  let posterPersistTimer = null;
  function persistPosterCache() {
    clearTimeout(posterPersistTimer);
    posterPersistTimer = setTimeout(() => {
      safeWriteJSON(STORAGE_POSTERS, posterCache);
    }, 400);
  }

  // --- Veri Birleştirme & Canlı Öneri Motoru ---
  function rebuildCatalogAndScores() {
    const merged = [];
    const seenIds = new Set();

    for (const s of rawData.watchedShows) {
      seenIds.add(s.id);
      merged.push(applyUserOverride({ ...s, inInitialArchive: true, source: 'watched' }));
    }

    for (const s of rawData.discoverShows) {
      if (seenIds.has(s.id)) continue;
      seenIds.add(s.id);
      merged.push(applyUserOverride({ ...s, rating: null, inInitialArchive: false, source: 'discover' }));
    }

    for (const s of userState.customShows) {
      if (!s || !s.id || seenIds.has(s.id)) continue;
      seenIds.add(s.id);
      merged.push(applyUserOverride({ ...s, inInitialArchive: false, source: 'external' }));
    }

    allShows = merged;
    showById = new Map(merged.map((s) => [s.id, s]));

    tasteModel = buildTasteModel(merged);

    for (const s of merged) {
      const match = scoreShowForUser(s, tasteModel);
      s.matchScore = match.percent;
      s.liveReason = match.reason;
    }

    updateHeaderSubtitle();
  }

  function applyUserOverride(base) {
    const ov = userState.overrides[base.id];
    let rating = base.rating ?? null;
    let status = rating !== null ? 'watched' : (base.status || (base.inInitialArchive ? 'watchlist' : 'none'));
    let hasDual = Boolean(base.altRating && base.id === 'rings-of-power');

    let dnfReason = base.dnfReason || null;
    if (ov) {
      if (ov.rating !== undefined) rating = ov.rating;
      if (ov.status === 'dnf') {
        status = 'dnf';
        rating = null;
        dnfReason = ov.dnfReason || 'Yarım bırakıldı';
      } else if (rating !== null && rating > 0) {
        status = 'watched';
      } else if (ov.status) {
        status = ov.status;
      }
      if (ov.unifiedDual || ov.rating !== undefined) {
        hasDual = false;
      }
    }

    const duelElo = userState.duelElo[base.id] || 1500;
    const inArchive = rating !== null || status === 'watchlist' || status === 'dnf' || (base.inInitialArchive && status !== 'none');

    // Normalize trPlatforms if external/custom show
    let trPlatforms = Array.isArray(base.trPlatforms) ? base.trPlatforms : [];
    if (!trPlatforms.length && base.platform) {
      trPlatforms = TR_PLATFORMS.filter((p) => base.platform.toLowerCase().includes(p.toLowerCase()));
    }

    return {
      ...base,
      rating,
      status,
      dnfReason,
      duelElo,
      trPlatforms,
      hasDual,
      inArchive
    };
  }

  function buildTasteModel(shows) {
    const vibeWeight = new Map();
    const vibeCount = new Map();
    const genreWeight = new Map();
    const genreCount = new Map();
    const paceWeight = new Map();
    const topContributorsByVibe = new Map();
    const titleLookup = new Map();

    const ratedShows = shows.filter((s) => s.rating !== null && s.rating > 0);

    for (const s of shows) {
      titleLookup.set(trNorm(s.title), s);
      if (s.origTitle) titleLookup.set(trNorm(s.origTitle), s);
    }

    for (const s of ratedShows) {
      const r = s.rating;
      let w = 0;
      if (r >= 4.5) {
        w = (r - 3.25) * 1.6;
      } else if (r >= 3.5) {
        w = (r - 3.25) * 0.9;
      } else {
        w = -Math.pow(3.25 - r, 1.35);
      }

      for (const v of s.vibes || []) {
        vibeWeight.set(v, (vibeWeight.get(v) || 0) + w);
        vibeCount.set(v, (vibeCount.get(v) || 0) + 1);
        if (r >= 4.0) {
          const list = topContributorsByVibe.get(v) || [];
          list.push(s);
          topContributorsByVibe.set(v, list);
        }
      }

      for (const g of s.genres || []) {
        genreWeight.set(g, (genreWeight.get(g) || 0) + w * 0.55);
        genreCount.set(g, (genreCount.get(g) || 0) + 1);
      }

      // İkili Kıyas (Duel Elo) kazananlarına ekstra ağırlık çarpanı
      if (s.duelElo && s.duelElo !== 1500) {
        const eloBoost = (s.duelElo - 1500) / 220;
        for (const v of s.vibes || []) {
          vibeWeight.set(v, (vibeWeight.get(v) || 0) + eloBoost * 0.55);
        }
      }

      if (s.pace) {
        paceWeight.set(s.pace, (paceWeight.get(s.pace) || 0) + w * 0.35);
      }
    }

    // Yarım bırakılan (DNF) dizilerden güçlü negatif sinyal üret
    const dnfShows = shows.filter((s) => s.status === 'dnf');
    for (const s of dnfShows) {
      const pen = -1.65;
      for (const v of s.vibes || []) {
        vibeWeight.set(v, (vibeWeight.get(v) || 0) + pen);
        vibeCount.set(v, (vibeCount.get(v) || 0) + 1);
      }
      for (const g of s.genres || []) {
        genreWeight.set(g, (genreWeight.get(g) || 0) + pen * 0.45);
        genreCount.set(g, (genreCount.get(g) || 0) + 1);
      }
      if (s.dnfReason === 'Ağır ilerledi') {
        paceWeight.set('orta', (paceWeight.get('orta') || 0) - 0.9);
        paceWeight.set('agir-atmosferik', (paceWeight.get('agir-atmosferik') || 0) - 1.6);
      }
    }

    for (const [v, list] of topContributorsByVibe.entries()) {
      list.sort((a, b) => (b.rating - a.rating) || ((b.imdb || 0) - (a.imdb || 0)));
      topContributorsByVibe.set(v, list);
    }

    return { vibeWeight, vibeCount, genreWeight, genreCount, paceWeight, topContributorsByVibe, titleLookup, ratedShows };
  }

  function scoreShowForUser(show, model) {
    let raw = 0;
    const vibes = show.vibes || [];
    const genres = show.genres || [];

    if (vibes.length > 0) {
      let vSum = 0;
      for (const v of vibes) {
        const total = model.vibeWeight.get(v) || 0;
        const cnt = model.vibeCount.get(v) || 1;
        const avg = total / Math.pow(cnt, 0.55);
        vSum += avg;
        if (NEGATIVE_VIBES.has(v)) {
          vSum -= 2.1;
        }
      }
      raw += (vSum / Math.pow(vibes.length, 0.65)) * 1.35;
    }

    if (genres.length > 0) {
      let gSum = 0;
      for (const g of genres) {
        const total = model.genreWeight.get(g) || 0;
        const cnt = model.genreCount.get(g) || 1;
        gSum += total / Math.pow(cnt, 0.6);
      }
      raw += (gSum / Math.pow(genres.length, 0.7)) * 0.8;
    }

    if (show.pace && model.paceWeight.has(show.pace)) {
      const pVal = model.paceWeight.get(show.pace);
      raw += Math.max(-0.5, Math.min(0.7, pVal * 0.04));
    }

    // becauseOf dizilerinin güncel kullanıcı puanlarına göre canlı etki
    const liveAnchors = [];
    if (Array.isArray(show.becauseOf)) {
      let anchorDelta = 0;
      for (const name of show.becauseOf) {
        const ref = model.titleLookup.get(trNorm(name));
        if (ref && ref.rating !== null) {
          liveAnchors.push(ref);
          if (ref.rating >= 4.5) anchorDelta += (ref.rating - 3.5) * 0.85;
          else if (ref.rating >= 3.5) anchorDelta += (ref.rating - 3.3) * 0.45;
          else anchorDelta -= Math.pow(3.5 - ref.rating, 1.3) * 1.1;
        }
      }
      raw += anchorDelta;
    }

    if (show.imdb) {
      raw += Math.max(-0.5, (show.imdb - 7.4) * 0.35);
    }

    if (show.category === 'zirve-uyum') raw += 0.55;

    // 44..98 bandına yumuşak projeksiyon
    const sigmoid = 1 / (1 + Math.exp(-0.28 * (raw - 4.4)));
    const percent = Math.round(Math.max(52, Math.min(97, 54 + sigmoid * 44)));

    // Dinamik Türkçe gerekçe ("Vikings (5.0) ve Shōgun (4.5) sevdiğin için")
    let topRefs = liveAnchors.filter((r) => r.rating >= 4.0);
    if (topRefs.length < 2) {
      const seen = new Set(topRefs.map((r) => r.id));
      for (const v of vibes) {
        for (const cand of model.topContributorsByVibe.get(v) || []) {
          if (cand.id !== show.id && !seen.has(cand.id)) {
            seen.add(cand.id);
            topRefs.push(cand);
            if (topRefs.length >= 2) break;
          }
        }
        if (topRefs.length >= 2) break;
      }
    }

    let reason = show.whyMatch || '';
    if (topRefs.length >= 2) {
      const a = `${topRefs[0].title} (${formatRating(topRefs[0].rating)})`;
      const b = `${topRefs[1].title} (${formatRating(topRefs[1].rating)})`;
      reason = show.whyMatch
        ? `${a} ve ${b} sevdiğin için · ${show.whyMatch}`
        : `${a} ve ${b} çizgisindeki ortak atmosfer ve tempo`;
    } else if (topRefs.length === 1) {
      const a = `${topRefs[0].title} (${formatRating(topRefs[0].rating)})`;
      reason = `${a} sevdiğin için benzer tonda güçlü aday`;
    } else if (!reason) {
      reason = `${(genres.slice(0, 2).join(' · ') || 'Genel seçki')} ekseninde uyumlu öneri`;
    }

    return { percent, reason };
  }

  function getSimilarShows(target, limit = 8) {
    if (!target) return [];
    const tVibes = new Set(target.vibes || []);
    const tGenres = new Set(target.genres || []);
    const tBecause = new Set((target.becauseOf || []).map(trNorm));
    const tNormTitle = trNorm(target.title);
    const tNormOrig = trNorm(target.origTitle);

    const scored = [];
    for (const cand of allShows) {
      if (cand.id === target.id) continue;
      let s = 0;

      for (const v of cand.vibes || []) {
        if (tVibes.has(v)) s += 3.2;
      }
      for (const g of cand.genres || []) {
        if (tGenres.has(g)) s += 1.35;
      }
      if (target.pace && cand.pace && target.pace === cand.pace) {
        s += 0.7;
      }
      if (tBecause.has(trNorm(cand.title)) || tBecause.has(trNorm(cand.origTitle))) {
        s += 2.5;
      }
      if (Array.isArray(cand.becauseOf)) {
        for (const b of cand.becauseOf) {
          const bn = trNorm(b);
          if (bn === tNormTitle || (tNormOrig && bn === tNormOrig)) s += 2.5;
        }
      }

      if (s > 0.8) {
        const quality = (cand.rating || (cand.imdb ? cand.imdb / 2 : 3.8)) * 0.14;
        scored.push({ show: cand, score: s + quality });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((x) => x.show);
  }

  // --- Kullanıcı Aksiyonları ---
  function setShowRating(showId, newRating, extra = {}) {
    let show = showById.get(showId) || ephemeralShows.get(showId);
    if (!show) return;
    if (!showById.has(showId)) {
      ephemeralShows.delete(showId);
      show = ensureExternalShowRegistered(show);
    }

    const cleanRating = newRating === null ? null : Math.round(Number(newRating) * 2) / 2;
    const prev = userState.overrides[showId] || {};
    userState.overrides[showId] = {
      ...prev,
      rating: cleanRating,
      status: cleanRating !== null ? 'watched' : (extra.status || 'watchlist'),
      unifiedDual: extra.unifiedDual || prev.unifiedDual || (showId === 'rings-of-power'),
      updatedAt: Date.now()
    };

    persistUserState();
    rebuildCatalogAndScores();
    refreshCurrentTabPreservingScroll();

    if (ui.openShowId === showId) {
      renderSheetContent(showById.get(showId));
    }

    if (extra.toastMsg) {
      showToast(extra.toastMsg);
    } else if (cleanRating !== null) {
      showToast(`${show.title}: ${formatRating(cleanRating)} puan verildi`);
    } else {
      showToast(`${show.title} izleneceklere alındı`);
    }
  }

  function toggleWatchlist(showId) {
    let show = showById.get(showId) || ephemeralShows.get(showId);
    if (!show) return;
    if (!showById.has(showId)) {
      ephemeralShows.delete(showId);
      show = ensureExternalShowRegistered(show);
    }

    const prev = userState.overrides[showId] || {};
    if (show.rating !== null) {
      // Puanlı diziyi izleneceklere çek (puanı kaldır)
      userState.overrides[showId] = {
        ...prev,
        rating: null,
        status: 'watchlist',
        updatedAt: Date.now()
      };
      persistUserState();
      rebuildCatalogAndScores();
      refreshCurrentTabPreservingScroll();
      if (ui.openShowId === showId) renderSheetContent(showById.get(showId));
      showToast('Puan kaldırıldı, izleneceklere alındı');
      return;
    }

    const nextStatus = show.status === 'watchlist' ? 'none' : 'watchlist';
    userState.overrides[showId] = {
      ...prev,
      rating: null,
      status: nextStatus,
      updatedAt: Date.now()
    };

    persistUserState();
    rebuildCatalogAndScores();
    refreshCurrentTabPreservingScroll();
    if (ui.openShowId === showId) renderSheetContent(showById.get(showId));
    showToast(nextStatus === 'watchlist' ? 'İzleneceklere atıldı' : 'Listeden çıkarıldı');
  }


  function setShowDNF(showId, reason = 'S1 sarmadı') {
    let show = showById.get(showId) || ephemeralShows.get(showId);
    if (!show) return;
    if (!showById.has(showId)) {
      ephemeralShows.delete(showId);
      show = ensureExternalShowRegistered(show);
    }
    const prev = userState.overrides[showId] || {};
    const isToggleOff = show.status === 'dnf' && !reason;
    userState.overrides[showId] = {
      ...prev,
      rating: null,
      status: isToggleOff ? 'none' : 'dnf',
      dnfReason: isToggleOff ? null : (reason || prev.dnfReason || 'S1 sarmadı'),
      updatedAt: Date.now()
    };
    persistUserState();
    rebuildCatalogAndScores();
    refreshCurrentTabPreservingScroll();
    if (ui.openShowId === showId) renderSheetContent(showById.get(showId));
    showToast(isToggleOff ? `${show.title} yarım bırakılanlardan çıkarıldı` : `${show.title}: Yarım bırakıldı (${reason})`);
  }

  function applyTheme() {
    const isDark = userState.theme === 'warm-dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'warm-dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const iconEl = document.getElementById('themeToggleIcon');
    if (iconEl) iconEl.textContent = isDark ? '☀' : '☾';
    const metaTheme = document.getElementById('metaThemeColor');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#15171C' : '#F5F6F3');
  }

  function toggleTheme() {
    userState.theme = userState.theme === 'warm-dark' ? 'light' : 'warm-dark';
    persistUserState();
    applyTheme();
    showToast(userState.theme === 'warm-dark' ? 'Sıcak gece teması açıldı' : 'Studio Alabaster aydınlık tema');
  }

  // =========================================================================
  // İKİLİ KIYAS (HEAD-TO-HEAD DUEL) MOTORU — Puan Yığılmasını Çözen Elo Kalibrasyonu
  // =========================================================================
  let lastDuelPairKey = '';

  function pickDuelPair() {
    const pool = allShows.filter((s) => s.rating !== null && s.rating >= 3.0);
    if (pool.length < 2) return null;

    // %75 olasılıkla aynı veya çok yakın yıldız puanlı iki diziyi eşleştir (4.5 vs 4.5 gibi)
    for (let attempt = 0; attempt < 18; attempt++) {
      const a = pool[Math.floor(Math.random() * pool.length)];
      const sameBand = pool.filter((b) => b.id !== a.id && Math.abs(b.rating - a.rating) <= (attempt < 12 ? 0.01 : 0.5));
      const candidates = sameBand.length ? sameBand : pool.filter((b) => b.id !== a.id);
      const b = candidates[Math.floor(Math.random() * candidates.length)];
      const pairKey = [a.id, b.id].sort().join('::');
      if (pairKey !== lastDuelPairKey || pool.length <= 2) {
        lastDuelPairKey = pairKey;
        return [a, b];
      }
    }
    return [pool[0], pool[1]];
  }

  function recordDuelResult(winnerId, loserId) {
    const rA = userState.duelElo[winnerId] || 1500;
    const rB = userState.duelElo[loserId] || 1500;
    const expA = 1 / (1 + Math.pow(10, (rB - rA) / 400));
    const K = 28;
    userState.duelElo[winnerId] = Math.round(rA + K * (1 - expA));
    userState.duelElo[loserId] = Math.round(rB + K * (0 - (1 - expA)));
    userState.duelCount = (userState.duelCount || 0) + 1;
    persistUserState();
    rebuildCatalogAndScores();
    refreshCurrentTabPreservingScroll();
  }

  function openDuelSheet() {
    ui.openShowId = '__duel__';
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById('detailSheet');
    const body = document.getElementById('sheetBody');
    if (!backdrop || !sheet || !body) return;

    backdrop.hidden = false;
    sheet.hidden = false;

    const renderNextDuel = () => {
      const pair = pickDuelPair();
      if (!pair) {
        body.innerHTML = `<p class="section-sub">Kıyas için en az 2 puanlı dizi gerekiyor.</p>`;
        return;
      }
      const [a, b] = pair;
      body.innerHTML = `
        <div class="sheet-close-row" style="margin-bottom:6px">
          <h2 class="sheet-title" id="sheetTitle">⚔ Hangisi Daha İyiydi?</h2>
          <button type="button" class="sheet-close-btn" id="sheetCloseBtn" aria-label="Kapat">✕</button>
        </div>
        <p class="section-sub" style="margin:0 0 8px">Aynı puan bandındaki dizilerini yarıştırarak gerçek zirve sıralamanı ve öneri hassasiyetini keskinleştir (${userState.duelCount || 0} kıyas yapıldı).</p>
        <div class="duel-grid">
          <button type="button" class="duel-card" id="duelPickA">
            <div class="duel-poster">${renderPosterHTML(a, renderScoreBadge(a))}</div>
            <h3 class="duel-card-title">${esc(a.title)}</h3>
            <p class="duel-card-meta">${esc(a.year || '')} · ${(a.genres || []).slice(0, 2).map(esc).join(', ')}</p>
            <span class="duel-pick-pill">Bunu Seç</span>
          </button>
          <button type="button" class="duel-card" id="duelPickB">
            <div class="duel-poster">${renderPosterHTML(b, renderScoreBadge(b))}</div>
            <h3 class="duel-card-title">${esc(b.title)}</h3>
            <p class="duel-card-meta">${esc(b.year || '')} · ${(b.genres || []).slice(0, 2).map(esc).join(', ')}</p>
            <span class="duel-pick-pill">Bunu Seç</span>
          </button>
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn-secondary" id="duelSkipBtn" style="flex:1">Kararsızım · Başka İkili</button>
          <button type="button" class="btn-secondary" id="duelSeeTopBtn" style="flex:1">Zirve Sıralamamı Gör</button>
        </div>
      `;

      observePostersIn(body);
      body.querySelectorAll('.poster-box[data-poster-key]').forEach((box) => {
        const k = box.getAttribute('data-poster-key');
        const pq = box.getAttribute('data-poster-query');
        if (k && pq && !posterCache[k] && !posterFailed.has(k)) enqueuePosterFetch(k, pq);
      });

      document.getElementById('sheetCloseBtn')?.addEventListener('click', closeShowSheet);
      document.getElementById('duelSkipBtn')?.addEventListener('click', renderNextDuel);
      document.getElementById('duelSeeTopBtn')?.addEventListener('click', () => {
        closeShowSheet();
        switchTab('taste');
      });
      document.getElementById('duelPickA')?.addEventListener('click', () => {
        recordDuelResult(a.id, b.id);
        showToast(`${a.title} öne geçti (#${userState.duelCount})`);
        renderNextDuel();
      });
      document.getElementById('duelPickB')?.addEventListener('click', () => {
        recordDuelResult(b.id, a.id);
        showToast(`${b.title} öne geçti (#${userState.duelCount})`);
        renderNextDuel();
      });
    };

    renderNextDuel();
    body.scrollTop = 0;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      sheet.classList.add('is-open');
    });
  }

  function ensureExternalShowRegistered(extShow) {
    if (showById.has(extShow.id)) return showById.get(extShow.id);
    userState.customShows.push(extShow);
    persistUserState();
    rebuildCatalogAndScores();
    return showById.get(extShow.id);
  }

  // --- TVMaze Gerçek Afiş Kuyruğu (IntersectionObserver + 4 Eşzamanlı İstek) ---
  const posterQueue = [];
  const posterInFlight = new Set();
  let activePosterFetches = 0;
  const MAX_CONCURRENT_POSTERS = 4;
  let posterObserver = null;

  function initPosterObserver() {
    if (!('IntersectionObserver' in window)) return;
    posterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          posterObserver.unobserve(el);
          const key = el.getAttribute('data-poster-key');
          const query = el.getAttribute('data-poster-query');
          if (!key || !query) continue;
          if (posterCache[key]) {
            applyPosterToElement(el, posterCache[key]);
          } else if (!posterFailed.has(key)) {
            enqueuePosterFetch(key, query);
          }
        }
      },
      { root: null, rootMargin: '280px 0px' }
    );
  }

  function observePostersIn(container) {
    if (!container) return;
    const boxes = container.querySelectorAll('.poster-box[data-poster-key]');
    boxes.forEach((box) => {
      const key = box.getAttribute('data-poster-key');
      const direct = box.getAttribute('data-poster-direct');
      if (direct) {
        posterCache[key] = direct;
        applyPosterToElement(box, direct);
        return;
      }
      if (posterCache[key]) {
        applyPosterToElement(box, posterCache[key]);
        return;
      }
      if (posterObserver) {
        posterObserver.observe(box);
      } else {
        const q = box.getAttribute('data-poster-query');
        if (q && !posterFailed.has(key)) enqueuePosterFetch(key, q);
      }
    });
  }

  function applyPosterToElement(box, url) {
    if (!box || !url) return;
    let img = box.querySelector('img.poster-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'poster-img';
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onload = () => img.classList.add('is-loaded');
      img.onerror = () => img.remove();
      box.appendChild(img);
    }
    if (img.src !== url) {
      img.src = url;
    } else if (img.complete && img.naturalWidth > 0) {
      img.classList.add('is-loaded');
    }
  }

  function enqueuePosterFetch(key, query) {
    if (posterCache[key] || posterInFlight.has(key) || posterFailed.has(key)) return;
    if (posterQueue.some((item) => item.key === key)) return;
    posterQueue.push({ key, query });
    pumpPosterQueue();
  }

  function pumpPosterQueue() {
    while (activePosterFetches < MAX_CONCURRENT_POSTERS && posterQueue.length > 0) {
      const { key, query } = posterQueue.shift();
      if (posterCache[key] || posterInFlight.has(key)) continue;
      posterInFlight.add(key);
      activePosterFetches++;

      fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(query)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const imgUrl = toHttps(data?.image?.medium || data?.image?.original);
          if (imgUrl) {
            posterCache[key] = imgUrl;
            persistPosterCache();
            document.querySelectorAll(`.poster-box[data-poster-key="${CSS.escape(key)}"]`).forEach((el) => {
              applyPosterToElement(el, imgUrl);
            });
          } else {
            posterFailed.add(key);
          }
        })
        .catch(() => {
          posterFailed.add(key);
        })
        .finally(() => {
          posterInFlight.delete(key);
          activePosterFetches--;
          pumpPosterQueue();
        });
    }
  }

  // --- Poster HTML Üretici ---
  function renderPosterHTML(show, badgeHTML = '') {
    const grad = getPosterGrad(show.genres);
    const mono = getMonogram(show.title);
    const topGenre = (show.genres && show.genres[0]) || 'Dizi';
    const query = show.tvmazeQuery || show.origTitle || show.title;
    const directUrl = toHttps(show.posterUrl || posterCache[show.id] || '');

    return `
      <div class="poster-box"
           style="--poster-grad: ${grad}"
           data-poster-key="${esc(show.id)}"
           data-poster-query="${esc(query)}"
           ${directUrl ? `data-poster-direct="${esc(directUrl)}"` : ''}>
        <div class="poster-fallback-top">
          <span>${esc(show.year || '')}</span>
          <span>${esc(topGenre)}</span>
        </div>
        <div class="poster-monogram" aria-hidden="true">${esc(mono)}</div>
        <div class="poster-fallback-title">${esc(show.title)}</div>
        ${badgeHTML ? `<div class="poster-badge-float">${badgeHTML}</div>` : ''}
      </div>
    `;
  }

  function renderScoreBadge(show) {
    const unseenRecent = isUnseenRecentSeason(show, 210);
    const newSeasonChip = unseenRecent ? `<span class="tier-pill tier-5" style="margin-right:4px">Yeni S${show.latestSeason.number}</span>` : '';
    if (show.hasDual) {
      return `<span class="tier-pill tier-4" title="İki ayrı not: 4.0 ve 3.5">4.0 ⇄ 3.5</span>`;
    }
    if (show.status === 'dnf') {
      return `<span class="tier-pill tier-dnf">✕ Yarım</span>`;
    }
    if (show.rating === null || show.rating === undefined) {
      if (show.status === 'watchlist') {
        return `<span class="tier-pill tier-unrated">İzlenecek</span>`;
      }
      return '';
    }
    const tier = getTierInfo(show.rating);
    return `${newSeasonChip}<span class="tier-pill ${tier.cls}"><span class="star-ic">★</span>${formatRating(show.rating)}</span>`;
  }

  // --- Üst Başlık Özeti ---
  function updateHeaderSubtitle() {
    const archiveShows = allShows.filter((s) => s.inArchive);
    const rated = archiveShows.filter((s) => s.rating !== null);
    const waiting = archiveShows.filter((s) => s.rating === null && s.status === 'watchlist');
    const dnfList = archiveShows.filter((s) => s.status === 'dnf');
    const avg = rated.length
      ? (rated.reduce((acc, s) => acc + s.rating, 0) / rated.length).toFixed(2)
      : '0.00';
    const sub = document.getElementById('headerSubtitle');
    if (sub) {
      sub.textContent = `${rated.length} puanlı · ${waiting.length} bekleyen · Ort. ${avg}`;
    }
    updateSeasonsTabBadge();
  }

  // --- Sekme Yönlendirme ---
  function switchTab(tabId) {
    ui.activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });

    const mainScroll = document.getElementById('mainScroll');
    if (mainScroll) mainScroll.scrollTop = 0;

    renderActiveTab();
  }

  function refreshCurrentTabPreservingScroll() {
    if (ui.activeTab === 'archive' && document.getElementById('archiveDynamicZone')) {
      renderArchiveDynamicZone();
      return;
    }
    if (ui.activeTab === 'discover' && document.getElementById('discoverDynamicZone')) {
      renderDiscoverDynamicZone();
      return;
    }
    const mainScroll = document.getElementById('mainScroll');
    const prevTop = mainScroll ? mainScroll.scrollTop : 0;
    renderActiveTab();
    if (mainScroll) mainScroll.scrollTop = prevTop;
  }

  function renderActiveTab() {
    const host = document.getElementById('tabContent');
    if (!host) return;

    if (ui.activeTab === 'archive') {
      renderArchiveTab(host);
    } else if (ui.activeTab === 'foryou') {
      renderForYouTab(host);
    } else if (ui.activeTab === 'seasons') {
      renderNewSeasonsTab(host);
    } else if (ui.activeTab === 'discover') {
      renderDiscoverTab(host);
    } else if (ui.activeTab === 'taste') {
      renderTasteTab(host);
      document.getElementById('tasteDuelBtn')?.addEventListener('click', openDuelSheet);
    }

    observePostersIn(host);
  }

  // =========================================================================
  // 1. SEKME: ARŞİVİM
  // =========================================================================
  function renderArchiveTab(host) {
    host.innerHTML = `
      <div id="archiveHeaderZone"></div>
      <div class="toolbar-row">
        <div class="search-field">
          <svg class="search-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="16.2" y2="16.2"></line>
          </svg>
          <input type="search" id="archiveSearchInput" placeholder="Arşivinde dizi, tür veya not ara..." value="${esc(ui.archiveQuery)}" autocomplete="off">
          <button type="button" class="clear-input-btn" id="archiveClearBtn" aria-label="Aramayı temizle" ${ui.archiveQuery ? '' : 'hidden'}>×</button>
        </div>
      </div>
      <div class="sub-toolbar">
        <select class="sort-select" id="archiveSortSelect" aria-label="Sıralama ölçütü">
          <option value="rating-desc" ${ui.archiveSort === 'rating-desc' ? 'selected' : ''}>Puan: Yüksekten Düşüğe</option>
          <option value="rating-asc" ${ui.archiveSort === 'rating-asc' ? 'selected' : ''}>Puan: Düşükten Yükseğe</option>
          <option value="imdb-diff" ${ui.archiveSort === 'imdb-diff' ? 'selected' : ''}>IMDb Farkı (En Aykırı)</option>
          <option value="year-desc" ${ui.archiveSort === 'year-desc' ? 'selected' : ''}>Yıl: Yeniden Eskiye</option>
          <option value="title-asc" ${ui.archiveSort === 'title-asc' ? 'selected' : ''}>İsim: A–Z</option>
        </select>
        <div class="view-toggle" role="group" aria-label="Görünüm seçici">
          <button type="button" class="view-btn ${ui.archiveView === 'grid' ? 'is-active' : ''}" data-view="grid" aria-label="Poster görünümü">Poster</button>
          <button type="button" class="view-btn ${ui.archiveView === 'list' ? 'is-active' : ''}" data-view="list" aria-label="Liste görünümü">Liste</button>
        </div>
      </div>
      <div id="archiveDynamicZone"></div>
    `;

    const input = document.getElementById('archiveSearchInput');
    const clearBtn = document.getElementById('archiveClearBtn');
    input.addEventListener('input', () => {
      ui.archiveQuery = input.value;
      clearBtn.hidden = !ui.archiveQuery;
      renderArchiveDynamicZone();
    });
    clearBtn.addEventListener('click', () => {
      ui.archiveQuery = '';
      input.value = '';
      clearBtn.hidden = true;
      renderArchiveDynamicZone();
      input.focus();
    });

    document.getElementById('archiveSortSelect').addEventListener('change', (e) => {
      ui.archiveSort = e.target.value;
      renderArchiveDynamicZone();
    });

    host.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.archiveView = btn.getAttribute('data-view');
        host.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderArchiveDynamicZone();
      });
    });

    renderArchiveDynamicZone();
  }

  function renderArchiveDynamicZone() {
    const headerZone = document.getElementById('archiveHeaderZone');
    const dynZone = document.getElementById('archiveDynamicZone');
    if (!dynZone || !headerZone) return;

    const archiveShows = allShows.filter((s) => s.inArchive);
    const rated = archiveShows.filter((s) => s.rating !== null);
    const waiting = archiveShows.filter((s) => s.rating === null && s.status === 'watchlist');
    const dnfList = archiveShows.filter((s) => s.status === 'dnf');
    const avg = rated.length
      ? (rated.reduce((acc, s) => acc + s.rating, 0) / rated.length).toFixed(2)
      : '0.00';

    const terminalShow = showById.get('the-terminal-list');
    const ringsShow = showById.get('rings-of-power');

    let spotlightsHTML = '';
    if ((terminalShow && terminalShow.rating === null && terminalShow.inArchive) || (ringsShow && ringsShow.hasDual)) {
      spotlightsHTML = `<div class="spotlight-stack">
        ${terminalShow && terminalShow.rating === null && terminalShow.inArchive ? `
          <button type="button" class="spotlight-card" data-open-show="the-terminal-list">
            <div class="spotlight-meta">
              <div class="spotlight-kicker">PUAN BEKLİYOR · DOKUN VE PUANLA</div>
              <div class="spotlight-title">${esc(terminalShow.title)} (${terminalShow.year})</div>
            </div>
            <span class="mini-action-btn">Puan Ver</span>
          </button>
        ` : ''}
        ${ringsShow && ringsShow.hasDual ? `
          <div class="spotlight-card is-amber">
            <div class="spotlight-meta" data-open-show="rings-of-power" style="cursor:pointer">
              <div class="spotlight-kicker">İKİ AYRI NOT · TEK DOKUNUŞLA BİRLEŞTİR</div>
              <div class="spotlight-title">Güç Yüzükleri · 4.0 ⇄ 3.5</div>
            </div>
            <div class="dual-actions">
              <button type="button" class="mini-action-btn amber" data-unify-rings="4">4.0</button>
              <button type="button" class="mini-action-btn amber" data-unify-rings="3.5">3.5</button>
            </div>
          </div>
        ` : ''}
      </div>`;
    }

    headerZone.innerHTML = `
      <div class="stats-strip">
        <span><strong>${rated.length}</strong> puanlı<span class="stats-dot">·</span><strong>${waiting.length}</strong> bekleyen</span>
        <span>Ortalama <strong>★ ${avg}</strong></span>
      </div>
      ${spotlightsHTML}
      <button type="button" class="duel-banner-btn" id="archiveDuelBtn">
        <div class="duel-banner-left">
          <strong>⚔ İkili Kıyas ile Kalibre Et</strong>
          <span>Aynı puanlı dizilerinden hangisi gerçek favorin? (${userState.duelCount || 0} düello)</span>
        </div>
        <span class="mini-action-btn">Başla</span>
      </button>
    `;

    // Kademe sayıları
    const counts = {
      all: archiveShows.length,
      '5': archiveShows.filter((s) => s.rating !== null && s.rating >= 5.0).length,
      '4': archiveShows.filter((s) => (s.rating !== null && s.rating >= 4.0 && s.rating < 5.0) || (s.hasDual && s.altRating >= 4.0)).length,
      '3': archiveShows.filter((s) => s.rating !== null && s.rating >= 3.0 && s.rating < 4.0).length,
      '1': archiveShows.filter((s) => s.rating !== null && s.rating < 3.0).length,
      unrated: waiting.length
    };

    const tierChips = [
      { id: 'all', label: 'Tümü', count: counts.all },
      { id: '5', label: '5.0 Efsane', count: counts['5'] },
      { id: '4', label: '4–4.5 Çok İyi', count: counts['4'] },
      { id: '3', label: '3–3.5 İdare Eder', count: counts['3'] },
      { id: '1', label: '1–2.5 Bana Göre Değil', count: counts['1'] },
      { id: 'unrated', label: 'Puansız / İzlenecek', count: counts.unrated },
      ...(dnfList.length > 0 ? [{ id: 'dnf', label: '✕ Yarım Bırakılan', count: dnfList.length }] : [])
    ];

    // Tür kapsülleri
    const genreCounts = new Map();
    for (const s of archiveShows) {
      for (const g of s.genres || []) {
        genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      }
    }
    const topGenres = [...genreCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([g]) => g);

    // Filtreleme
    const q = trNorm(ui.archiveQuery);
    let filtered = archiveShows.filter((s) => {
      if (ui.archiveTier === '5' && !(s.rating !== null && s.rating >= 5.0)) return false;
      if (ui.archiveTier === '4' && !((s.rating !== null && s.rating >= 4.0 && s.rating < 5.0) || (s.hasDual && s.altRating >= 4.0))) return false;
      if (ui.archiveTier === '3' && !(s.rating !== null && s.rating >= 3.0 && s.rating < 4.0)) return false;
      if (ui.archiveTier === '1' && !(s.rating !== null && s.rating < 3.0)) return false;
      if (ui.archiveTier === 'unrated' && !(s.rating === null && s.status === 'watchlist')) return false;
      if (ui.archiveTier === 'dnf' && s.status !== 'dnf') return false;
      if (ui.archiveGenre !== 'all' && !(s.genres || []).includes(ui.archiveGenre)) return false;
      if (q) {
        const hay = trNorm(`${s.title} ${s.origTitle || ''} ${(s.genres || []).join(' ')} ${s.platform || ''} ${s.userNote || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sıralama
    filtered.sort((a, b) => {
      if (ui.archiveSort === 'rating-desc') {
        const ra = a.rating ?? (a.status === 'watchlist' ? -0.5 : -2);
        const rb = b.rating ?? (b.status === 'watchlist' ? -0.5 : -2);
        if (rb !== ra) return rb - ra;
        if ((b.duelElo || 1500) !== (a.duelElo || 1500)) return (b.duelElo || 1500) - (a.duelElo || 1500);
        return (b.imdb || 0) - (a.imdb || 0);
      }
      if (ui.archiveSort === 'rating-asc') {
        const ra = a.rating ?? 99;
        const rb = b.rating ?? 99;
        if (ra !== rb) return ra - rb;
        return (a.imdb || 0) - (b.imdb || 0);
      }
      if (ui.archiveSort === 'imdb-diff') {
        const da = a.rating !== null && a.imdb ? Math.abs(a.rating - a.imdb / 2) : -1;
        const db = b.rating !== null && b.imdb ? Math.abs(b.rating - b.imdb / 2) : -1;
        return db - da;
      }
      if (ui.archiveSort === 'year-desc') {
        return (b.year || 0) - (a.year || 0);
      }
      return a.title.localeCompare(b.title, 'tr');
    });

    let cardsHTML = '';
    if (filtered.length === 0) {
      cardsHTML = `
        <div class="empty-state">
          <h3>Bu filtrede dizi yok</h3>
          <p>Aramayı temizleyebilir veya başka bir puan kademesine geçebilirsin.</p>
        </div>
      `;
    } else if (ui.archiveView === 'grid') {
      cardsHTML = `<div class="poster-grid">
        ${filtered.map((s) => `
          <button type="button" class="grid-card" data-open-show="${esc(s.id)}">
            ${renderPosterHTML(s, renderScoreBadge(s))}
            <div class="grid-card-meta">
              <h3 class="grid-card-title">${esc(s.title)}</h3>
              <p class="grid-card-sub">${esc(s.year || '')} · ${(s.genres || []).slice(0, 2).map(esc).join(', ')}</p>
            </div>
          </button>
        `).join('')}
      </div>`;
    } else {
      cardsHTML = `<div class="compact-list">
        ${filtered.map((s) => `
          <button type="button" class="list-row-card" data-open-show="${esc(s.id)}">
            <div class="list-poster-wrap">${renderPosterHTML(s)}</div>
            <div class="list-row-main">
              <h3 class="list-row-title">${esc(s.title)}</h3>
              <p class="list-row-sub">${esc(s.year || '')} · ${esc((s.genres || []).slice(0, 2).join(', '))}${s.imdb ? ` · IMDb ${s.imdb}` : ''}</p>
            </div>
            ${renderScoreBadge(s)}
          </button>
        `).join('')}
      </div>`;
    }

    dynZone.innerHTML = `
      <div class="chip-rail" aria-label="Puan kademesi filtreleri">
        ${tierChips.map((c) => `
          <button type="button" class="filter-chip ${ui.archiveTier === c.id ? 'is-active' : ''}" data-tier-chip="${c.id}">
            <span>${esc(c.label)}</span>
            <span class="chip-count">${c.count}</span>
          </button>
        `).join('')}
      </div>
      <div class="chip-rail" aria-label="Tür filtreleri">
        <button type="button" class="filter-chip ${ui.archiveGenre === 'all' ? 'is-active-soft' : ''}" data-genre-chip="all">Tüm Türler</button>
        ${topGenres.map((g) => `
          <button type="button" class="filter-chip ${ui.archiveGenre === g ? 'is-active-soft' : ''}" data-genre-chip="${esc(g)}">${esc(g)}</button>
        `).join('')}
      </div>
      ${cardsHTML}
    `;

    dynZone.querySelectorAll('[data-tier-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.archiveTier = btn.getAttribute('data-tier-chip');
        renderArchiveDynamicZone();
      });
    });

    dynZone.querySelectorAll('[data-genre-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.archiveGenre = btn.getAttribute('data-genre-chip');
        renderArchiveDynamicZone();
      });
    });

    document.getElementById('emptyArchiveAddBtn')?.addEventListener('click', () => {
      const prefill = ui.archiveQuery || '';
      openAddShowSheet('search');
      setTimeout(() => {
        const inp = document.getElementById('quickAddInput');
        if (inp && prefill) {
          inp.value = prefill;
          inp.dispatchEvent(new Event('input'));
        }
      }, 80);
    });
    document.getElementById('archiveDuelBtn')?.addEventListener('click', openDuelSheet);
    observePostersIn(dynZone);
  }

  // =========================================================================
  // 2. SEKME: SANA ÖZEL
  // =========================================================================
  function renderForYouTab(host) {
    const allUnwatched = allShows.filter((s) => s.rating === null && s.status !== 'watchlist' && s.status !== 'dnf');

    // Abonelik verimliliği özeti
    const myPlats = new Set(userState.myPlatforms || []);
    const highOnMyPlats = myPlats.size > 0
      ? allUnwatched.filter((s) => s.matchScore >= 82 && (s.trPlatforms || []).some((p) => myPlats.has(p)))
      : [];

    const candidates = allUnwatched
      .filter((s) => ui.forYouCat === 'all' || s.category === ui.forYouCat)
      .filter((s) => {
        if (userState.onlyMyPlatforms && myPlats.size > 0) {
          if (!(s.trPlatforms || []).some((p) => myPlats.has(p))) return false;
        }
        if (ui.forYouCommit === 'ended' && !s.ended) return false;
        if (ui.forYouCommit === 'short' && !(s.runtime && s.runtime <= 35)) return false;
        if (ui.forYouCommit === 'mini' && s.seasons !== 1) return false;
        if (ui.forYouCommit === 'fast' && s.pace !== 'hizli') return false;
        return true;
      })
      .sort((a, b) => (b.matchScore - a.matchScore) || ((b.imdb || 0) - (a.imdb || 0)));

    const topRatedCount = allShows.filter((s) => s.rating !== null && s.rating >= 4.5).length;
    const dnfCount = allShows.filter((s) => s.status === 'dnf').length;

    host.innerHTML = `
      <div class="hero-note">
        <div class="hero-note-kicker">OUTLIER ZEVK MOTORU</div>
        <h2 class="hero-note-title">Sürüye değil, senin terazindeki sapmalara göre</h2>
        <p class="hero-note-desc"><strong>${topRatedCount}</strong> zirve favorini ödüllendirir; düşük puanlarını${dnfCount ? ` ve yarım bıraktığın <strong>${dnfCount}</strong> diziyi` : ''} negatif sinyal olarak düşer.</p>
      </div>

      <!-- Türkiye Platform Radarı -->
      <section class="radar-panel" aria-label="Türkiye Platform Radarı">
        <div class="radar-head">
          <h3 class="radar-title">Türkiye Aboneliklerin</h3>
          ${myPlats.size > 0 ? `
            <button type="button" class="radar-only-toggle ${userState.onlyMyPlatforms ? 'is-active' : ''}" id="toggleOnlyMyPlats">
              ${userState.onlyMyPlatforms ? '✓ Yalnızca Aboneliklerim' : 'Yalnızca Aboneliklerimde Göster'}
            </button>
          ` : `<span class="section-sub">Seç, filtrele</span>`}
        </div>
        <div class="plat-chips">
          ${TR_PLATFORMS.map((p) => `
            <button type="button" class="plat-chip ${myPlats.has(p) ? 'is-selected' : ''}" data-plat="${esc(p)}">${esc(p)}</button>
          `).join('')}
        </div>
        ${myPlats.size > 0 ? `
          <p class="radar-insight">Seçtiğin aboneliklerde zevkine yüksek uyumlu <strong>${highOnMyPlats.length}</strong> hazır dizi var.</p>
        ` : ''}
      </section>

      <!-- Akşam Modu, Süre & Finali Belli Filtresi -->
      <div class="chip-rail" aria-label="Süre ve bitmişlik filtresi" style="margin-bottom:4px">
        ${COMMITMENT_FILTERS.map((f) => `
          <button type="button" class="filter-chip ${ui.forYouCommit === f.id ? 'is-active' : ''}" data-foryou-commit="${f.id}">
            ${esc(f.label)}
          </button>
        `).join('')}
      </div>

      <div class="chip-rail" aria-label="Öneri kategorileri">
        ${FORYOU_TABS.map((t) => `
          <button type="button" class="filter-chip ${ui.forYouCat === t.id ? 'is-active' : ''}" data-foryou-cat="${t.id}">
            ${esc(t.label)}
          </button>
        `).join('')}
      </div>

      <div class="rec-stack">
        ${candidates.length === 0 ? `
          <div class="empty-state">
            <h3>Bu dar filtrede öneri kalmadı</h3>
            <p>Süre/bitmişlik filtresini veya abonelik kısıtını gevşetebilirsin.</p>
          </div>
        ` : candidates.map((s) => {
          const isSaved = s.status === 'watchlist';
          return `
            <article class="rec-card">
              <div class="rec-top" data-open-show="${esc(s.id)}">
                <div class="rec-poster">${renderPosterHTML(s)}</div>
                <div class="rec-info">
                  <span class="match-pill ${s.matchScore >= 90 ? 'is-high' : ''}">%${s.matchScore} senin kalemin</span>
                  <h3 class="rec-title">${esc(s.title)}</h3>
                  <p class="rec-meta">${esc(s.year || '')} · ${esc(s.platform || 'Platform')} · ${s.seasons ? `${s.seasons} sezon · ` : ''}IMDb ${esc(s.imdb || '—')}</p>
                  <div class="commit-badges">
                    ${s.ended !== undefined ? `<span class="commit-pill ${s.ended ? 'is-ended' : ''}">${s.ended ? '✓ Final Yaptı' : 'Devam Ediyor'}</span>` : ''}
                    ${s.runtime ? `<span class="commit-pill">~${s.runtime} dk/blm</span>` : ''}
                  </div>
                  <p class="rec-summary">${esc(s.summary || '')}</p>
                </div>
              </div>
              <div class="why-box">
                <strong>Neden burada?</strong> ${esc(s.liveReason)}
              </div>
              <div class="rec-actions">
                <button type="button" class="btn-secondary ${isSaved ? 'is-saved' : ''}" data-toggle-watch="${esc(s.id)}">
                  ${isSaved ? '✓ Listemde · çıkar' : '+ İzleneceklere at'}
                </button>
                <button type="button" class="btn-primary" data-open-show="${esc(s.id)}">
                  ★ İzledim · Puanla
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    host.querySelectorAll('[data-plat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-plat');
        const set = new Set(userState.myPlatforms || []);
        if (set.has(p)) set.delete(p); else set.add(p);
        userState.myPlatforms = [...set];
        if (userState.myPlatforms.length === 0) userState.onlyMyPlatforms = false;
        else userState.onlyMyPlatforms = true;
        persistUserState();
        renderForYouTab(host);
        observePostersIn(host);
      });
    });

    document.getElementById('toggleOnlyMyPlats')?.addEventListener('click', () => {
      userState.onlyMyPlatforms = !userState.onlyMyPlatforms;
      persistUserState();
      renderForYouTab(host);
      observePostersIn(host);
    });

    host.querySelectorAll('[data-foryou-commit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.forYouCommit = btn.getAttribute('data-foryou-commit');
        renderForYouTab(host);
        observePostersIn(host);
      });
    });

    host.querySelectorAll('[data-foryou-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.forYouCat = btn.getAttribute('data-foryou-cat');
        renderForYouTab(host);
        observePostersIn(host);
      });
    });
  }


  // =========================================================================
  // YENİ SEZON RADARI & TAKVİM MODÜLÜ (Gerçek Tarihler + Canlı TVMaze Kontrolü)
  // =========================================================================
  const TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

  function parseIsoDate(iso) {
    if (!iso || typeof iso !== 'string') return null;
    const parts = iso.split('-').map(Number);
    if (parts.length < 3 || !parts[0]) return null;
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function formatTrDate(iso) {
    const d = parseIsoDate(iso);
    if (!d) return 'Tarih bekleniyor';
    return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function diffDaysFromToday(iso) {
    const d = parseIsoDate(iso);
    if (!d) return null;
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((d.getTime() - todayMid.getTime()) / 86400000);
  }

  function formatRelativeDays(days) {
    if (days === null) return '';
    if (days === 0) return 'Bugün çıktı!';
    if (days > 0) {
      if (days === 1) return 'Yarın çıkıyor';
      if (days < 30) return `${days} gün kaldı`;
      const months = Math.round(days / 30);
      return `~${months} ay kaldı`;
    }
    const ago = Math.abs(days);
    if (ago < 7) return `${ago} gün önce çıktı`;
    if (ago < 32) return `${Math.max(1, Math.round(ago / 7))} hafta önce çıktı`;
    const mAgo = Math.max(1, Math.round(ago / 30.4));
    return `${mAgo} ay önce çıktı`;
  }

  function isUnseenRecentSeason(show, maxDaysAgo = 365) {
    if (!show || !show.inArchive || show.status === 'dnf') return false;
    const ls = show.latestSeason;
    if (!ls || !ls.premiereDate || ls.number < 2) return false;
    const d = diffDaysFromToday(ls.premiereDate);
    if (d === null || d > 0 || Math.abs(d) > maxDaysAgo) return false;
    const seenNum = userState.seenSeasons[show.id] || 0;
    return seenNum < ls.number;
  }

  function updateSeasonsTabBadge() {
    const badge = document.getElementById('seasonsTabBadge');
    if (!badge) return;
    const unseenCount = allShows.filter((s) => isUnseenRecentSeason(s, 365)).length;
    if (unseenCount > 0) {
      badge.textContent = String(unseenCount);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function toggleSeenSeason(showId, seasonNum) {
    const cur = userState.seenSeasons[showId] || 0;
    if (cur >= seasonNum) {
      delete userState.seenSeasons[showId];
      showToast('Yeni sezon tekrar izlenecek olarak işaretlendi');
    } else {
      userState.seenSeasons[showId] = seasonNum;
      showToast(`${seasonNum}. sezon izlendi olarak işaretlendi`);
    }
    persistUserState();
    updateSeasonsTabBadge();
    refreshCurrentTabPreservingScroll();
  }

  async function refreshLiveSeasonsFromTVMaze() {
    if (ui.liveRefreshing) return;
    ui.liveRefreshing = true;
    if (ui.activeTab === 'seasons') renderNewSeasonsTab(document.getElementById('tabContent'));

    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const res = await fetch(`https://api.tvmaze.com/schedule/web?date=${todayIso}`);
      if (res.ok) {
        const items = await res.json();
        const seenShowIds = new Set();
        const drops = [];
        for (const ep of (items || [])) {
          const embShow = ep && ep._embedded && ep._embedded.show;
          const sh = embShow || ep.show;
          if (!sh || !sh.id || seenShowIds.has(sh.id)) continue;
          if ((sh.rating && sh.rating.average && sh.rating.average >= 7.0) || ep.number === 1) {
            seenShowIds.add(sh.id);
            const mapped = mapTvmazeShow(sh);
            mapped.latestSeason = {
              number: ep.season || 1,
              premiereDate: ep.airdate || todayIso,
              endDate: ep.airdate || todayIso,
              episodes: null
            };
            ephemeralShows.set(mapped.id, { ...mapped, ...scoreShowForUser(mapped, tasteModel) });
            drops.push(ephemeralShows.get(mapped.id));
          }
          if (drops.length >= 8) break;
        }
        ui.liveWebDrops = drops;
      }

      // Kullanıcının sonradan eklediği customShows dizilerinin sezon bilgisini de canlı güncelle
      for (const cs of userState.customShows.slice(0, 8)) {
        const q = cs.tvmazeQuery || cs.origTitle || cs.title;
        if (!q) continue;
        const r = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(q)}&embed%5B%5D=seasons&embed%5B%5D=nextepisode`);
        if (!r.ok) continue;
        const p = await r.json();
        const emb = p._embedded || {};
        const seasons = (emb.seasons || []).filter((sn) => sn.number >= 1 && sn.premiereDate);
        const nowStr = new Date().toISOString().slice(0, 10);
        const aired = seasons.filter((sn) => sn.premiereDate <= nowStr);
        const future = seasons.filter((sn) => sn.premiereDate > nowStr);
        if (aired.length) {
          const lastS = aired[aired.length - 1];
          cs.seasons = lastS.number;
          cs.latestSeason = { number: lastS.number, premiereDate: lastS.premiereDate, endDate: lastS.endDate, episodes: lastS.episodeOrder };
        }
        if (future.length) {
          cs.upcomingSeason = { number: future[0].number, premiereDate: future[0].premiereDate };
        }
      }
      persistUserState();
      rebuildCatalogAndScores();
      showToast('Sezon takvimi canlı güncellendi');
    } catch (_) {
      showToast('Çevrimdışı: yerleşik güncel takvim gösteriliyor');
    } finally {
      ui.liveRefreshing = false;
      if (ui.activeTab === 'seasons') {
        const host = document.getElementById('tabContent');
        renderNewSeasonsTab(host);
        observePostersIn(host);
      }
    }
  }

  function renderSeasonItemCard(s, mode = 'recent') {
    const ls = s.latestSeason || {};
    const up = s.upcomingSeason || {};
    const isUpcoming = mode === 'upcoming';

    if (isUpcoming) {
      const days = up.premiereDate ? diffDaysFromToday(up.premiereDate) : null;
      const rel = days !== null ? formatRelativeDays(days) : 'Resmi Onaylı · Tarih Bekleniyor';
      return `
        <article class="season-card">
          <div class="season-card-top" data-open-show="${esc(s.id)}">
            <div class="season-poster">${renderPosterHTML(s)}</div>
            <div class="season-info">
              <div class="season-pill-row">
                <span class="season-fresh-pill is-upcoming">${up.episode ? `${up.number}. Sezon ${up.episode}. Bölüm` : `${up.number}. Sezon Yakında`}</span>
                ${s.inArchive && s.rating !== null ? renderScoreBadge(s) : `<span class="tier-pill tier-4">%${s.matchScore} uyum</span>`}
              </div>
              <h3 class="season-title">${esc(s.title)}</h3>
              <p class="season-date-line">${up.premiereDate ? `${formatTrDate(up.premiereDate)} · ${rel}` : rel}</p>
              <p class="season-sub-line">${esc(s.platform || '')}${s.runtime ? ` · ~${s.runtime} dk` : ''}</p>
            </div>
          </div>
        </article>
      `;
    }

    const daysAgo = diffDaysFromToday(ls.premiereDate);
    const endDays = ls.endDate ? diffDaysFromToday(ls.endDate) : -1;
    const isCurrentlyAiring = endDays !== null && endDays >= 0;
    const seenNum = userState.seenSeasons[s.id] || 0;
    const isCaughtUp = seenNum >= (ls.number || 1);

    return `
      <article class="season-card ${isCaughtUp ? 'is-caught-up' : ''}">
        <div class="season-card-top" data-open-show="${esc(s.id)}">
          <div class="season-poster">${renderPosterHTML(s)}</div>
          <div class="season-info">
            <div class="season-pill-row">
              <span class="season-fresh-pill ${isCurrentlyAiring ? 'is-live' : ''}">
                ${isCurrentlyAiring ? `● ${ls.number}. Sezon Yayında` : `${ls.number}. Sezon Çıktı`}
              </span>
              ${s.inArchive && s.rating !== null ? renderScoreBadge(s) : (s.status === 'watchlist' ? `<span class="tier-pill tier-unrated">Listende</span>` : `<span class="tier-pill tier-4">%${s.matchScore} uyum</span>`)}
            </div>
            <h3 class="season-title">${esc(s.title)}</h3>
            <p class="season-date-line">${formatTrDate(ls.premiereDate)} · ${formatRelativeDays(daysAgo)}</p>
            <p class="season-sub-line">${esc(s.platform || 'Platform')}${ls.episodes ? ` · ${ls.episodes} bölüm` : ''}${s.imdb ? ` · IMDb ${s.imdb}` : ''}</p>
          </div>
        </div>
        <div class="season-card-foot">
          ${s.inArchive ? `
            <button type="button" class="seen-season-btn ${isCaughtUp ? 'is-done' : ''}" data-seen-show="${esc(s.id)}" data-seen-num="${ls.number || 1}">
              ${isCaughtUp ? `✓ ${ls.number}. Sezonu İzledim` : `○ ${ls.number}. Sezonu İzledim İşaretle`}
            </button>
          ` : `
            <button type="button" class="btn-secondary ${s.status === 'watchlist' ? 'is-saved' : ''}" data-toggle-watch="${esc(s.id)}" style="min-height:38px;padding:6px 12px">
              ${s.status === 'watchlist' ? '✓ Listemde · çıkar' : '+ İzleneceklere at'}
            </button>
          `}
          <button type="button" class="mini-action-btn" data-open-show="${esc(s.id)}">Detay</button>
        </div>
      </article>
    `;
  }

  function renderNewSeasonsTab(host) {
    if (!host) return;
    const maxDays = ui.seasonWindowDays || 365;

    // 1. Senin dizilerinde yeni sezonu çıkanlar (2+ sezon veya 2026 yapımı bekleyen)
    const myRecent = allShows
      .filter((s) => s.inArchive && s.status !== 'dnf' && s.latestSeason && s.latestSeason.premiereDate)
      .filter((s) => {
        const d = diffDaysFromToday(s.latestSeason.premiereDate);
        return d !== null && d <= 0 && Math.abs(d) <= maxDays && (s.latestSeason.number >= 2 || s.rating === null);
      })
      .sort((a, b) => {
        const aDone = (userState.seenSeasons[a.id] || 0) >= a.latestSeason.number ? 1 : 0;
        const bDone = (userState.seenSeasons[b.id] || 0) >= b.latestSeason.number ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        return b.latestSeason.premiereDate.localeCompare(a.latestSeason.premiereDate);
      });

    // 2. Tüm katalog + canlı web prömiyerlerinden son çıkan yeni sezonlar
    const combinedPool = [...allShows, ...(ui.liveWebDrops || []).filter((d) => !showById.has(d.id))];
    const globalRecent = combinedPool
      .filter((s) => s.status !== 'dnf' && s.latestSeason && s.latestSeason.premiereDate)
      .filter((s) => {
        const d = diffDaysFromToday(s.latestSeason.premiereDate);
        return d !== null && d <= 0 && Math.abs(d) <= maxDays;
      })
      .sort((a, b) => b.latestSeason.premiereDate.localeCompare(a.latestSeason.premiereDate));

    // 3. Yakında gelecek yeni sezon / yeni bölüm takvimi
    const upcomingList = allShows
      .filter((s) => s.status !== 'dnf' && s.upcomingSeason)
      .sort((a, b) => {
        const da = a.upcomingSeason.premiereDate || '9999-99-99';
        const db = b.upcomingSeason.premiereDate || '9999-99-99';
        if (da !== db) return da.localeCompare(db);
        return (b.inArchive ? 1 : 0) - (a.inArchive ? 1 : 0);
      });

    const unseenMineCount = myRecent.filter((s) => (userState.seenSeasons[s.id] || 0) < s.latestSeason.number).length;

    const windows = [
      { days: 90, label: 'Son 3 Ay' },
      { days: 180, label: 'Son 6 Ay' },
      { days: 365, label: 'Son 1 Yıl' },
      { days: 730, label: 'Son 2 Yıl' }
    ];

    let listHTML = '';
    if (ui.seasonScope === 'mine') {
      listHTML = myRecent.length
        ? myRecent.map((s) => renderSeasonItemCard(s, 'recent')).join('')
        : `<div class="empty-state"><h3>Bu aralıkta yeni sezon çıkmadı</h3><p>Zaman aralığını "Son 1 Yıl" yapabilir veya Tüm Radar sekmesine bakabilirsin.</p></div>`;
    } else if (ui.seasonScope === 'all') {
      listHTML = globalRecent.length
        ? globalRecent.map((s) => renderSeasonItemCard(s, 'recent')).join('')
        : `<div class="empty-state"><h3>Bu aralıkta kayıt yok</h3><p>Zaman aralığını genişletebilirsin.</p></div>`;
    } else {
      listHTML = upcomingList.length
        ? upcomingList.map((s) => renderSeasonItemCard(s, 'upcoming')).join('')
        : `<div class="empty-state"><h3>Yaklaşan sezon kaydı yok</h3></div>`;
    }

    host.innerHTML = `
      <div class="hero-note">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
          <div class="hero-note-kicker" style="margin:0">YENİ SEZON RADARI</div>
          <button type="button" class="refresh-live-btn" id="refreshSeasonsBtn">
            ${ui.liveRefreshing ? 'Kontrol ediliyor...' : '↻ Canlı Kontrol Et'}
          </button>
        </div>
        <h2 class="hero-note-title">Gözden kaçan yeni sezon kalmasın</h2>
        <p class="hero-note-desc">Kendi dizilerinden <strong>${unseenMineCount}</strong> yeni sezon seni bekliyor. İzlediklerini tek dokunuşla işaretleyebilirsin.</p>
      </div>

      <div class="season-scope-tabs" role="tablist">
        <button type="button" class="season-scope-btn ${ui.seasonScope === 'mine' ? 'is-active' : ''}" data-season-scope="mine">
          Senin Dizilerin (${myRecent.length})
        </button>
        <button type="button" class="season-scope-btn ${ui.seasonScope === 'all' ? 'is-active' : ''}" data-season-scope="all">
          Tüm Radar (${globalRecent.length})
        </button>
        <button type="button" class="season-scope-btn ${ui.seasonScope === 'upcoming' ? 'is-active' : ''}" data-season-scope="upcoming">
          Yakında (${upcomingList.length})
        </button>
      </div>

      ${ui.seasonScope !== 'upcoming' ? `
        <div class="chip-rail" aria-label="Zaman aralığı">
          ${windows.map((w) => `
            <button type="button" class="filter-chip ${maxDays === w.days ? 'is-active' : ''}" data-season-days="${w.days}">
              ${esc(w.label)}
            </button>
          `).join('')}
        </div>
      ` : ''}

      <div style="margin-top:6px">
        ${listHTML}
      </div>
    `;

    document.getElementById('refreshSeasonsBtn')?.addEventListener('click', refreshLiveSeasonsFromTVMaze);

    host.querySelectorAll('[data-season-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.seasonScope = btn.getAttribute('data-season-scope');
        renderNewSeasonsTab(host);
        observePostersIn(host);
      });
    });

    host.querySelectorAll('[data-season-days]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.seasonWindowDays = Number(btn.getAttribute('data-season-days'));
        renderNewSeasonsTab(host);
        observePostersIn(host);
      });
    });

    host.querySelectorAll('[data-seen-show]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSeenSeason(btn.getAttribute('data-seen-show'), Number(btn.getAttribute('data-seen-num')));
      });
    });

    observePostersIn(host);
  }

  // =========================================================================
  // 3. SEKME: KEŞFET (Canlı Global TVMaze Arama + Vitrinler + Ne İzlesem?)
  // =========================================================================
  let liveSearchTimer = null;
  let liveSearchAbort = null;

  function renderDiscoverTab(host) {
    host.innerHTML = `
      <div class="toolbar-row">
        <div class="search-field">
          <svg class="search-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="16.2" y2="16.2"></line>
          </svg>
          <input type="search" id="discoverSearchInput" placeholder="Dünyadaki tüm dizilerde ara (TVMaze)..." value="${esc(ui.discoverQuery)}" autocomplete="off">
          <button type="button" class="clear-input-btn" id="discoverClearBtn" aria-label="Aramayı temizle" ${ui.discoverQuery ? '' : 'hidden'}>×</button>
        </div>
      </div>
      <div id="discoverDynamicZone"></div>
    `;

    const input = document.getElementById('discoverSearchInput');
    const clearBtn = document.getElementById('discoverClearBtn');

    input.addEventListener('input', () => {
      ui.discoverQuery = input.value;
      clearBtn.hidden = !ui.discoverQuery;
      triggerDiscoverSearch(ui.discoverQuery);
    });

    clearBtn.addEventListener('click', () => {
      ui.discoverQuery = '';
      ui.discoverRemoteResults = [];
      ui.discoverLoading = false;
      input.value = '';
      clearBtn.hidden = true;
      if (liveSearchAbort) liveSearchAbort.abort();
      clearTimeout(liveSearchTimer);
      renderDiscoverDynamicZone();
      input.focus();
    });

    renderDiscoverDynamicZone();
  }

  function triggerDiscoverSearch(rawQuery) {
    const q = rawQuery.trim();
    clearTimeout(liveSearchTimer);
    if (liveSearchAbort) liveSearchAbort.abort();

    if (q.length < 2) {
      ui.discoverRemoteResults = [];
      ui.discoverLoading = false;
      renderDiscoverDynamicZone();
      return;
    }

    ui.discoverLoading = true;
    renderDiscoverDynamicZone();

    liveSearchTimer = setTimeout(() => {
      const controller = new AbortController();
      liveSearchAbort = controller;

      fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : []))
        .then((items) => {
          if (controller.signal.aborted) return;
          const mapped = [];
          for (const entry of (items || []).slice(0, 16)) {
            const sh = entry && entry.show;
            if (!sh || !sh.name) continue;
            mapped.push(mapTvmazeShow(sh));
          }
          ui.discoverRemoteResults = mapped;
          ui.discoverLoading = false;
          renderDiscoverDynamicZone();
        })
        .catch((err) => {
          if (err && err.name === 'AbortError') return;
          ui.discoverLoading = false;
          renderDiscoverDynamicZone();
        });
    }, 350);
  }

  function mapTvmazeShow(sh) {
    const genres = (sh.genres || []).map((g) => TVMAZE_GENRE_MAP[g] || g).slice(0, 3);
    const vibes = [...new Set(genres.map((g) => GENRE_TO_VIBE[g]).filter(Boolean))];
    const year = sh.premiered ? Number(sh.premiered.slice(0, 4)) : null;
    const platform = sh.webChannel?.name || sh.network?.name || 'Global TV';
    const posterUrl = toHttps(sh.image?.medium || sh.image?.original || '');
    const cleanSummary = sh.summary
      ? sh.summary.replace(/<[^>]+>/g, '').trim()
      : 'Dünya arşivinden canlı bulunan yapım.';

    const id = `tvmaze-${sh.id}`;
    if (posterUrl) {
      posterCache[id] = posterUrl;
      persistPosterCache();
    }

    const tempObj = {
      id,
      title: sh.name,
      origTitle: sh.name,
      tvmazeQuery: sh.name,
      year,
      platform,
      genres: genres.length ? genres : ['Dram'],
      vibes: vibes.length ? vibes : ['anti-kahraman'],
      pace: 'orta-hizli',
      imdb: sh.rating?.average || null,
      seasons: null,
      summary: cleanSummary,
      posterUrl,
      rating: null,
      status: 'none',
      source: 'external'
    };

    const existing = showById.get(id);
    if (existing) return existing;

    const match = scoreShowForUser(tempObj, tasteModel);
    tempObj.matchScore = match.percent;
    tempObj.liveReason = match.reason;
    return tempObj;
  }

  function pickRouletteShow() {
    let pool = allShows.filter((s) => s.rating === null && s.matchScore >= 78);
    if (ui.rouletteMood === 'fast') pool = pool.filter((s) => s.pace === 'hizli');
    else if (ui.rouletteMood === 'mind') pool = pool.filter((s) => (s.vibes || []).some((v) => v.includes('zeka') || v.includes('gizem')));
    else if (ui.rouletteMood === 'epic') pool = pool.filter((s) => (s.vibes || []).some((v) => v.includes('destan') || v.includes('epik')));
    else if (ui.rouletteMood === 'short') pool = pool.filter((s) => (s.seasons || 1) <= 2);

    if (pool.length === 0) pool = allShows.filter((s) => s.rating === null);
    if (pool.length === 0) pool = allShows;

    const others = pool.length > 1 ? pool.filter((s) => s.id !== ui.roulettePickId) : pool;
    const chosen = others[Math.floor(Math.random() * others.length)];
    ui.roulettePickId = chosen ? chosen.id : null;
  }

  function renderDiscoverDynamicZone() {
    const zone = document.getElementById('discoverDynamicZone');
    if (!zone) return;

    const q = trNorm(ui.discoverQuery);

    // Canlı arama modu
    if (q.length > 0) {
      const localMatches = allShows.filter((s) => {
        const hay = trNorm(`${s.title} ${s.origTitle || ''} ${(s.genres || []).join(' ')} ${s.platform || ''}`);
        return hay.includes(q);
      });

      const localNormTitles = new Set();
      localMatches.forEach((s) => {
        localNormTitles.add(trNorm(s.title));
        if (s.origTitle) localNormTitles.add(trNorm(s.origTitle));
      });

      const externalUnique = ui.discoverRemoteResults.filter(
        (ext) => !showById.has(ext.id) && !localNormTitles.has(trNorm(ext.title))
      );

      zone.innerHTML = `
        ${ui.discoverLoading ? `<div class="live-status-line">Dünya arşivine bakılıyor...</div>` : ''}

        ${localMatches.length > 0 ? `
          <div class="section-block">
            <div class="section-head">
              <h3 class="section-title">Katalogda Bulunanlar</h3>
              <span class="section-sub">${localMatches.length} dizi</span>
            </div>
            <div class="compact-list">
              ${localMatches.slice(0, 20).map((s) => `
                <button type="button" class="list-row-card" data-open-show="${esc(s.id)}">
                  <div class="list-poster-wrap">${renderPosterHTML(s)}</div>
                  <div class="list-row-main">
                    <h4 class="list-row-title">${esc(s.title)}</h4>
                    <p class="list-row-sub">${esc(s.year || '')} · ${esc(s.platform || '')} · %${s.matchScore} uyum</p>
                  </div>
                  ${renderScoreBadge(s) || `<span class="match-pill">%${s.matchScore}</span>`}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${externalUnique.length > 0 ? `
          <div class="section-block">
            <div class="section-head">
              <h3 class="section-title">Dünya Arşivinden (TVMaze)</h3>
              <span class="section-sub">Tek dokunuşla ekle</span>
            </div>
            <div class="compact-list">
              ${externalUnique.map((ext, idx) => `
                <div class="list-row-card" data-ext-idx="${idx}" style="cursor:pointer">
                  <div class="list-poster-wrap">${renderPosterHTML(ext)}</div>
                  <div class="list-row-main">
                    <h4 class="list-row-title">${esc(ext.title)}</h4>
                    <p class="list-row-sub">${esc(ext.year || '—')} · ${esc(ext.platform)} · ${esc((ext.genres || []).join(', '))}${ext.imdb ? ` · ★ ${ext.imdb}` : ''}</p>
                  </div>
                  <button type="button" class="mini-action-btn" data-ext-rate="${idx}">Puanla / Ekle</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${!ui.discoverLoading && localMatches.length === 0 && externalUnique.length === 0 ? `
          <div class="empty-state">
            <h3>Eşleşen dizi bulunamadı</h3>
            <p>Orijinal İngilizce adını veya daha kısa bir kelime yazmayı deneyebilirsin.</p>
          </div>
        ` : ''}
      `;

      zone.querySelectorAll('[data-ext-idx]').forEach((row) => {
        row.addEventListener('click', (e) => {
          const idx = Number(row.getAttribute('data-ext-idx'));
          const ext = externalUnique[idx];
          if (!ext) return;
          const scoredExt = { ...ext, ...scoreShowForUser(ext, tasteModel) };
          ephemeralShows.set(scoredExt.id, scoredExt);
          openShowSheet(scoredExt.id);
          e.stopPropagation();
        });
      });

      observePostersIn(zone);
      return;
    }

    // Varsayılan Keşfet Vitrinleri + Ne İzlesem Çekmecesi
    const pickedShow = ui.roulettePickId ? showById.get(ui.roulettePickId) : null;

    const trendingShelf = allShows
      .filter((s) => s.rating === null && (s.category === 'gundem-kesfet' || (s.year && s.year >= 2022)))
      .sort((a, b) => (b.matchScore - a.matchScore))
      .slice(0, 12);

    const netflixShelf = allShows
      .filter((s) => s.rating === null && (s.platform || '').includes('Netflix'))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);

    const hboAppleShelf = allShows
      .filter((s) => s.rating === null && /HBO|Max|Apple|Prime|Disney|FX/i.test(s.platform || ''))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    const mindShelf = allShows
      .filter((s) => s.rating === null && (s.genres || []).some((g) => g === 'Gizem' || g === 'Bilimkurgu' || g === 'Suç'))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    const moods = [
      { id: 'all', label: 'Fark Etmez' },
      { id: 'fast', label: 'Hızlı Tempo' },
      { id: 'mind', label: 'Zeka & Gizem' },
      { id: 'epic', label: 'Destan & Dünya' },
      { id: 'short', label: '1–2 Sezonluk' }
    ];

    zone.innerHTML = `
      <div class="roulette-card">
        <div class="roulette-head">
          <div>
            <div class="hero-note-kicker">KARARSIZ KALDIĞINDA</div>
            <h2 class="roulette-title">Ne İzlesem?</h2>
          </div>
          <button type="button" class="btn-primary" id="spinRouletteBtn" style="padding:0 14px">
            ${pickedShow ? 'Başka Çek' : 'Öneri Çek'}
          </button>
        </div>
        <div class="chip-rail" style="margin-top:8px;padding-bottom:2px">
          ${moods.map((m) => `
            <button type="button" class="filter-chip ${ui.rouletteMood === m.id ? 'is-active-soft' : ''}" data-mood="${m.id}">
              ${esc(m.label)}
            </button>
          `).join('')}
        </div>
        ${pickedShow ? `
          <div class="roulette-pick">
            <div class="rec-top" data-open-show="${esc(pickedShow.id)}">
              <div class="rec-poster" style="width:74px">${renderPosterHTML(pickedShow)}</div>
              <div class="rec-info">
                <span class="match-pill is-high">%${pickedShow.matchScore} senin kalemin</span>
                <h3 class="rec-title" style="font-size:15.5px">${esc(pickedShow.title)}</h3>
                <p class="rec-meta">${esc(pickedShow.year || '')} · ${esc(pickedShow.platform || '')} · IMDb ${esc(pickedShow.imdb || '—')}</p>
                <p class="rec-summary" style="-webkit-line-clamp:2">${esc(pickedShow.summary || '')}</p>
              </div>
            </div>
          </div>
        ` : ''}
      </div>

      ${renderShelfBlock('Yeni & Gündemdekiler', 'Son yılların yüksek uyumlu yapımları', trendingShelf)}
      ${renderShelfBlock('Zeka, Suç & Bilimkurgu', 'Merak duygusunu diri tutanlar', mindShelf)}
      ${renderShelfBlock('HBO · Apple TV+ · Prime · FX', 'Prestij yapımlar seçkisi', hboAppleShelf)}
      ${renderShelfBlock('Netflix Seçkisi', 'Hemen açıp başlayabileceklerin', netflixShelf)}
    `;

    document.getElementById('spinRouletteBtn')?.addEventListener('click', () => {
      pickRouletteShow();
      renderDiscoverDynamicZone();
    });

    zone.querySelectorAll('[data-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.rouletteMood = btn.getAttribute('data-mood');
        pickRouletteShow();
        renderDiscoverDynamicZone();
      });
    });

    observePostersIn(zone);
  }

  function renderShelfBlock(title, sub, list) {
    if (!list || list.length === 0) return '';
    return `
      <section class="section-block">
        <div class="section-head">
          <h3 class="section-title">${esc(title)}</h3>
          <span class="section-sub">${esc(sub)}</span>
        </div>
        <div class="horiz-shelf">
          ${list.map((s) => `
            <button type="button" class="shelf-card" data-open-show="${esc(s.id)}">
              ${renderPosterHTML(s, `<span class="tier-pill tier-4">%${s.matchScore}</span>`)}
              <h4 class="shelf-card-title">${esc(s.title)}</h4>
              <p class="shelf-card-sub">${esc(s.year || '')} · ${esc(s.platform || '')}</p>
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 4. SEKME: ZEVK HARİTAM
  // =========================================================================
  function renderTasteTab(host) {
    const rated = allShows.filter((s) => s.rating !== null && s.rating > 0);
    const steps = [5.0, 4.5, 4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0];
    const bucketMap = new Map(steps.map((st) => [st, 0]));
    for (const s of rated) {
      const rounded = Math.max(1.0, Math.min(5.0, Math.round(s.rating * 2) / 2));
      bucketMap.set(rounded, (bucketMap.get(rounded) || 0) + 1);
    }
    const maxCount = Math.max(1, ...bucketMap.values());

    const avg = rated.length ? rated.reduce((a, b) => a + b.rating, 0) / rated.length : 0;
    const highShare = rated.length ? Math.round((rated.filter((s) => s.rating >= 4.0).length / rated.length) * 100) : 0;

    let verdict = '';
    if (avg >= 4.05) {
      verdict = `<strong>Seçici ama sevdiğine cömertsin:</strong> İzlediklerinin %${highShare}'ine 4.0 ve üzeri vermişsin (Ort. ${avg.toFixed(2)}). Kötü işe tahammülün yok; sarmayan diziyi ya erken bırakıyor ya da net biçimde düşük notla mühürlüyorsun.`;
    } else if (avg >= 3.65) {
      verdict = `<strong>Dengeli ve net terazi:</strong> Ortalaman <strong>${avg.toFixed(2)}</strong>. 5.0 Efsane mührünü çok az diziye saklıyor, iyi işleri 4.0–4.5 bandında ödüllendirirken popüler balonlara geçit vermiyorsun.`;
    } else {
      verdict = `<strong>Eli sıkı eleştirmen:</strong> Ortalaman <strong>${avg.toFixed(2)}</strong>. Kolay ikna olmuyorsun; yüksek puanın gerçekten ağırlığı var.`;
    }

    // Aykırı vitrinler (Sen vs IMDb/2)
    const withDiff = rated
      .filter((s) => s.imdb)
      .map((s) => {
        const imdb5 = s.imdb / 2;
        return { show: s, imdb5, diff: s.rating - imdb5 };
      });

    const harshOutliers = [...withDiff]
      .filter((x) => x.diff <= -0.55)
      .sort((a, b) => a.diff - b.diff)
      .slice(0, 6);

    const generousOutliers = [...withDiff]
      .filter((x) => x.diff >= 0.35)
      .sort((a, b) => b.diff - a.diff)
      .slice(0, 6);

    host.innerHTML = `
      <!-- Kişisel Zirve Sıralaman (Yıldız + İkili Kıyas Elo) -->
      <section class="taste-card">
        <div class="section-head">
          <h2 class="section-title">Kişisel Zirve Sıralaman</h2>
          <button type="button" class="mini-action-btn" id="tasteDuelBtn">⚔ Kıyasla</button>
        </div>
        <p class="section-sub" style="margin:0 0 10px">Aynı puanlı diziler arasındaki eşitliği yaptığın ikili kıyaslar (${userState.duelCount || 0} düello) bozar.</p>
        <div>
          ${[...rated]
            .sort((a, b) => (b.rating - a.rating) || ((b.duelElo || 1500) - (a.duelElo || 1500)) || ((b.imdb || 0) - (a.imdb || 0)))
            .slice(0, 8)
            .map((s, idx) => `
              <button type="button" class="top10-row" data-open-show="${esc(s.id)}">
                <span class="top10-rank">#${idx + 1}</span>
                <div style="flex:1;min-width:0">
                  <div class="outlier-title">${esc(s.title)}</div>
                  <div class="outlier-sub">${esc(s.year || '')} · ${(s.genres || []).slice(0, 2).map(esc).join(', ')}${s.duelElo && s.duelElo !== 1500 ? ` · Kıyas ${s.duelElo}` : ''}</div>
                </div>
                ${renderScoreBadge(s)}
              </button>
            `).join('')}
        </div>
      </section>

      <!-- Abonelik Verimliliği Radarı -->
      <section class="taste-card">
        <div class="section-head">
          <h2 class="section-title">Abonelik Hasat Radarı</h2>
          <span class="section-sub">%82+ uyumlu bekleyenler</span>
        </div>
        <div class="outlier-list">
          ${TR_PLATFORMS.map((p) => {
            const matches = allShows.filter((s) => s.rating === null && s.status !== 'dnf' && s.matchScore >= 82 && (s.trPlatforms || []).includes(p));
            return { p, count: matches.length, best: matches.sort((a, b) => b.matchScore - a.matchScore)[0] };
          }).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).map((item) => `
            <div class="outlier-row" style="cursor:default">
              <div>
                <div class="outlier-title">${esc(item.p)}</div>
                <div class="outlier-sub">En güçlü aday: <strong>${esc(item.best ? item.best.title : '—')}</strong> (%${item.best ? item.best.matchScore : 0})</div>
              </div>
              <span class="tier-pill tier-4">${item.count} dizi</span>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Puan Dağılım Histogramı -->
      <section class="taste-card">
        <div class="section-head">
          <h2 class="section-title">Puan Dağılımın</h2>
          <span class="section-sub">${rated.length} puanlı dizi</span>
        </div>
        <div class="hist-rows">
          ${steps.filter((st) => st !== 1.5 || bucketMap.get(1.5) > 0).map((st) => {
            const cnt = bucketMap.get(st) || 0;
            const pct = Math.round((cnt / maxCount) * 100);
            const tier = getTierInfo(st);
            return `
              <div class="hist-row">
                <span class="hist-score">★ ${st.toFixed(1)}</span>
                <div class="hist-track">
                  <div class="hist-bar" style="width:${cnt > 0 ? Math.max(6, pct) : 0}%; background:${tier.star}"></div>
                </div>
                <span class="hist-count">${cnt}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div class="verdict-callout">${verdict}</div>
      </section>

      <!-- 5 Zevk Ekseni + Sana Uymayan Tonlar -->
      <div class="section-head" style="margin: 16px 2px 8px">
        <h2 class="section-title">Zevk Eksenlerin</h2>
        <span class="section-sub">Karakter haritası</span>
      </div>
      <div class="axis-stack">
        ${(rawData.tasteAxes || []).map((ax) => `
          <article class="axis-card ${ax.isNegative ? 'is-negative' : ''}">
            <div class="axis-top">
              <h3 class="axis-title">${esc(ax.title)}</h3>
              <span class="tier-pill ${ax.isNegative ? 'tier-1' : 'tier-4'}">
                ${ax.isNegative ? 'Kaçınma Sinyali' : `%${ax.score} Baskın`}
              </span>
            </div>
            <p class="axis-desc">${esc(ax.desc)}</p>
            <div class="anchor-chips">
              ${(ax.anchors || []).map((name) => {
                const found = tasteModel.titleLookup.get(trNorm(name));
                const scoreTxt = found && found.rating !== null ? ` · ★ ${formatRating(found.rating)}` : '';
                return found
                  ? `<button type="button" class="anchor-chip" data-open-show="${esc(found.id)}">${esc(found.title)}${scoreTxt}</button>`
                  : `<span class="anchor-chip">${esc(name)}</span>`;
              }).join('')}
            </div>
          </article>
        `).join('')}
      </div>

      <!-- İmza Vitrin 1: Herkes Överken Senin Geçmediklerin -->
      <section class="taste-card">
        <div class="section-head">
          <h2 class="section-title">Herkes Överken Senin Geçmediklerin</h2>
        </div>
        <p class="section-sub" style="margin:0">Genel izleyici puanıyla (IMDb / 2) arandaki en sert negatif makaslar</p>
        <div class="outlier-list">
          ${harshOutliers.map(({ show, imdb5, diff }) => `
            <button type="button" class="outlier-row" data-open-show="${esc(show.id)}">
              <div>
                <div class="outlier-title">${esc(show.title)}</div>
                <div class="outlier-sub">Sen <strong>${formatRating(show.rating)}</strong> · Genel <strong>${imdb5.toFixed(1)}</strong> (IMDb ${show.imdb})</div>
              </div>
              <span class="delta-tag delta-neg">${diff.toFixed(1)}</span>
            </button>
          `).join('')}
        </div>
      </section>

      <!-- İmza Vitrin 2: Genelden Daha Çok Sahiplendiklerin -->
      <section class="taste-card">
        <div class="section-head">
          <h2 class="section-title">Genelden Daha Çok Sahiplendiklerin</h2>
        </div>
        <p class="section-sub" style="margin:0">Dünya ortalamasının üstünde tuttuğun kişisel favorilerin</p>
        <div class="outlier-list">
          ${generousOutliers.map(({ show, imdb5, diff }) => `
            <button type="button" class="outlier-row" data-open-show="${esc(show.id)}">
              <div>
                <div class="outlier-title">${esc(show.title)}</div>
                <div class="outlier-sub">Sen <strong>${formatRating(show.rating)}</strong> · Genel <strong>${imdb5.toFixed(1)}</strong> (IMDb ${show.imdb})</div>
              </div>
              <span class="delta-tag delta-pos">+${diff.toFixed(1)}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }

  // =========================================================================
  // ALTTAN AÇILAN DETAY SHEET (Yıldız Rayı + Aykırılık Cetveli + Benzer Diziler)
  // =========================================================================
  function openShowSheet(showId) {
    const show = showById.get(showId) || ephemeralShows.get(showId);
    if (!show) return;
    ui.openShowId = showId;

    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById('detailSheet');
    backdrop.hidden = false;
    sheet.hidden = false;

    renderSheetContent(show);
    const body = document.getElementById('sheetBody');
    if (body) body.scrollTop = 0;

    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      sheet.classList.add('is-open');
    });
  }

  function closeShowSheet() {
    ui.openShowId = null;
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById('detailSheet');
    backdrop.classList.remove('is-open');
    sheet.classList.remove('is-open');
    setTimeout(() => {
      if (!ui.openShowId) {
        backdrop.hidden = true;
        sheet.hidden = true;
      }
    }, 240);
  }

  function buildStarsSVG(rating) {
    const val = rating || 0;
    const tier = getTierInfo(rating);
    const fillCol = rating ? tier.star : '#8E99AB';
    const emptyCol = '#9AA4B4';

    let html = '';
    for (let i = 1; i <= 5; i++) {
      let mode = 'empty';
      if (val >= i) mode = 'full';
      else if (val >= i - 0.5) mode = 'half';

      const gradId = `sheetStarGrad_${i}`;
      html += `
        <span class="star-cell">
          <svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true">
            ${mode === 'half' ? `
              <defs>
                <linearGradient id="${gradId}" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="50%" stop-color="${fillCol}"/>
                  <stop offset="50%" stop-color="${emptyCol}"/>
                </linearGradient>
              </defs>
            ` : ''}
            <path fill="${mode === 'full' ? fillCol : mode === 'half' ? `url(#${gradId})` : emptyCol}"
                  d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/>
          </svg>
        </span>
      `;
    }
    return html;
  }

  function buildRulerHTML(show, previewRating) {
    const r = previewRating !== undefined ? previewRating : show.rating;
    const imdb5 = show.imdb ? Number((show.imdb / 2).toFixed(1)) : null;

    const toPct = (v) => Math.max(0, Math.min(100, ((v - 1) / 4) * 100));
    const ticks = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

    if (!imdb5) {
      return '';
    }

    const imdbPct = toPct(imdb5);
    const hasUser = r !== null && r !== undefined && r > 0;
    const userPct = hasUser ? toPct(r) : null;
    const tier = getTierInfo(r);

    let comment = 'Puan verdiğinde dünya ortalamasıyla arandaki makas burada belirecek.';
    if (hasUser) {
      const diff = r - imdb5;
      const sign = diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1);
      if (Math.abs(diff) <= 0.3) {
        comment = `<strong>Dünya ile aynı fikirdesin</strong> (Sen ${formatRating(r)} · Genel ${imdb5.toFixed(1)})`;
      } else if (diff <= -1.5) {
        comment = `<strong>Herkes alkışlarken sen kapıdan çevirmişsin</strong> (${sign} puan fark)`;
      } else if (diff <= -0.75) {
        comment = `<strong>Genel izleyicinin epey gerisinde bırakmışsın</strong> (${sign} puan fark)`;
      } else if (diff < -0.3) {
        comment = `<strong>Dünyadan biraz daha mesafelisin</strong> (${sign} puan fark)`;
      } else if (diff >= 0.95) {
        comment = `<strong>Çoğunluğun ıskaladığı kişisel favorin</strong> (${sign} puan fark)`;
      } else if (diff >= 0.5) {
        comment = `<strong>Dünyadan çok daha fazla sahiplenmişsin</strong> (${sign} puan fark)`;
      } else {
        comment = `<strong>Genel izleyiciden bir tık daha çok sevmişsin</strong> (${sign} puan fark)`;
      }
    }

    const leftPct = hasUser ? Math.min(imdbPct, userPct) : 0;
    const widthPct = hasUser ? Math.abs(userPct - imdbPct) : 0;

    return `
      <div class="ruler-box" id="sheetRulerBox">
        <div class="ruler-head">
          <span class="ruler-title">Aykırılık Cetveli</span>
          <span class="ruler-legend">
            <span><i class="legend-ring"></i>Genel ${imdb5.toFixed(1)}</span>
            ${hasUser ? `<span><i class="legend-dot" style="background:${tier.star}"></i>Sen ${formatRating(r)}</span>` : ''}
          </span>
        </div>
        <div class="ruler-track-area">
          <div class="ruler-line"></div>
          ${ticks.map((t) => {
            const p = toPct(t);
            const major = Number.isInteger(t);
            return `
              <span class="ruler-tick ${major ? '' : 'minor'}" style="left:${p}%"></span>
              ${major ? `<span class="ruler-tick-label" style="left:${p}%">${t.toFixed(1)}</span>` : ''}
            `;
          }).join('')}
          ${hasUser ? `<div class="ruler-tension" style="left:${leftPct}%;width:${widthPct}%;background:${tier.star}"></div>` : ''}
          <span class="marker-imdb" style="left:${imdbPct}%" title="Genel izleyici: ${imdb5.toFixed(1)}"></span>
          ${hasUser ? `<span class="marker-user" style="left:${userPct}%;background:${tier.star}" title="Senin puanın: ${formatRating(r)}"></span>` : ''}
        </div>
        <p class="ruler-comment">${comment}</p>
      </div>
    `;
  }

  function renderSheetContent(show) {
    const body = document.getElementById('sheetBody');
    if (!body || !show) return;

    const tier = getTierInfo(show.rating);
    const similars = getSimilarShows(show, 8);
    const showOrig = show.origTitle && trNorm(show.origTitle) !== trNorm(show.title);

    body.innerHTML = `
      <div class="sheet-top">
        <div class="sheet-poster">${renderPosterHTML(show)}</div>
        <div class="sheet-head-info">
          <div class="sheet-close-row">
            <h2 class="sheet-title" id="sheetTitle">${esc(show.title)}</h2>
            <button type="button" class="sheet-close-btn" id="sheetCloseBtn" aria-label="Kapat">✕</button>
          </div>
          ${showOrig ? `<p class="sheet-orig">${esc(show.origTitle)}</p>` : `<div style="height:4px"></div>`}
          <div class="sheet-meta-line">
            ${esc(show.year || '—')} · ${esc(show.platform || 'Platform')}${show.seasons ? ` · ${show.seasons} sezon` : ''}${show.runtime ? ` · ~${show.runtime} dk` : ''}${show.imdb ? ` · IMDb ${show.imdb}` : ''}
          </div>
          <div class="commit-badges" style="margin-top:5px">
            ${show.ended !== undefined ? `<span class="commit-pill ${show.ended ? 'is-ended' : ''}">${show.ended ? '✓ Final Yaptı (Hikaye Tamam)' : 'Devam Ediyor'}</span>` : ''}
            ${show.latestSeason && show.latestSeason.premiereDate ? `<span class="commit-pill">Son: S${show.latestSeason.number} (${formatTrDate(show.latestSeason.premiereDate)})</span>` : ''}
            ${show.upcomingSeason ? `<span class="commit-pill" style="background:var(--accent-soft);color:var(--accent-primary)">Sıradaki: S${show.upcomingSeason.number} ${show.upcomingSeason.premiereDate ? formatTrDate(show.upcomingSeason.premiereDate) : '(Onaylı)'}</span>` : ''}
          </div>
          <div class="genre-tags">
            ${(show.genres || []).map((g) => `<span class="genre-tag">${esc(g)}</span>`).join('')}
            ${show.rating === null ? `<span class="tier-pill tier-4">%${show.matchScore} uyum</span>` : ''}
          </div>
        </div>
      </div>

      ${show.summary ? `<p class="sheet-summary">${esc(show.summary)}</p>` : ''}

      ${show.hasDual ? `
        <div class="spotlight-card is-amber" style="margin-bottom:12px">
          <div class="spotlight-meta">
            <div class="spotlight-kicker">İKİ AYRI PUAN KAYDI VAR</div>
            <div class="spotlight-title">4.0 mı kalsın, 3.5 mi?</div>
          </div>
          <div class="dual-actions">
            <button type="button" class="mini-action-btn amber" data-unify-rings="4">4.0 Sabitle</button>
            <button type="button" class="mini-action-btn amber" data-unify-rings="3.5">3.5 Sabitle</button>
          </div>
        </div>
      ` : ''}

      <!-- 0.5 Adımlı Dokun & Kaydır Yıldız Rayı -->
      <div class="rating-panel">
        <div class="rating-panel-head">
          <span class="rating-panel-label">Senin Puanın (Dokun veya Kaydır)</span>
          <span class="tier-pill ${tier.cls}" id="liveScoreBadge">
            ${show.rating !== null ? `<span class="star-ic">★</span>${formatRating(show.rating)} · ${tier.label}` : 'Henüz Puansız'}
          </span>
        </div>

        <div class="star-rail-wrap">
          <div class="star-rail" id="sheetStarRail" role="slider" aria-label="0.5 adımlı puan seçici" aria-valuemin="1" tabindex="0" aria-valuemax="5" aria-valuenow="${show.rating || 0}">
            ${buildStarsSVG(show.rating)}
          </div>
        </div>

        <div class="rating-sub-actions">
          <div class="step-nudge-group">
            <button type="button" class="nudge-btn" id="nudgeDownBtn" aria-label="Yarım puan düşür">−0.5</button>
            <button type="button" class="nudge-btn" id="nudgeUpBtn" aria-label="Yarım puan artır">+0.5</button>
          </div>
          <button type="button" class="btn-secondary ${show.status === 'watchlist' && show.rating === null ? 'is-saved' : ''}" id="sheetWatchlistBtn">
            ${show.rating !== null
              ? 'Puanı kaldır · İzleneceklere at'
              : (show.status === 'watchlist' ? '✓ Listemde · çıkar' : '+ İzleneceklere at')}
          </button>
        </div>
      </div>

      <!-- Yarım Bıraktım (DNF) Sinyali -->
      <div class="dnf-box">
        <div class="dnf-row-head">
          <div>
            <strong style="font-size:13px;color:var(--ink-primary)">Yarım mı bıraktın?</strong>
            <div style="font-size:11.5px;color:var(--ink-muted)">Öneri motoru bıraktığın dizilerin tonundan kaçınır</div>
          </div>
          <button type="button" class="dnf-toggle-btn ${show.status === 'dnf' ? 'is-dnf' : ''}" id="sheetDnfToggleBtn">
            ${show.status === 'dnf' ? '✕ Yarım Bırakıldı · Geri Al' : '✕ Yarım Bıraktım'}
          </button>
        </div>
        ${show.status === 'dnf' ? `
          <div class="dnf-reasons">
            ${DNF_REASONS.map((rsn) => `
              <button type="button" class="dnf-reason-chip ${show.dnfReason === rsn ? 'is-active' : ''}" data-dnf-reason="${esc(rsn)}">${esc(rsn)}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <!-- Aykırılık Cetveli -->
      <div id="sheetRulerMount">${buildRulerHTML(show)}</div>

      ${show.rating === null && show.liveReason ? `
        <div class="why-box" style="margin-bottom:16px">
          <strong>Sana Özel Not:</strong> ${esc(show.liveReason)}
        </div>
      ` : ''}

      <!-- Benzer Diziler Yatay Şeridi -->
      ${similars.length > 0 ? `
        <div class="section-block" style="margin-bottom:4px">
          <div class="section-head">
            <h3 class="section-title">Benzer Diziler</h3>
            <span class="section-sub">Ortak atmosfer & tempo</span>
          </div>
          <div class="horiz-shelf">
            ${similars.map((sim) => `
              <button type="button" class="shelf-card" data-open-show="${esc(sim.id)}">
                ${renderPosterHTML(
                  sim,
                  sim.rating !== null
                    ? renderScoreBadge(sim)
                    : `<span class="tier-pill tier-4">%${sim.matchScore}</span>`
                )}
                <h4 class="shelf-card-title">${esc(sim.title)}</h4>
                <p class="shelf-card-sub">${sim.rating !== null ? 'Arşivinde' : `${esc(sim.year || '')} · Öneri`}</p>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    document.getElementById('sheetCloseBtn')?.addEventListener('click', closeShowSheet);
    document.getElementById('sheetWatchlistBtn')?.addEventListener('click', () => toggleWatchlist(show.id));
    document.getElementById('sheetDnfToggleBtn')?.addEventListener('click', () => {
      if (show.status === 'dnf') setShowDNF(show.id, null);
      else setShowDNF(show.id, 'S1 sarmadı');
    });
    body.querySelectorAll('[data-dnf-reason]').forEach((chip) => {
      chip.addEventListener('click', () => setShowDNF(show.id, chip.getAttribute('data-dnf-reason')));
    });

    document.getElementById('nudgeDownBtn')?.addEventListener('click', () => {
      const base = show.rating !== null ? show.rating : 3.5;
      const next = Math.max(1.0, base - 0.5);
      setShowRating(show.id, next);
    });

    document.getElementById('nudgeUpBtn')?.addEventListener('click', () => {
      const base = show.rating !== null ? show.rating : 3.5;
      const next = Math.min(5.0, base + 0.5);
      setShowRating(show.id, next);
    });

    bindStarRailGesture(show);
    observePostersIn(body);
    body.querySelectorAll('.poster-box[data-poster-key]').forEach((box) => {
      const k = box.getAttribute('data-poster-key');
      const q = box.getAttribute('data-poster-query');
      if (k && q && !posterCache[k] && !posterFailed.has(k)) enqueuePosterFetch(k, q);
    });
  }

  function bindStarRailGesture(show) {
    const rail = document.getElementById('sheetStarRail');
    if (!rail) return;

    
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = Math.min(5.0, (show.rating || 3.0) + 0.5);
        setShowRating(show.id, next);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.max(1.0, (show.rating || 3.0) - 0.5);
        setShowRating(show.id, next);
      }
    });

    let dragging = false;
    let draftScore = show.rating;

    const scoreFromEvent = (e) => {
      const rect = rail.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const raw = (relX / rect.width) * 5;
      const snapped = Math.ceil(raw * 2) / 2;
      return Math.max(1.0, Math.min(5.0, snapped));
    };

    const previewScore = (val) => {
      draftScore = val;
      rail.innerHTML = buildStarsSVG(val);
      const badge = document.getElementById('liveScoreBadge');
      if (badge) {
        const t = getTierInfo(val);
        badge.className = `tier-pill ${t.cls}`;
        badge.innerHTML = `<span class="star-ic">★</span>${formatRating(val)} · ${t.label}`;
      }
      const rulerMount = document.getElementById('sheetRulerMount');
      if (rulerMount) {
        rulerMount.innerHTML = buildRulerHTML(show, val);
      }
    };

    rail.addEventListener('pointerdown', (e) => {
      dragging = true;
      rail.classList.add('is-dragging');
      try { rail.setPointerCapture(e.pointerId); } catch (_) {}
      previewScore(scoreFromEvent(e));
    });

    rail.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      previewScore(scoreFromEvent(e));
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove('is-dragging');
      try { rail.releasePointerCapture(e.pointerId); } catch (_) {}
      if (draftScore !== null && draftScore !== undefined) {
        setShowRating(show.id, draftScore);
      }
    };

    rail.addEventListener('pointerup', finishDrag);
    rail.addEventListener('pointercancel', () => {
      dragging = false;
      rail.classList.remove('is-dragging');
      renderSheetContent(showById.get(show.id));
    });
  }

  // --- Yedekle / İçe Aktar / Sıfırla Menüsü ---
  function initBackupMenu() {
    const btn = document.getElementById('backupMenuBtn');
    const menu = document.getElementById('backupMenu');
    const exportBtn = document.getElementById('exportJsonBtn');
    const importInput = document.getElementById('importJsonInput');
    const resetBtn = document.getElementById('resetDataBtn');
    const resetLabel = document.getElementById('resetBtnLabel');

    const closeMenu = () => {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      ui.confirmingReset = false;
      resetBtn.classList.remove('is-confirming');
      resetLabel.textContent = 'İlk 78 Diziye Sıfırla';
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      if (willOpen) {
        menu.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
      } else {
        closeMenu();
      }
    });

    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) {
        closeMenu();
      }
    });

    
    const phoneGuideBtn = document.getElementById('phoneGuideBtn');
    if (phoneGuideBtn) {
      phoneGuideBtn.addEventListener('click', () => {
        closeMenu();
        ui.openShowId = '__phone_guide__';
        const backdrop = document.getElementById('sheetBackdrop');
        const sheet = document.getElementById('detailSheet');
        const body = document.getElementById('sheetBody');
        backdrop.hidden = false;
        sheet.hidden = false;
        body.innerHTML = `
          <div class="sheet-close-row" style="margin-bottom:10px">
            <h2 class="sheet-title" id="sheetTitle">Telefonda Tam Ekran Kullan</h2>
            <button type="button" class="sheet-close-btn" id="sheetCloseBtn" aria-label="Kapat">✕</button>
          </div>
          <p class="sheet-summary" style="margin-bottom:14px">Outlier telefonunda gerçek bir uygulama gibi tam ekran ve çevrimdışı çalışır:</p>
          <div class="why-box" style="margin-bottom:10px">
            <strong>1. En Hızlı Yol (AirDrop / iCloud / WhatsApp):</strong><br>
            Klasördeki tek dosyalık <code>Dizi-Atlasi-Mobil.html</code> dosyasını AirDrop veya WhatsApp ile telefonuna gönderip dokunarak anında açabilirsin.
          </div>
          <div class="why-box" style="margin-bottom:10px">
            <strong>2. iPhone Ana Ekrana Uygulama Olarak Ekleme:</strong><br>
            Safari'de açtıktan sonra alt ortadaki <strong>Paylaş</strong> simgesine ve ardından <strong>Ana Ekrana Ekle</strong> seçeneğine dokun. Özel ikonuyla tam ekran uygulama olur.
          </div>
          <div class="why-box">
            <strong>3. Android Kurulumu:</strong><br>
            Chrome'da sağ üst menüden <strong>Uygulamayı yükle / Ana ekrana ekle</strong> seçeneğine dokun.
          </div>
        `;
        document.getElementById('sheetCloseBtn')?.addEventListener('click', closeShowSheet);
        requestAnimationFrame(() => {
          backdrop.classList.add('is-open');
          sheet.classList.add('is-open');
        });
      });
    }

    exportBtn.addEventListener('click', () => {
      const payload = {
        app: 'dizi-atlasi',
        exportedAt: new Date().toISOString(),
        userState,
        archiveSnapshot: allShows
          .filter((s) => s.inArchive)
          .map((s) => ({ id: s.id, title: s.title, rating: s.rating, status: s.status }))
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `outlier-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      closeMenu();
      showToast('Arşiv yedeği indirildi');
    });

    importInput.addEventListener('change', () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed && parsed.userState && typeof parsed.userState === 'object') {
            userState = {
              ...userState,
              overrides: parsed.userState.overrides || {},
              customShows: Array.isArray(parsed.userState.customShows) ? parsed.userState.customShows : [],
              duelElo: parsed.userState.duelElo || {},
              duelCount: parsed.userState.duelCount || 0,
              myPlatforms: Array.isArray(parsed.userState.myPlatforms) ? parsed.userState.myPlatforms : [],
              seenSeasons: parsed.userState.seenSeasons || {}
            };
            persistUserState();
            rebuildCatalogAndScores();
            renderActiveTab();
            showToast('Yedek geri yüklendi');
          } else {
            showToast('Bu dosya geçerli bir yedek değil');
          }
        } catch (_) {
          showToast('Yedek dosyası okunamadı');
        }
        importInput.value = '';
        closeMenu();
      };
      reader.readAsText(file);
    });

    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!ui.confirmingReset) {
        ui.confirmingReset = true;
        resetBtn.classList.add('is-confirming');
        resetLabel.textContent = 'Emin misin? Tekrar dokun';
        return;
      }
      userState = { overrides: {}, customShows: [], duelElo: {}, duelCount: 0, myPlatforms: userState.myPlatforms || [], onlyMyPlatforms: false, seenSeasons: {}, theme: userState.theme || 'light' };
      persistUserState();
      rebuildCatalogAndScores();
      closeMenu();
      renderActiveTab();
      showToast('İlk 78 dizilik arşive dönüldü');
    });
  }

  // --- Toast ---
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  // --- Genel Tıklama Delegasyonu ---

  // =========================================================================
  // HIZLI DİZİ EKLEME SHEET'İ (Canlı Arama + Notlardan Toplu Yapıştır)
  // =========================================================================
  let addSearchTimer = null;
  let addSearchAbort = null;

  function slugifyId(str) {
    return 'custom-' + trNorm(str).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function openAddShowSheet(initialMode = 'search') {
    ui.openShowId = '__add_show__';
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById('detailSheet');
    const body = document.getElementById('sheetBody');
    if (!backdrop || !sheet || !body) return;

    backdrop.hidden = false;
    sheet.hidden = false;

    const renderMode = (mode) => {
      if (mode === 'search') {
        body.innerHTML = `
          <div class="sheet-close-row" style="margin-bottom:10px">
            <h2 class="sheet-title" id="sheetTitle">Yeni Dizi Ekle</h2>
            <button type="button" class="sheet-close-btn" id="sheetCloseBtn" aria-label="Kapat">✕</button>
          </div>
          <div class="add-mode-tabs" role="tablist">
            <button type="button" class="add-mode-tab is-active" id="tabModeSearch">Ara & Puanla</button>
            <button type="button" class="add-mode-tab" id="tabModePaste">Notlardan Yapıştır</button>
          </div>
          <div class="search-field" style="margin-bottom:6px">
            <svg class="search-ic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line></svg>
            <input type="search" id="quickAddInput" placeholder="Dizi adı yaz (ör. Peaky Blinders, Şahsiyet)..." autocomplete="off">
          </div>
          <p class="section-sub" style="margin:0 0 8px">Sonuca dokunarak yıldız puanı verebilir veya izleneceklere atabilirsin.</p>
          <div id="quickAddResults" class="add-result-list"></div>
        `;

        document.getElementById('sheetCloseBtn')?.addEventListener('click', closeShowSheet);
        document.getElementById('tabModePaste')?.addEventListener('click', () => renderMode('paste'));

        const input = document.getElementById('quickAddInput');
        const resBox = document.getElementById('quickAddResults');

        const renderSearchItems = (qRaw, extItems = [], loading = false) => {
          const q = trNorm(qRaw);
          if (!q) {
            const suggestions = allShows.filter((s) => s.rating === null && s.status !== 'watchlist').slice(0, 5);
            resBox.innerHTML = suggestions.map((s) => `
              <button type="button" class="add-result-row" data-pick-existing="${esc(s.id)}">
                <div class="add-result-poster">${renderPosterHTML(s)}</div>
                <div class="add-result-info">
                  <h4 class="add-result-title">${esc(s.title)}</h4>
                  <p class="add-result-sub">${esc(s.year || '')} · ${esc(s.platform || '')} · %${s.matchScore} uyum</p>
                </div>
                <span class="add-quick-pill">Puanla</span>
              </button>
            `).join('');
            observePostersIn(resBox);
            resBox.querySelectorAll('[data-pick-existing]').forEach((btn) => {
              btn.addEventListener('click', () => openShowSheet(btn.getAttribute('data-pick-existing')));
            });
            return;
          }

          const localHits = allShows.filter((s) =>
            trNorm(s.title).includes(q) || trNorm(s.origTitle || '').includes(q)
          ).slice(0, 6);

          const localNorms = new Set(localHits.map((s) => trNorm(s.origTitle || s.title)));
          const extFiltered = extItems.filter((x) => !localNorms.has(trNorm(x.origTitle || x.title))).slice(0, 8);

          let htmlOut = localHits.map((s) => `
            <button type="button" class="add-result-row" data-pick-existing="${esc(s.id)}">
              <div class="add-result-poster">${renderPosterHTML(s)}</div>
              <div class="add-result-info">
                <h4 class="add-result-title">${esc(s.title)}</h4>
                <p class="add-result-sub">${esc(s.year || '')} · ${s.rating !== null ? `Arşivinde (★${formatRating(s.rating)})` : (s.status === 'watchlist' ? 'İzleneceklerde' : 'Katalogda')}</p>
              </div>
              <span class="add-quick-pill">${s.rating !== null ? 'Düzenle' : 'Puanla'}</span>
            </button>
          `).join('');

          htmlOut += extFiltered.map((ext, i) => `
            <button type="button" class="add-result-row" data-pick-ext="${i}">
              <div class="add-result-poster">${renderPosterHTML(ext)}</div>
              <div class="add-result-info">
                <h4 class="add-result-title">${esc(ext.title)}</h4>
                <p class="add-result-sub">${esc(ext.year || '—')} · ${esc(ext.platform || 'TVMaze')}${ext.imdb ? ` · Genel ${ext.imdb}` : ''}</p>
              </div>
              <span class="add-quick-pill">+ Seç</span>
            </button>
          `).join('');

          if (loading) {
            htmlOut += `<p class="section-sub" style="padding:6px 2px">Dünya arşivine bakılıyor...</p>`;
          }

          htmlOut += `
            <button type="button" class="add-result-row" id="manualCreateBtn">
              <div class="add-result-info">
                <h4 class="add-result-title">"${esc(qRaw.trim())}" dizisini doğrudan ekle</h4>
                <p class="add-result-sub">Aramada yoksa kendi başlığıyla oluşturup puanla</p>
              </div>
              <span class="add-quick-pill">+ Oluştur</span>
            </button>
          `;

          resBox.innerHTML = htmlOut;
          observePostersIn(resBox);
          resBox.querySelectorAll('.poster-box[data-poster-key]').forEach((box) => {
            const k = box.getAttribute('data-poster-key');
            const pq = box.getAttribute('data-poster-query');
            if (k && pq && !posterCache[k] && !posterFailed.has(k)) enqueuePosterFetch(k, pq);
          });

          resBox.querySelectorAll('[data-pick-existing]').forEach((btn) => {
            btn.addEventListener('click', () => openShowSheet(btn.getAttribute('data-pick-existing')));
          });
          resBox.querySelectorAll('[data-pick-ext]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const ext = extFiltered[Number(btn.getAttribute('data-pick-ext'))];
              if (!ext) return;
              const scoredExt = { ...ext, ...scoreShowForUser(ext, tasteModel) };
              ephemeralShows.set(scoredExt.id, scoredExt);
              openShowSheet(scoredExt.id);
            });
          });
          document.getElementById('manualCreateBtn')?.addEventListener('click', () => {
            const cleanTitle = qRaw.trim();
            if (!cleanTitle) return;
            const custom = {
              id: slugifyId(cleanTitle),
              title: cleanTitle,
              origTitle: cleanTitle,
              tvmazeQuery: cleanTitle,
              rating: null,
              status: 'watchlist',
              year: new Date().getFullYear(),
              platform: 'Kişisel Kayıt',
              genres: ['Dram'],
              vibes: [],
              pace: 'orta-hizli',
              imdb: null,
              seasons: null,
              summary: ''
            };
            const saved = ensureExternalShowRegistered(custom);
            openShowSheet(saved.id);
          });
        };

        renderSearchItems('');
        setTimeout(() => input?.focus(), 60);

        input?.addEventListener('input', () => {
          const val = input.value || '';
          clearTimeout(addSearchTimer);
          if (addSearchAbort) addSearchAbort.abort();
          if (val.trim().length < 2) {
            renderSearchItems(val, [], false);
            return;
          }
          renderSearchItems(val, [], true);
          addSearchTimer = setTimeout(() => {
            const ctrl = new AbortController();
            addSearchAbort = ctrl;
            fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(val.trim())}`, { signal: ctrl.signal })
              .then((r) => (r.ok ? r.json() : []))
              .then((items) => {
                if (ctrl.signal.aborted) return;
                const mapped = (items || []).slice(0, 12).map((it) => it && it.show && it.show.name ? mapTvmazeShow(it.show) : null).filter(Boolean);
                if (document.getElementById('quickAddInput')?.value === val) {
                  renderSearchItems(val, mapped, false);
                }
              })
              .catch(() => {
                if (!ctrl.signal.aborted && document.getElementById('quickAddInput')?.value === val) {
                  renderSearchItems(val, [], false);
                }
              });
          }, 300);
        });
      } else {
        body.innerHTML = `
          <div class="sheet-close-row" style="margin-bottom:10px">
            <h2 class="sheet-title" id="sheetTitle">Akıllı Not Yapıştırıcı</h2>
            <button type="button" class="sheet-close-btn" id="sheetCloseBtn" aria-label="Kapat">✕</button>
          </div>
          <div class="add-mode-tabs" role="tablist">
            <button type="button" class="add-mode-tab" id="tabModeSearch">Ara & Puanla</button>
            <button type="button" class="add-mode-tab is-active" id="tabModePaste">Notlardan Yapıştır</button>
          </div>
          <p class="section-sub" style="margin:0 0 8px">Apple Notlar / WhatsApp listeni olduğu gibi yapıştır. <strong>5'lik</strong> (<code>Shogun 4.5</code>), <strong>10'luk</strong> (<code>Sopranos 9/10</code>), <strong>yarım bırakılan</strong> (<code>Westworld yarım</code>) ve <strong>izlenecek</strong> satırları otomatik ayırır:</p>
          <textarea id="bulkPasteInput" class="paste-textarea" placeholder="Peaky Blinders 4.5&#10;The Sopranos 9/10&#10;Westworld (2. sezonda bıraktım)&#10;Andor - izlenecek"></textarea>
          <div id="pasteLivePreview" class="paste-preview-box" hidden></div>
          <button type="button" class="btn-primary" id="runBulkImportBtn" style="width:100%;min-height:46px">Listeyi Arşivime İşle</button>
        `;

        const parseNoteLines = (rawText) => {
          const lines = (rawText || '').split(/\r?\n/).map((l) => l.replace(/^[•\-*☑️✅\d.)\s]+/, '').trim()).filter(Boolean);
          const parsed = [];
          for (const line of lines) {
            const lower = trNorm(line);
            const isDnf = /\b(biraktim|yarim|dnf|sarmadi)\b/.test(lower);
            const cleaned = line
              .replace(/\((?:[^)]*(?:bıraktım|biraktim|yarım|yarim|izlenecek)[^)]*)\)/gi, '')
              .replace(/[-–—:]?\s*(?:yarım bıraktım|bıraktım|izlenecek|listem)\s*$/gi, '')
              .trim();

            const m = cleaned.match(/^(.*?)\s+([0-9]+(?:[.,][0-9]+)?)\s*(?:\/\s*(5|10))?\s*$/);
            let namePart = cleaned || line;
            let ratingVal = null;
            if (!isDnf && m && m[1].trim()) {
              const num = parseFloat(m[2].replace(',', '.'));
              const scale = m[3] === '10' || (num > 5 && num <= 10) ? 2 : 1;
              const scaled = num / scale;
              if (scaled >= 0.5 && scaled <= 5.0) {
                namePart = m[1].trim();
                ratingVal = Math.max(1.0, Math.min(5.0, Math.round(scaled * 2) / 2));
              }
            }
            if (!trNorm(namePart)) continue;
            parsed.push({
              title: namePart,
              rating: ratingVal,
              status: isDnf ? 'dnf' : (ratingVal !== null ? 'watched' : 'watchlist'),
              dnfReason: isDnf ? 'Notlardan yarım bırakıldı' : null
            });
          }
          return parsed;
        };

        const txtEl = document.getElementById('bulkPasteInput');
        const prevEl = document.getElementById('pasteLivePreview');

        txtEl?.addEventListener('input', () => {
          const items = parseNoteLines(txtEl.value);
          if (!items.length) {
            prevEl.hidden = true;
            return;
          }
          const rCnt = items.filter((x) => x.status === 'watched').length;
          const dCnt = items.filter((x) => x.status === 'dnf').length;
          const wCnt = items.filter((x) => x.status === 'watchlist').length;
          prevEl.hidden = false;
          prevEl.innerHTML = `
            <div style="font-weight:700;color:var(--ink-primary);margin-bottom:4px">Algılanan: ${items.length} dizi (${rCnt} puanlı · ${dCnt} yarım · ${wCnt} izlenecek)</div>
            ${items.slice(0, 8).map((it) => `
              <div>• <strong>${esc(it.title)}</strong> — ${it.status === 'dnf' ? '✕ Yarım Bırakıldı' : (it.rating !== null ? `★ ${formatRating(it.rating)}` : 'İzlenecek')}</div>
            `).join('')}
            ${items.length > 8 ? `<div>...ve ${items.length - 8} satır daha</div>` : ''}
          `;
        });

        document.getElementById('sheetCloseBtn')?.addEventListener('click', closeShowSheet);
        document.getElementById('tabModeSearch')?.addEventListener('click', () => renderMode('search'));
        document.getElementById('runBulkImportBtn')?.addEventListener('click', () => {
          const items = parseNoteLines(txtEl?.value || '');
          if (!items.length) {
            showToast('En az bir dizi satırı yaz');
            return;
          }
          let added = 0;
          let updated = 0;
          for (const it of items) {
            const normName = trNorm(it.title);
            const existing = allShows.find((s) => trNorm(s.title) === normName || trNorm(s.origTitle || '') === normName);
            if (existing) {
              const prev = userState.overrides[existing.id] || {};
              userState.overrides[existing.id] = {
                ...prev,
                rating: it.status === 'dnf' ? null : (it.rating !== null ? it.rating : existing.rating),
                status: it.status,
                dnfReason: it.dnfReason || prev.dnfReason || null,
                updatedAt: Date.now()
              };
              updated++;
            } else {
              const newId = slugifyId(it.title);
              userState.customShows.push({
                id: newId,
                title: it.title,
                origTitle: it.title,
                tvmazeQuery: it.title,
                rating: it.rating,
                status: it.status,
                dnfReason: it.dnfReason,
                year: null,
                platform: 'Notlardan Eklendi',
                genres: ['Dram'],
                vibes: [],
                pace: 'orta-hizli',
                imdb: null,
                seasons: null,
                summary: ''
              });
              userState.overrides[newId] = {
                rating: it.rating,
                status: it.status,
                dnfReason: it.dnfReason,
                updatedAt: Date.now()
              };
              added++;
            }
          }
          persistUserState();
          rebuildCatalogAndScores();
          closeShowSheet();
          switchTab('archive');
          showToast(`${added + updated} dizi arşive işlendi`);
        });
      }
    };

    renderMode(initialMode);
    body.scrollTop = 0;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      sheet.classList.add('is-open');
    });
  }

  function initGlobalEvents() {
    document.getElementById('openAddShowBtn')?.addEventListener('click', () => openAddShowSheet('search'));
    document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);
    document.getElementById('menuDuelBtn')?.addEventListener('click', () => {
      document.getElementById('backupMenu').hidden = true;
      openDuelSheet();
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('sheetBackdrop')?.addEventListener('click', closeShowSheet);
    document.getElementById('sheetGrabber')?.addEventListener('click', closeShowSheet);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && ui.openShowId) closeShowSheet();
    });

    document.getElementById('appFrame')?.addEventListener('click', (e) => {
      const unifyBtn = e.target.closest('[data-unify-rings]');
      if (unifyBtn) {
        e.stopPropagation();
        const score = Number(unifyBtn.getAttribute('data-unify-rings'));
        setShowRating('rings-of-power', score, {
          unifiedDual: true,
          toastMsg: `Güç Yüzükleri ${score.toFixed(1)} puanda sabitlendi`
        });
        return;
      }

      const watchBtn = e.target.closest('[data-toggle-watch]');
      if (watchBtn) {
        e.stopPropagation();
        toggleWatchlist(watchBtn.getAttribute('data-toggle-watch'));
        return;
      }

      const openCard = e.target.closest('[data-open-show]');
      if (openCard) {
        openShowSheet(openCard.getAttribute('data-open-show'));
      }
    });
  }

  // --- Service Worker Kaydı ---
  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // --- Başlat ---
  function boot() {
    applyTheme();
    initPosterObserver();
    rebuildCatalogAndScores();
    initBackupMenu();
    initGlobalEvents();
    renderActiveTab();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
