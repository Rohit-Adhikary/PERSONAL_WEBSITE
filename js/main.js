/**
 * ROHIT ADHIKARI — PORTFOLIO CONTROLLER
 * Connected directly to Codeforces Profile & API: Rohit_Adhikari
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ordered sequence of all tabs for computing slide direction
  const TAB_ORDER = [
    'tab-home',
    'tab-about',
    'tab-skills',
    'tab-codeforces',
    'tab-leetcode',
    'tab-kaggle',
    'tab-projects',
    'tab-contact'
  ];

  const tabPanels = document.querySelectorAll('.tab-panel');
  const navLinks = document.querySelectorAll('.nav-link.tab-trigger');
  const allTabTriggers = document.querySelectorAll('.tab-trigger');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  let currentTabId = 'tab-home';

  function closeMobileMenu() {
    if (navMenu && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      }
    }
  }

  /**
   * Switch to target tab with smooth directional slide animation (left or right)
   */
  function switchToTab(targetTabId, updateHash = true, animate = true) {
    const targetPanel = document.getElementById(targetTabId) || document.getElementById('tab-home');
    if (!targetPanel) return;

    const alreadyActive = targetPanel.id === currentTabId && targetPanel.classList.contains('active');
    if (alreadyActive) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      closeMobileMenu();
      return;
    }

    const currentIndex = TAB_ORDER.indexOf(currentTabId);
    const targetIndex = TAB_ORDER.indexOf(targetPanel.id);

    // If clicking forward (targetIndex > currentIndex): Slide in from RIGHT (screen moves left)
    // If clicking backward (targetIndex < currentIndex): Slide in from LEFT (screen moves right)
    const isSlideFromRight = targetIndex >= currentIndex;
    const slideClass = isSlideFromRight ? 'slide-in-right' : 'slide-in-left';

    // 1. Reset all panels
    tabPanels.forEach(panel => {
      panel.classList.remove('active', 'slide-in-right', 'slide-in-left');
      panel.style.display = 'none';
    });

    // 2. Animate and activate target panel
    targetPanel.style.display = 'block';
    targetPanel.classList.add('active');
    if (animate) {
      targetPanel.classList.add(slideClass);
    }

    currentTabId = targetPanel.id;

    // 3. Highlight current nav button & segmented buttons
    const isCPTab = ['tab-codeforces', 'tab-leetcode', 'tab-kaggle', 'tab-cp'].includes(targetPanel.id);

    navLinks.forEach(link => {
      link.classList.remove('active');
      const linkTab = link.getAttribute('data-tab');
      if (linkTab === targetPanel.id || (isCPTab && (link.classList.contains('nav-link-cp') || linkTab === 'tab-cp' || linkTab === 'tab-codeforces'))) {
        link.classList.add('active');
      }
    });

    const segmentedButtons = document.querySelectorAll('.seg-btn');
    segmentedButtons.forEach(btn => {
      if (btn.getAttribute('data-tab') === targetPanel.id) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // 4. Scroll page smoothly to top (instant on initial non-animated load)
    window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' });

    // 5. Update browser URL hash without duplicate history entries
    if (updateHash) {
      const cleanHash = '#' + targetPanel.id.replace('tab-', '');
      if (window.location.hash !== cleanHash) {
        if (history.pushState) {
          history.pushState(null, null, cleanHash);
        } else {
          location.hash = cleanHash;
        }
      }
    }

    // 6. Close mobile menu if open
    closeMobileMenu();
  }

  // Click listeners for all tab triggers
  allTabTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = trigger.getAttribute('data-tab');
      if (targetTab) {
        switchToTab(targetTab);
      }
    });
  });

  // Handle URL hash on initial load or browser navigation
  function handleHash(animate = true) {
    const hash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (hash) {
      if (hash === 'cp') {
        switchToTab('tab-codeforces', false, animate);
        return;
      }
      const targetId = 'tab-' + hash;
      if (document.getElementById(targetId)) {
        switchToTab(targetId, false, animate);
        return;
      }
    }
    switchToTab('tab-home', false, animate);
  }

  window.addEventListener('hashchange', () => handleHash(true));
  window.addEventListener('popstate', () => handleHash(true));
  handleHash(false);

  /**
   * Preloaded exact submission activity dates for Rohit_Adhikari (241 active days)
   * Ensures instant loading even before the Codeforces API network call finishes
   */
  const CF_PRELOADED_DATES = {"2026-11-15": 3, "2026-11-13": 2, "2026-11-12": 5, "2026-11-02": 6, "2026-11-01": 1, "2026-10-31": 8, "2026-10-27": 1, "2026-10-26": 1, "2026-10-17": 1, "2026-10-11": 1, "2026-10-09": 2, "2026-09-25": 3, "2026-09-22": 2, "2026-09-20": 15, "2026-09-19": 10, "2026-09-18": 1, "2026-09-17": 3, "2026-09-16": 1, "2026-09-15": 6, "2026-09-14": 1, "2026-09-13": 2, "2026-09-12": 2, "2026-09-11": 12, "2026-09-10": 1, "2026-09-09": 3, "2026-09-08": 13, "2026-09-07": 4, "2026-09-06": 4, "2026-09-05": 8, "2026-09-04": 10, "2026-09-03": 5, "2026-09-02": 8, "2026-09-01": 4, "2026-08-31": 2, "2026-08-30": 2, "2026-08-29": 3, "2026-08-28": 7, "2026-08-27": 1, "2026-08-26": 1, "2026-08-25": 2, "2026-08-24": 4, "2026-08-23": 1, "2026-08-22": 7, "2026-08-21": 3, "2026-08-20": 9, "2026-08-19": 1, "2026-08-18": 2, "2026-08-17": 1, "2026-08-16": 4, "2026-08-15": 6, "2026-08-14": 5, "2026-08-13": 9, "2026-08-12": 10, "2026-08-11": 1, "2026-08-10": 7, "2026-08-09": 8, "2026-08-08": 9, "2026-08-07": 5, "2026-08-06": 8, "2026-08-05": 6, "2026-08-04": 2, "2026-08-03": 10, "2026-08-02": 23, "2026-08-01": 8, "2026-07-31": 9, "2026-07-30": 3, "2026-07-29": 9, "2026-07-28": 6, "2026-07-27": 3, "2026-07-26": 2, "2026-07-25": 1, "2026-07-24": 1, "2026-07-23": 1, "2026-07-22": 5, "2026-07-21": 1, "2026-07-20": 2, "2026-07-19": 1, "2026-07-18": 5, "2026-07-17": 7, "2026-07-16": 1, "2026-07-15": 1, "2026-07-14": 5, "2026-07-13": 14, "2026-07-12": 4, "2026-07-11": 1, "2026-07-10": 2, "2026-07-09": 6, "2026-07-08": 2, "2026-07-07": 1, "2026-07-06": 4, "2026-07-05": 1, "2026-07-02": 1, "2026-06-30": 2, "2026-06-29": 1, "2026-06-28": 1, "2026-06-27": 1, "2026-06-26": 1, "2026-06-25": 1, "2026-06-24": 1, "2026-06-22": 1, "2026-06-21": 4, "2026-06-20": 2, "2026-06-19": 1, "2026-06-18": 1, "2026-06-17": 1, "2026-06-16": 2, "2026-06-15": 1, "2026-06-14": 2, "2026-06-13": 1, "2026-06-12": 1, "2026-06-11": 1, "2026-06-10": 1, "2026-06-09": 4, "2026-06-08": 1, "2026-06-07": 4, "2026-06-06": 1, "2026-06-05": 1, "2026-06-04": 1, "2026-06-03": 1, "2026-06-02": 1, "2026-06-01": 1, "2026-05-30": 2, "2026-05-29": 1, "2026-05-28": 2, "2026-05-27": 1, "2026-05-26": 1, "2026-05-25": 1, "2026-05-24": 1, "2026-05-23": 1, "2026-05-22": 2, "2026-05-21": 2, "2026-05-20": 3, "2026-05-19": 3, "2026-05-17": 2, "2026-05-16": 3, "2026-05-15": 2, "2026-05-14": 1, "2026-05-13": 5, "2026-05-12": 1, "2026-05-11": 1, "2026-05-10": 1, "2026-05-09": 5, "2026-05-08": 4, "2026-05-07": 1, "2026-05-06": 1, "2026-05-05": 5, "2026-05-04": 1, "2026-05-03": 1, "2026-05-02": 2, "2026-05-01": 1, "2026-04-30": 1, "2026-04-29": 2, "2026-04-28": 3, "2026-04-27": 2, "2026-04-26": 1, "2026-04-25": 1, "2026-04-23": 1, "2026-04-22": 2, "2026-04-21": 2, "2026-04-20": 1, "2026-04-19": 2, "2026-04-18": 1, "2026-04-17": 5, "2026-04-16": 1, "2026-04-15": 1, "2026-04-14": 1, "2026-04-13": 1, "2026-04-12": 2, "2026-04-11": 3, "2026-04-10": 2, "2026-04-09": 1, "2026-04-08": 2, "2026-04-07": 2, "2026-04-06": 1, "2026-04-05": 3, "2026-04-04": 13, "2026-04-03": 4, "2026-04-02": 2, "2026-04-01": 3, "2026-03-31": 3, "2026-03-30": 2, "2026-03-29": 9, "2026-03-28": 2, "2026-03-27": 1, "2026-03-26": 5, "2026-03-25": 1, "2026-03-24": 1, "2026-03-23": 2, "2026-03-22": 4, "2026-03-21": 3, "2026-03-20": 1, "2026-03-19": 10, "2026-03-18": 5, "2026-03-17": 1, "2026-03-16": 8, "2026-03-15": 2, "2026-03-14": 3, "2026-03-13": 4, "2026-03-12": 8, "2026-03-11": 1, "2026-03-10": 4, "2026-03-09": 4, "2026-03-08": 12, "2026-03-07": 5, "2026-03-06": 12, "2026-03-05": 1, "2026-03-04": 6, "2026-03-03": 8, "2026-03-02": 9, "2026-03-01": 23, "2026-02-28": 17, "2026-02-27": 14, "2026-02-26": 11, "2026-02-25": 8, "2026-02-24": 4, "2026-02-23": 9, "2026-02-22": 2, "2026-02-21": 15, "2026-02-20": 1, "2026-02-19": 9, "2026-02-18": 5, "2026-02-17": 1, "2026-02-16": 3, "2026-02-15": 14, "2026-02-14": 9, "2026-02-13": 1, "2026-02-12": 1, "2026-02-11": 8, "2026-02-10": 2, "2026-02-09": 4, "2026-02-08": 1, "2026-02-07": 3, "2026-02-06": 16, "2026-02-05": 8, "2026-02-04": 7, "2026-02-03": 2, "2025-11-20": 13, "2025-10-26": 1, "2025-10-21": 2, "2025-10-16": 4, "2025-10-12": 3};

  /**
   * Codeforces Submission Activity Heatmap Generator
   * Generates 52 columns (weeks) x 7 rows (days) representing 364 days of coding activity
   */
  function buildSubmissionHeatmap(dateMap) {
    const heatmapContainer = document.getElementById('cf-heatmap');
    if (!heatmapContainer) return;

    heatmapContainer.innerHTML = '';

    const today = new Date();
    const totalWeeks = 52;
    const daysPerWeek = 7;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let w = 0; w < totalWeeks; w++) {
      const col = document.createElement('div');
      col.className = 'heat-col';

      for (let d = 0; d < daysPerWeek; d++) {
        const cell = document.createElement('div');
        
        // Compute date for this cell (going back from today)
        const daysAgo = (totalWeeks - 1 - w) * 7 + (6 - d);
        const cellDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);

        const y = cellDate.getFullYear();
        const m = String(cellDate.getMonth() + 1).padStart(2, '0');
        const dayNum = String(cellDate.getDate()).padStart(2, '0');
        const isoDateKey = `${y}-${m}-${dayNum}`;

        const readableDate = `${dayNames[cellDate.getDay()]}, ${monthNames[cellDate.getMonth()]} ${cellDate.getDate()}, ${cellDate.getFullYear()}`;

        // Look up actual count from Rohit_Adhikari's submission history
        const count = dateMap[isoDateKey] || 0;
        let lvl = 0;

        if (count >= 9) {
          lvl = 4; // High contest/practice intensity (9+ submissions)
        } else if (count >= 6) {
          lvl = 3; // 6-8 submissions
        } else if (count >= 3) {
          lvl = 2; // 3-5 submissions
        } else if (count >= 1) {
          lvl = 1; // 1-2 submissions
        } else {
          lvl = 0; // rest day
        }

        cell.className = `heat-cell lvl-${lvl}`;
        cell.setAttribute('data-date', isoDateKey);
        cell.setAttribute('data-count', count);
        cell.setAttribute(
          'title',
          count > 0
            ? `${count} submission${count > 1 ? 's' : ''} on ${readableDate}`
            : `No submissions on ${readableDate}`
        );

        col.appendChild(cell);
      }

      heatmapContainer.appendChild(col);
    }
  }

  // Render initial heatmap immediately using preloaded verified dates
  buildSubmissionHeatmap(CF_PRELOADED_DATES);

  /**
   * Group Codeforces language strings into clean display buckets and render bar/list
   */
  function categorizeLanguage(lang) {
    const normalized = String(lang || '').toLowerCase();
    if (normalized.includes('c++') || normalized.includes('g++') || normalized.includes('clang++')) {
      return { key: 'cpp', label: 'C++' };
    }
    if ((normalized.includes('gnu c') || normalized.startsWith('clang') || normalized === 'c') && !normalized.includes('c#')) {
      return { key: 'c', label: 'GNU C11' };
    }
    if (normalized.includes('java') && !normalized.includes('javascript')) {
      return { key: 'java', label: 'Java 21' };
    }
    if (normalized.includes('python') || normalized.includes('pypy')) {
      return { key: 'python', label: 'PyPy 3 / Python' };
    }
    return { key: 'other', label: 'Other Languages' };
  }

  function renderCodeforcesLanguages(langMap, totalSubmissions) {
    const barContainer = document.getElementById('cf-lang-bar-container');
    const listContainer = document.getElementById('cf-lang-list');
    if (!barContainer || !listContainer || totalSubmissions <= 0) return;

    const grouped = {};
    Object.entries(langMap).forEach(([rawLang, count]) => {
      const cat = categorizeLanguage(rawLang);
      if (!grouped[cat.key]) {
        grouped[cat.key] = { key: cat.key, label: cat.label, count: 0 };
      }
      grouped[cat.key].count += count;
    });

    const entries = Object.values(grouped)
      .filter(item => item.count > 0)
      .sort((a, b) => b.count - a.count);

    if (entries.length === 0) return;

    barContainer.innerHTML = '';
    listContainer.innerHTML = '';

    entries.forEach(item => {
      const pct = ((item.count / totalSubmissions) * 100).toFixed(1);
      const summary = `${pct}% (${item.count} submission${item.count === 1 ? '' : 's'})`;

      const barFill = document.createElement('div');
      barFill.className = `lang-bar-fill ${item.key}`;
      barFill.style.width = `${pct}%`;
      barFill.title = `${item.label}: ${summary}`;
      barContainer.appendChild(barFill);

      const row = document.createElement('div');
      row.className = 'lang-item';

      const info = document.createElement('div');
      info.className = 'lang-info';

      const dot = document.createElement('span');
      dot.className = `lang-dot ${item.key}`;

      const nameEl = document.createElement('strong');
      nameEl.textContent = item.label;

      info.appendChild(dot);
      info.appendChild(nameEl);

      const pctEl = document.createElement('span');
      pctEl.className = 'lang-percent';
      pctEl.textContent = summary;

      row.appendChild(info);
      row.appendChild(pctEl);
      listContainer.appendChild(row);
    });
  }

  /**
   * Map a numeric Codeforces rating to its official rank color class
   */
  function getCodeforcesRankClass(rating) {
    const r = Number(rating);
    if (!Number.isFinite(r)) return 'rank-newbie';
    if (r >= 3000) return 'rank-legendary-grandmaster';
    if (r >= 2600) return 'rank-international-grandmaster';
    if (r >= 2400) return 'rank-grandmaster';
    if (r >= 2300) return 'rank-international-master';
    if (r >= 2100) return 'rank-master';
    if (r >= 1900) return 'rank-candidate-master';
    if (r >= 1600) return 'rank-expert';
    if (r >= 1400) return 'rank-specialist';
    if (r >= 1200) return 'rank-pupil';
    return 'rank-newbie';
  }

  const CF_HANDLE = 'Rohit_Adhikari';
  // Private group/mashup solves omitted from Codeforces' public user.status API (503 profile - 499 public)
  const CF_PRIVATE_SOLVED_OFFSET = 4;

  let solvedProblemsList = [];
  let cfStatusSyncState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'

  function getCodeforcesProblemCode(problem) {
    if (!problem) return '';
    const cid = Number(problem.contestId);
    const idx = problem.index || '';
    if (Number.isFinite(cid)) {
      return cid >= 100000 ? `Gym ${cid}${idx}` : `${cid}${idx}`;
    }
    return `${problem.problemsetName || 'CF'} ${idx}`.trim();
  }

  function getCodeforcesProblemUrl(problem) {
    if (!problem) return 'https://codeforces.com/problemset';
    if (problem.problemsetName === 'acmsguru' && problem.index) {
      return `https://codeforces.com/problemsets/acmsguru/problem/99999/${encodeURIComponent(problem.index)}`;
    }
    const cid = Number(problem.contestId);
    if (Number.isFinite(cid) && problem.index) {
      const section = cid >= 100000 ? 'gym' : 'contest';
      return `https://codeforces.com/${section}/${cid}/problem/${encodeURIComponent(problem.index)}`;
    }
    return 'https://codeforces.com/problemset';
  }

  function formatSolvedDate(unixSeconds) {
    if (!unixSeconds) return '';
    const d = new Date(unixSeconds * 1000);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  function matchesRatingBucket(rating, bucket) {
    if (bucket === 'all') return true;
    if (bucket === 'unrated') return rating === null;
    if (rating === null) return false;
    if (bucket === 'under1000') return rating < 1000;
    if (bucket === '1000-1199') return rating >= 1000 && rating <= 1199;
    if (bucket === '1200-1399') return rating >= 1200 && rating <= 1399;
    if (bucket === '1400-1599') return rating >= 1400 && rating <= 1599;
    if (bucket === '1600+') return rating >= 1600;
    return true;
  }

  function renderSolvedProblemsList() {
    const listEl = document.getElementById('cf-problems-list');
    const countEl = document.getElementById('cf-problem-match-count');
    const subtitleEl = document.getElementById('cf-problems-subtitle');
    if (!listEl) return;

    listEl.innerHTML = '';

    if (cfStatusSyncState === 'loading' && solvedProblemsList.length === 0) {
      if (countEl) countEl.textContent = 'Fetching solved problems...';
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'Loading your solved problems from Codeforces...';
      listEl.appendChild(empty);
      return;
    }

    if (cfStatusSyncState === 'error' && solvedProblemsList.length === 0) {
      if (countEl) countEl.textContent = 'Unable to load problems';
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      const msg = document.createElement('p');
      msg.textContent = 'Could not reach the Codeforces API right now.';
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'cf-retry-btn';
      retryBtn.textContent = 'Try Again';
      retryBtn.addEventListener('click', () => {
        syncCodeforcesLive();
      });
      empty.appendChild(msg);
      empty.appendChild(retryBtn);
      listEl.appendChild(empty);
      return;
    }

    const searchInput = document.getElementById('cf-problem-search');
    const ratingSelect = document.getElementById('cf-problem-rating-filter');
    const sortSelect = document.getElementById('cf-problem-sort');

    const query = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
    const ratingBucket = ratingSelect ? ratingSelect.value : 'all';
    const sortOrder = sortSelect ? sortSelect.value : 'recent';

    if (subtitleEl && solvedProblemsList.length > 0) {
      const publicTotal = solvedProblemsList.length;
      const grandTotal = publicTotal + CF_PRIVATE_SOLVED_OFFSET;
      subtitleEl.textContent = CF_PRIVATE_SOLVED_OFFSET > 0
        ? `${publicTotal} public solved problems (+${CF_PRIVATE_SOLVED_OFFSET} private group = ${grandTotal} total) · Click any problem to view it on Codeforces`
        : `${publicTotal} solved problems · Click any problem to view it on Codeforces`;
    }

    const filtered = solvedProblemsList.filter(p => {
      if (!matchesRatingBucket(p.rating, ratingBucket)) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query) ||
        p.tags.some(t => t.toLowerCase().includes(query))
      );
    });

    filtered.sort((a, b) => {
      if (sortOrder === 'rating-desc') {
        return (b.rating ?? -1) - (a.rating ?? -1) || b.solvedAt - a.solvedAt;
      }
      if (sortOrder === 'rating-asc') {
        return (a.rating ?? 99999) - (b.rating ?? 99999) || b.solvedAt - a.solvedAt;
      }
      if (sortOrder === 'contest-desc') {
        return b.contestId - a.contestId || a.index.localeCompare(b.index);
      }
      return b.solvedAt - a.solvedAt;
    });

    if (countEl) {
      countEl.textContent = filtered.length === solvedProblemsList.length
        ? `${filtered.length} problem${filtered.length === 1 ? '' : 's'}`
        : `Showing ${filtered.length} of ${solvedProblemsList.length} problems`;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cf-problems-empty';
      empty.textContent = 'No solved problems match your filter.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach(p => {
      const row = document.createElement('a');
      row.className = 'cf-problem-row';
      row.href = p.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';

      const main = document.createElement('div');
      main.className = 'cf-problem-main';

      const titleLine = document.createElement('div');
      titleLine.className = 'cf-problem-title-line';

      const codeBadge = document.createElement('span');
      codeBadge.className = 'cf-problem-code';
      codeBadge.textContent = p.code;

      const nameEl = document.createElement('span');
      nameEl.className = 'cf-problem-name';
      nameEl.textContent = p.name;

      titleLine.appendChild(codeBadge);
      titleLine.appendChild(nameEl);
      main.appendChild(titleLine);

      if (p.tags.length > 0) {
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'cf-problem-tags';
        p.tags.slice(0, 4).forEach(tag => {
          const tagEl = document.createElement('span');
          tagEl.className = 'cf-problem-tag';
          tagEl.textContent = tag;
          tagsWrap.appendChild(tagEl);
        });
        main.appendChild(tagsWrap);
      }

      const right = document.createElement('div');
      right.className = 'cf-problem-right';

      const ratingBadge = document.createElement('span');
      ratingBadge.className = p.rating !== null
        ? `cf-problem-rating ${getCodeforcesRankClass(p.rating)}`
        : 'cf-problem-rating';
      ratingBadge.textContent = p.rating !== null ? String(p.rating) : 'Unrated';

      const metaEl = document.createElement('span');
      metaEl.className = 'cf-problem-meta';
      const dateStr = formatSolvedDate(p.solvedAt);
      metaEl.textContent = dateStr ? `${p.language} · ${dateStr}` : p.language;

      right.appendChild(ratingBadge);
      right.appendChild(metaEl);

      row.appendChild(main);
      row.appendChild(right);
      listEl.appendChild(row);
    });
  }

  /**
   * Live Codeforces API Sync
   * Fetches real-time stats and submissions for handle Rohit_Adhikari
   */
  async function syncCodeforcesLive() {
    const handle = CF_HANDLE;
    cfStatusSyncState = 'loading';

    try {
      const [infoRes, ratingRes, statusRes] = await Promise.allSettled([
        fetch(`https://codeforces.com/api/user.info?handles=${handle}`),
        fetch(`https://codeforces.com/api/user.rating?handle=${handle}`),
        fetch(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=10000`)
      ]);

      // 1. User Info
      if (infoRes.status === 'fulfilled' && infoRes.value.ok) {
        const infoData = await infoRes.value.json();
        if (infoData.status === 'OK' && infoData.result && infoData.result.length > 0) {
          const u = infoData.result[0];

          // Avatar
          const avatarImg = document.getElementById('cf-avatar-img');
          if (avatarImg && u.avatar) {
            const fallback = avatarImg.nextElementSibling;
            avatarImg.onload = () => {
              avatarImg.style.display = 'block';
              if (fallback) fallback.style.display = 'none';
            };
            avatarImg.src = u.avatar.startsWith('//') ? `https:${u.avatar}` : u.avatar;
          }

          // Rating & official CF color tier per rating box
          const maxRatingEl = document.getElementById('cf-max-rating');
          const maxRatingBox = document.getElementById('cf-max-rating-box');
          if (maxRatingEl && u.maxRating !== undefined) {
            maxRatingEl.textContent = u.maxRating;
            if (maxRatingBox) {
              maxRatingBox.className = `cf-rating-box ${getCodeforcesRankClass(u.maxRating)}`;
            }
          }

          const currRatingEl = document.getElementById('cf-current-rating');
          const currRatingBox = document.getElementById('cf-current-rating-box');
          if (currRatingEl && u.rating !== undefined) {
            currRatingEl.textContent = u.rating;
            if (currRatingBox) {
              currRatingBox.className = `cf-rating-box ${getCodeforcesRankClass(u.rating)}`;
            }
          }

          // Rank
          const rankTitleEl = document.getElementById('cf-rank-title');
          const rankBadgeEl = document.getElementById('cf-rank-badge');
          if (rankTitleEl && u.rank) {
            const formattedRank = u.rank.replace(/\b\w/g, c => c.toUpperCase());
            rankTitleEl.textContent = formattedRank;
            if (rankBadgeEl) {
              rankBadgeEl.className = `cf-rank-badge rank-${u.rank.toLowerCase().replace(/\s+/g, '-')}`;
            }
          }

          // Org
          const orgEl = document.getElementById('cf-org-badge');
          if (orgEl && u.organization) {
            const orgText = u.organization.toUpperCase().includes('GSTU')
              ? u.organization
              : `${u.organization} / GSTU`;
            orgEl.innerHTML = '<i class="fa-solid fa-building-columns"></i> ';
            orgEl.appendChild(document.createTextNode(orgText));
          }
        }
      }

      // 2. User Rating History (Contests Participated)
      if (ratingRes.status === 'fulfilled' && ratingRes.value.ok) {
        const ratingData = await ratingRes.value.json();
        if (ratingData.status === 'OK' && Array.isArray(ratingData.result)) {
          const contestsEl = document.getElementById('cf-stat-contests');
          if (contestsEl) {
            contestsEl.textContent = ratingData.result.length;
          }
        }
      }

      // 3. User Submissions (Status)
      let statusOk = false;
      if (statusRes.status === 'fulfilled' && statusRes.value.ok) {
        const statusData = await statusRes.value.json();
        if (statusData.status === 'OK' && statusData.result) {
          statusOk = true;
          const submissions = statusData.result;
          const liveDateMap = {};
          const solvedMap = new Map();
          const langMap = {};

          submissions.forEach(sub => {
            const ts = sub.creationTimeSeconds;
            const d = new Date(ts * 1000);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const dayNum = String(d.getDate()).padStart(2, '0');
            const dKey = `${y}-${m}-${dayNum}`;

            liveDateMap[dKey] = (liveDateMap[dKey] || 0) + 1;

            const lang = sub.programmingLanguage || 'Other';
            langMap[lang] = (langMap[lang] || 0) + 1;

            if (sub.verdict === 'OK' && sub.problem) {
              const probKey = sub.problem.contestId
                ? `${sub.problem.contestId}_${sub.problem.index}`
                : `${sub.problem.problemsetName || 'gym'}_${sub.problem.name}_${sub.problem.index}`;

              const existing = solvedMap.get(probKey);
              if (!existing || ts > existing.solvedAt) {
                solvedMap.set(probKey, {
                  key: probKey,
                  code: getCodeforcesProblemCode(sub.problem),
                  name: sub.problem.name || 'Untitled Problem',
                  contestId: Number(sub.problem.contestId) || 0,
                  index: sub.problem.index || '',
                  rating: typeof sub.problem.rating === 'number' ? sub.problem.rating : null,
                  tags: Array.isArray(sub.problem.tags) ? sub.problem.tags : [],
                  language: categorizeLanguage(lang).label,
                  solvedAt: ts,
                  url: getCodeforcesProblemUrl(sub.problem)
                });
              }
            }
          });

          solvedProblemsList = Array.from(solvedMap.values()).sort((a, b) => b.solvedAt - a.solvedAt);
          cfStatusSyncState = 'loaded';

          // Update Exact Solved Count (public API solves + private group offset)
          const solvedEl = document.getElementById('cf-stat-solved');
          if (solvedEl && solvedMap.size > 0) {
            solvedEl.textContent = solvedMap.size + CF_PRIVATE_SOLVED_OFFSET;
          }

          // Update Total Submissions
          const subsEl = document.getElementById('cf-stat-submissions');
          if (subsEl) {
            subsEl.textContent = submissions.length;
          }

          // Update Active Days
          const activeDaysCount = Object.keys(liveDateMap).length;
          const streakEl = document.getElementById('cf-stat-streak');
          if (streakEl) {
            streakEl.textContent = `${activeDaysCount} Days`;
          }

          const footerSubsEl = document.getElementById('cf-footer-submissions');
          if (footerSubsEl) {
            footerSubsEl.innerHTML = `<strong>${submissions.length} total submissions</strong> across all problem sets`;
          }

          const footerDaysEl = document.getElementById('cf-footer-active-days');
          if (footerDaysEl) {
            footerDaysEl.innerHTML = `Active on <strong>${activeDaysCount} days</strong> overall`;
          }

          // Re-render Language Breakdown & Heatmap with freshly fetched live data
          renderCodeforcesLanguages(langMap, submissions.length);
          buildSubmissionHeatmap(liveDateMap);
        }
      }

      if (!statusOk) {
        cfStatusSyncState = solvedProblemsList.length > 0 ? 'loaded' : 'error';
      }
    } catch (e) {
      cfStatusSyncState = solvedProblemsList.length > 0 ? 'loaded' : 'error';
      console.log('CF live sync notice:', e);
    }

    const modalEl = document.getElementById('cf-problems-modal');
    if (modalEl && modalEl.getAttribute('hidden') === null) {
      renderSolvedProblemsList();
    }
  }

  /**
   * Live LeetCode API Sync
   * Fetches real-time stats for handle RohitAdhikary via public CORS proxy
   */
  async function syncLeetCodeLive() {
    const handle = 'RohitAdhikary';

    try {
      const resp = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${handle}`);
      if (!resp.ok) return;

      const data = await resp.json();
      if (!data || typeof data.totalSolved !== 'number') return;

      // Update total solved count
      const totalSolvedEl = document.getElementById('lc-stat-total');
      if (totalSolvedEl) {
        totalSolvedEl.textContent = data.totalSolved;
      }

      // Update easy solved
      const easyEl = document.getElementById('lc-stat-easy');
      if (easyEl && typeof data.easySolved === 'number') {
        easyEl.textContent = `${data.easySolved} / ${data.totalEasy || 976}`;
      }

      // Update medium solved
      const medEl = document.getElementById('lc-stat-medium');
      if (medEl && typeof data.mediumSolved === 'number') {
        medEl.textContent = `${data.mediumSolved} / ${data.totalMedium || 2148}`;
      }

      // Update hard solved
      const hardEl = document.getElementById('lc-stat-hard');
      if (hardEl && typeof data.hardSolved === 'number') {
        hardEl.textContent = `${data.hardSolved} / ${data.totalHard || 991}`;
      }

      // Update progress bars (0% when count is 0)
      const easyBar = document.getElementById('lc-bar-easy');
      if (easyBar && typeof data.easySolved === 'number') {
        easyBar.style.width = (data.easySolved > 0 ? Math.min(100, Math.max(10, data.easySolved * 15)) : 0) + '%';
      }
      const medBar = document.getElementById('lc-bar-medium');
      if (medBar && typeof data.mediumSolved === 'number') {
        medBar.style.width = (data.mediumSolved > 0 ? Math.min(100, Math.max(10, data.mediumSolved * 10)) : 0) + '%';
      }
      const hardBar = document.getElementById('lc-bar-hard');
      if (hardBar && typeof data.hardSolved === 'number') {
        hardBar.style.width = (data.hardSolved > 0 ? Math.min(100, Math.max(10, data.hardSolved * 20)) : 0) + '%';
      }
    } catch (e) {
      console.log('LeetCode live sync notice:', e);
    }
  }

  const solvedTriggerBtn = document.getElementById('cf-solved-trigger');
  const problemsModal = document.getElementById('cf-problems-modal');
  const problemsCloseBtn = document.getElementById('cf-problems-close');
  const problemSearchInput = document.getElementById('cf-problem-search');
  const problemRatingFilter = document.getElementById('cf-problem-rating-filter');
  const problemSortSelect = document.getElementById('cf-problem-sort');

  function openSolvedProblemsModal() {
    if (!problemsModal) return;
    problemsModal.removeAttribute('hidden');
    if (document.body && document.body.style) {
      document.body.style.overflow = 'hidden';
    }
    if (cfStatusSyncState === 'idle' || cfStatusSyncState === 'error') {
      syncCodeforcesLive();
    }
    renderSolvedProblemsList();
    if (problemSearchInput && typeof problemSearchInput.focus === 'function') {
      problemSearchInput.focus();
    }
  }

  function closeSolvedProblemsModal() {
    if (!problemsModal || problemsModal.getAttribute('hidden') !== null) return;
    problemsModal.setAttribute('hidden', '');
    if (document.body && document.body.style) {
      document.body.style.overflow = '';
    }
    if (solvedTriggerBtn && typeof solvedTriggerBtn.focus === 'function') {
      solvedTriggerBtn.focus();
    }
  }

  if (solvedTriggerBtn && problemsModal) {
    solvedTriggerBtn.addEventListener('click', openSolvedProblemsModal);
    problemsModal.addEventListener('click', (e) => {
      if (e.target === problemsModal) {
        closeSolvedProblemsModal();
      }
    });
  }
  if (problemsCloseBtn) {
    problemsCloseBtn.addEventListener('click', closeSolvedProblemsModal);
  }
  if (problemSearchInput) {
    problemSearchInput.addEventListener('input', renderSolvedProblemsList);
  }
  if (problemRatingFilter) {
    problemRatingFilter.addEventListener('change', renderSolvedProblemsList);
  }
  if (problemSortSelect) {
    problemSortSelect.addEventListener('change', renderSolvedProblemsList);
  }

  // Trigger live sync in background
  syncCodeforcesLive();
  syncLeetCodeLive();

  // Mobile menu toggle
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      navToggle.innerHTML = isOpen 
        ? '<i class="fa-solid fa-xmark"></i>' 
        : '<i class="fa-solid fa-bars"></i>';
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (problemsModal && problemsModal.getAttribute('hidden') === null) {
        closeSolvedProblemsModal();
      } else {
        closeMobileMenu();
      }
    }
  });
});
