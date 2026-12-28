// Beyond Luck Poker V13.9.5 · le moteur du coach, exécuté en arrière-plan. Fichier généré depuis index.html.
self.window=self;let L139='fr';self.PKi18n={lang:()=>L139,as:(l,f)=>{const o=L139;L139=l;try{return f()}finally{L139=o}}};

const Poker = (function () {
  'use strict';

  const RANK_CHARS = '23456789TJQKA';
  const SUIT_CHARS = 'shdc';
  const SUIT_SYMBOLS = ['♠', '♥', '♦', '♣'];
  const CAT_NAMES = ['Hauteur', 'Paire', 'Double paire', 'Brelan', 'Quinte', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
  const RANK_LABEL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'];
  const RANK_SING = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'Valet', 'Dame', 'Roi', 'As'];
  const RANK_PLUR = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'Valets', 'Dames', 'Rois', 'As'];
  const POS_NAMES = ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO'];
  const POS_BY_N = { 2:['SB','BB'], 3: ['BTN', 'SB', 'BB'], 4: ['BTN', 'SB', 'BB', 'CO'], 5: ['BTN', 'SB', 'BB', 'HJ', 'CO'], 6: POS_NAMES, 7: ['BTN', 'SB', 'BB', 'UTG', 'MP', 'HJ', 'CO'], 8: ['BTN', 'SB', 'BB', 'UTG', 'UTG1', 'MP', 'HJ', 'CO'] };
  const OPEN_BEHIND = { 2: 4.5, 3: 5.5, 4: 6.5, 5: 7.5, 6: 8, 7: 8.5 };
  const CALL_BEHIND = { 2: 7.5, 3: 8, 4: 8.5, 5: 8.5, 6: 8.75, 7: 9 };
  function posList(n) { return POS_BY_N[n] || POS_NAMES; }
  function behindOf(pos, n) {
    if(pos==='SB')return 1;
    if(pos==='BB')return 0;
    const k = posList(n || 6).indexOf(pos);
    if (k < 0) return 5;
    return k === 0 ? 2 : (n || 6) + 2 - k;
  }
  function openThr(pos, n) {
    if(n===2)return pos==='SB'?3:6;
    if (pos === 'SB' || pos === 'BB') return OPEN[pos];
    return OPEN_BEHIND[behindOf(pos, n)] != null ? OPEN_BEHIND[behindOf(pos, n)] : 7.5;
  }
  const STREET_FR = ['Préflop', 'Flop', 'Turn', 'River'];
  const NAMES = ['Léa', 'Marc', 'Inès', 'Hugo', 'Sacha', 'Noa', 'Théo', 'Jade', 'Yanis', 'Camille', 'Rémi', 'Zoé', 'Louis', 'Maëlle', 'Enzo', 'Clara', 'Nils', 'Alix'];

  const PROFILES = {
    passif: { key: 'passif', label: 'Prudent', color: '#4A90D9', shift: 1, limp: 0.08, aggr: 0.35, bluff: 0.08, valueThr: 0.64, raiseThr: 0.85, callMargin: 0.0, size: [0.3, 0.5], open: [2, 2.5] },
    agressif: { key: 'agressif', label: 'Agressif', color: '#D9534F', shift: -1, limp: 0, aggr: 0.75, bluff: 0.25, valueThr: 0.5, raiseThr: 0.72, callMargin: -0.02, size: [0.66, 1.0], open: [3, 4] },
    regulier: { key: 'regulier', label: 'Régulier', color: '#4FB3A5', shift: -0.6, limp: 0.02, aggr: 0.6, bluff: 0.14, valueThr: 0.6, raiseThr: 0.8, callMargin: 0.02, size: [0.5, 0.75], open: [2.5, 3] },
    loose: { key: 'loose', label: 'Loose', color: '#E2774B', shift: -1.5, limp: 0.1, aggr: 0.5, bluff: 0.17, valueThr: 0.55, raiseThr: 0.85, callMargin: -0.1, size: [0.4, 1.0], open: [2, 4] },
    serre: { key: 'serre', label: 'Très serré', color: '#9B7ED9', shift: 1.5, limp: 0, aggr: 0.45, bluff: 0.05, valueThr: 0.74, raiseThr: 0.88, callMargin: 0.07, size: [0.5, 0.7], open: [2.5, 3] },
    humain: { key: 'humain', label: 'Joueur', color: '#8E8E93', shift: 0.5, limp: 0.02, aggr: 0.6, bluff: 0.14, valueThr: 0.6, raiseThr: 0.8, callMargin: 0.02, size: [0.5, 0.75], open: [2.5, 3] },
    gros: { key: 'gros', label: 'Gros tapis', color: '#C2185B', shift: -1, limp: 0, aggr: 0.7, bluff: 0.2, valueThr: 0.55, raiseThr: 0.75, callMargin: -0.02, size: [0.6, 1.1], open: [3, 4] }
  };
  const BOT_KEYS = Object.keys(PROFILES).filter((k) => k !== 'gros' && k !== 'humain');
  const SHARP = {};
  function sharpen(pr) {
    if (!pr || SHARP[pr.key]) return pr && SHARP[pr.key] || pr;
    const R = PROFILES.regulier, w = 0.6, mix = (a, b) => a + (b - a) * w;
    const o = Object.assign({}, pr);
    ['shift', 'limp', 'aggr', 'bluff', 'valueThr', 'raiseThr', 'callMargin'].forEach((k) => { o[k] = mix(pr[k], R[k]); });
    o.size = [mix(pr.size[0], R.size[0]), mix(pr.size[1], R.size[1])];
    o.open = [mix(pr.open[0], R.open[0]), mix(pr.open[1], R.open[1])];
    o.limp = 0;
    SHARP[pr.key] = o;
    return o;
  }
  const PROFILE_KEYS = BOT_KEYS.concat(['gros']);

  const OPEN = { UTG: 7.5, HJ: 6.5, CO: 5.5, BTN: 4.5, SB: 5.5, BB: 9 };

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function newDeck(rng) {
    const d = [];
    for (let i = 0; i < 52; i++) d.push(i);
    return shuffle(d, rng);
  }

  function parse(s) {
    return RANK_CHARS.indexOf(s[0]) * 4 + SUIT_CHARS.indexOf(s[1]);
  }
  function parseHand(str) {
    return str.trim().split(/\s+/).map(parse);
  }
  function rankOf(c) { return c >> 2; }
  function suitOf(c) { return c & 3; }
  function cardStr(c) { return (c >> 2 === 8 ? '10' : RANK_CHARS[c >> 2]) + SUIT_SYMBOLS[c & 3]; }
  function cardsStr(cs) { return cs.map(cardStr).join(' '); }

  function fmt(n) {
    const v = Math.round(n * 10) / 10;
    return String(v === 0 ? 0 : v).replace('.', ',');
  }
  function pct(x) { return fmt(x * 100) + ' %'; }
  function roundHalf(x) { return Math.round(x * 2) / 2; }

  function straightHigh(mask) {
    for (let h = 12; h >= 4; h--) {
      const m = 31 << (h - 4);
      if ((mask & m) === m) return h;
    }
    if ((mask & 0x100F) === 0x100F) return 3;
    return -1;
  }

  function topRanksMask(mask, n) {
    const out = [];
    for (let r = 12; r >= 0 && out.length < n; r--) if (mask & (1 << r)) out.push(r);
    return out;
  }

  function topRanksExcl(cnt, excl, n) {
    const out = [];
    for (let r = 12; r >= 0 && out.length < n; r--) if (cnt[r] > 0 && excl.indexOf(r) < 0) out.push(r);
    return out;
  }

  function enc(cat, arr) {
    let s = cat << 20;
    for (let i = 0; i < 5; i++) s |= (arr[i] || 0) << (16 - 4 * i);
    return s;
  }

  function evaluate(cards) {
    const cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const sm = [0, 0, 0, 0];
    const sc = [0, 0, 0, 0];
    let mask = 0;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i], r = c >> 2, s = c & 3;
      cnt[r]++; sc[s]++; sm[s] |= 1 << r; mask |= 1 << r;
    }
    let fs = -1;
    for (let s = 0; s < 4; s++) if (sc[s] >= 5) fs = s;
    if (fs >= 0) {
      const h = straightHigh(sm[fs]);
      if (h >= 0) return enc(8, [h]);
    }
    let quad = -1;
    const trips = [], pairs = [];
    for (let r = 12; r >= 0; r--) {
      const n = cnt[r];
      if (n === 4) quad = r;
      else if (n === 3) trips.push(r);
      else if (n === 2) pairs.push(r);
    }
    if (quad >= 0) {
      const k = topRanksExcl(cnt, [quad], 1);
      return enc(7, [quad, k.length ? k[0] : 0]);
    }
    if (trips.length && (trips.length > 1 || pairs.length)) {
      const t = trips[0];
      let p = pairs.length ? pairs[0] : -1;
      if (trips.length > 1 && trips[1] > p) p = trips[1];
      return enc(6, [t, p]);
    }
    if (fs >= 0) return enc(5, topRanksMask(sm[fs], 5));
    const sh = straightHigh(mask);
    if (sh >= 0) return enc(4, [sh]);
    if (trips.length) return enc(3, [trips[0]].concat(topRanksExcl(cnt, [trips[0]], 2)));
    if (pairs.length >= 2) return enc(2, [pairs[0], pairs[1]].concat(topRanksExcl(cnt, [pairs[0], pairs[1]], 1)));
    if (pairs.length === 1) return enc(1, [pairs[0]].concat(topRanksExcl(cnt, [pairs[0]], 3)));
    return enc(0, topRanksExcl(cnt, [], 5));
  }

  function catOf(score) { return score >> 20; }
  function digitsOf(score) {
    return [(score >> 16) & 15, (score >> 12) & 15, (score >> 8) & 15, (score >> 4) & 15, score & 15];
  }
  function de(r) { return r === 12 ? "d'As" : 'de ' + RANK_PLUR[r]; }
  function describe(score) {
    const c = catOf(score), d = digitsOf(score);
    switch (c) {
      case 0: return 'Hauteur ' + RANK_SING[d[0]];
      case 1: return 'Paire ' + de(d[0]);
      case 2: return 'Double paire ' + RANK_PLUR[d[0]] + ' et ' + RANK_PLUR[d[1]];
      case 3: return 'Brelan ' + de(d[0]);
      case 4: return 'Quinte ' + (d[0] === 3 ? 'au 5' : 'hauteur ' + RANK_SING[d[0]]);
      case 5: return 'Couleur hauteur ' + RANK_SING[d[0]];
      case 6: return 'Full ' + RANK_PLUR[d[0]] + ' par ' + RANK_PLUR[d[1]];
      case 7: return 'Carré ' + de(d[0]);
      default: return d[0] === 12 ? 'Quinte flush royale' : 'Quinte flush ' + (d[0] === 3 ? 'au 5' : 'hauteur ' + RANK_SING[d[0]]);
    }
  }

  function handScores(hole) {
    const a = hole[0], b = hole[1];
    const r1 = a >> 2, r2 = b >> 2;
    const hi = Math.max(r1, r2), lo = Math.min(r1, r2);
    const suited = (a & 3) === (b & 3);
    const pts = (r) => r === 12 ? 10 : r === 11 ? 8 : r === 10 ? 7 : r === 9 ? 6 : (r + 2) / 2;
    let s;
    if (hi === lo) {
      s = Math.max(5, pts(hi) * 2);
    } else {
      s = pts(hi);
      if (suited) s += 2;
      const gap = hi - lo - 1;
      if (gap === 1) s -= 1; else if (gap === 2) s -= 2; else if (gap === 3) s -= 4; else if (gap >= 4) s -= 5;
      if (gap <= 1 && hi < 10) s += 1;
    }
    const str = (hi === 12 && lo === 11 && !suited) ? s + 1 : s;
    return { chen: s, str, play: s + (hi === lo ? 2.5 : 0), suited, hi, lo, pair: hi === lo };
  }

  function handClassName(hole) {
    const a = hole[0] >> 2, b = hole[1] >> 2;
    const hi = Math.max(a, b), lo = Math.min(a, b);
    const suf = hi === lo ? '' : ((hole[0] & 3) === (hole[1] & 3) ? 's' : 'o');
    return RANK_CHARS[hi] + RANK_CHARS[lo] + suf;
  }

  function strengthWord(sc) {
    if (sc >= 14) return 'une main premium';
    if (sc >= 10) return 'une main forte';
    if (sc >= 8) return 'une main correcte';
    if (sc >= 6) return 'une main marginale';
    return 'une main faible';
  }

  const ALL_COMBOS = (function () {
    const out = [];
    for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) out.push(handScores([a, b]));
    return out;
  })();

  function rangeShare(thr, key) {
    let n = 0;
    for (const h of ALL_COMBOS) if ((key === 'str' ? h.str : h.play) >= thr) n++;
    return n / ALL_COMBOS.length;
  }

  function callShare(R, C) {
    let n = 0;
    for (const h of ALL_COMBOS) if (h.str < R && h.play >= C) n++;
    return n / ALL_COMBOS.length;
  }

  function callThr(pos, toCall, n) {
    const t = pos === 'SB' ? 9 : pos === 'BB' ? 6 : (CALL_BEHIND[behindOf(pos, n || 6)] != null ? CALL_BEHIND[behindOf(pos, n || 6)] : 8.5);
    return t + Math.max(0, toCall - 3) * 0.35;
  }

  function pickHand(used, rng) {
    let a, b;
    do { a = Math.floor(rng() * 52); } while (used[a]);
    do { b = Math.floor(rng() * 52); } while (used[b] || b === a);
    return [a, b];
  }

  function simulateEquity(hole, board, samplers, iters, rng) {
    let win = 0;
    for (let it = 0; it < iters; it++) {
      const used = new Uint8Array(52);
      for (let i = 0; i < hole.length; i++) used[hole[i]] = 1;
      for (let i = 0; i < board.length; i++) used[board[i]] = 1;
      const opps = [];
      for (let k = 0; k < samplers.length; k++) {
        const s = samplers[k];
        let h = s ? s(used, rng) : null;
        if (!h) h = pickHand(used, rng);
        used[h[0]] = 1; used[h[1]] = 1;
        opps.push(h);
      }
      const full = board.slice();
      while (full.length < 5) {
        let c;
        do { c = Math.floor(rng() * 52); } while (used[c]);
        used[c] = 1; full.push(c);
      }
      const hs = evaluate(hole.concat(full));
      let ties = 1, lose = false;
      for (let k = 0; k < opps.length; k++) {
        const sc = evaluate(opps[k].concat(full));
        if (sc > hs) { lose = true; break; }
        if (sc === hs) ties++;
      }
      if (!lose) win += 1 / ties;
    }
    return win / iters;
  }

  function equityVsRandom(hole, board, nOpp, iters, rng) {
    const s = [];
    for (let i = 0; i < nOpp; i++) s.push(null);
    return simulateEquity(hole, board, s, iters, rng);
  }

  function computeOuts(hole, board) {
    const cur = hole.concat(board);
    const nowCat = catOf(evaluate(cur));
    const used = {};
    cur.forEach((c) => { used[c] = 1; });
    const list = [];
    const minCat = nowCat === 0 ? 1 : Math.max(3, nowCat + 1);
    for (let c = 0; c < 52; c++) {
      if (used[c]) continue;
      const cat = catOf(evaluate(cur.concat([c])));
      const bcat = catOf(evaluate(board.concat([c])));
      if (!(cat > nowCat && cat >= minCat && bcat < cat)) continue;
      if (cat === 1 && nowCat === 0) {
        const pr = digitsOf(evaluate(cur.concat([c])))[0];
        const tops = board.map((x) => x >> 2);
        if (pr <= Math.max.apply(null, tops)) continue;
      }
      list.push({ c, cat });
    }
    const kinds = {};
    list.forEach((o) => {
      const k = o.cat === 1 ? 'paire' : o.cat === 3 ? 'brelan' : o.cat === 4 ? 'quinte' : o.cat === 5 ? 'couleur' : o.cat >= 8 ? 'quinte flush' : 'full ou carré';
      kinds[k] = (kinds[k] || 0) + 1;
    });
    const label = Object.keys(kinds).map((k) => kinds[k] + ' pour ' + k).join(', ');
    return { count: list.length, list, kinds, label };
  }

  function quickDraw(hand, board) {
    if (board.length >= 5) return false;
    const all = hand.concat(board);
    const sc = [0, 0, 0, 0];
    all.forEach((c) => { sc[c & 3]++; });
    for (let s = 0; s < 4; s++) {
      if (sc[s] === 4 && ((hand[0] & 3) === s || (hand[1] & 3) === s)) return true;
    }
    let mask = 0, bm = 0;
    all.forEach((c) => { mask |= 1 << (c >> 2); });
    board.forEach((c) => { bm |= 1 << (c >> 2); });
    if (straightHigh(mask) >= 0) return false;
    let n = 0, nb = 0;
    for (let r = 0; r < 13; r++) {
      if (!(mask & (1 << r)) && straightHigh(mask | (1 << r)) >= 0) n++;
      if (!(bm & (1 << r)) && straightHigh(bm | (1 << r)) >= 0) nb++;
    }
    return n > 0 && n > nb;
  }

  function boardTopRanks(board) {
    return board.map((c) => c >> 2).sort((a, b) => b - a);
  }

  function makeSampler(o, board) {
    const pr = PROFILES[o.profile] || PROFILES.regulier;
    const checks = [];
    const lens = [3, 4, 5];
    if (board.length >= 3) {
      const cur = board.length === 3 ? 1 : board.length === 4 ? 2 : 3;
      (o.line || []).forEach((x) => {
        if (x[0] >= 1 && x[0] < cur && (x[1] === 'bet' || x[1] === 'raise' || x[1] === 'call')) {
          const prev = checks.find((c) => c.st === x[0]);
          const strict = x[1] !== 'call';
          if (prev) prev.strict = prev.strict || strict;
          else checks.push({ st: x[0], strict, b: board.slice(0, lens[x[0] - 1]) });
        }
      });
      if (o.s === 'bet' || o.s === 'raise' || o.s === 'call') checks.push({ st: cur, strict: o.s !== 'call', b: board });
    }
    checks.forEach((c) => { c.boardCat = catOf(evaluate(c.b)); c.tops = boardTopRanks(c.b); });
    function passes(h, c, rng) {
      const sc = evaluate(h.concat(c.b));
      const cat = catOf(sc);
      let made = cat > c.boardCat;
      if (made && cat === 1) {
        const pr1 = digitsOf(sc)[0];
        const need = c.strict ? (o.profile === 'serre' ? c.tops[0] : c.tops[Math.min(1, c.tops.length - 1)]) : 0;
        if (pr1 < need) made = false;
      }
      if (made) return true;
      if (c.b.length < 5 && quickDraw(h, c.b)) return true;
      return rng() < pr.bluff * (c.strict ? 0.8 : 0.4);
    }
    function accept(h, rng) {
      const hs = handScores(h);
      if (o.pre === 'opener' && hs.play < 6 + pr.shift) return false;
      if (o.pre === 'aggr' && hs.str < 9 + pr.shift * 0.5) return false;
      if (o.pre === 'caller' && hs.play < 5.5 + pr.shift * 0.5) return false;
      if (o.pre === 'limper' && hs.play < 3) return false;
      for (let i = 0; i < checks.length; i++) if (!passes(h, checks[i], rng)) return false;
      return true;
    }
    const tries = checks.length > 1 ? 160 : 60;
    return function (used, rng) {
      let h = null;
      for (let t = 0; t < tries; t++) {
        h = pickHand(used, rng);
        if (accept(h, rng)) return h;
      }
      return h;
    };
  }

  function createHand(opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random;
    const N = opts.stacks ? opts.stacks.length : (opts.n || 6);
    const dealer = opts.dealer != null ? opts.dealer : Math.floor(rng() * N);
    const stacks = opts.stacks || (function () {
      return new Array(N).fill(0).map(() => {
        const r = rng();
        const v = r < 0.22 ? 30 + rng() * 30 : r < 0.7 ? 60 + rng() * 60 : 120 + rng() * 80;
        return roundHalf(v);
      });
    })();
    const names = opts.names ? opts.names.slice() : shuffle(NAMES.slice(), rng);
    const keys = shuffle(BOT_KEYS.slice(), rng).map((k) => (rng() < 0.3 ? BOT_KEYS[Math.floor(rng() * 5)] : k));
    while (keys.length < N - 1) keys.push(BOT_KEYS[Math.floor(rng() * BOT_KEYS.length)]);
    let whaleSeat = -1;
    if (!opts.stacks && opts.whale !== false) {
      whaleSeat = 1 + Math.floor(rng() * (N - 1));
      stacks[whaleSeat] = roundHalf(stacks[0] * (3 + rng()));
      keys[whaleSeat - 1] = 'gros';
    }
    if (opts.profiles) opts.profiles.forEach((k, i) => { keys[i] = k; });
    const deck = newDeck(rng);
    const players = [];
    const pressRoll = rng() < 0.55;
    for (let s = 0; s < N; s++) {
      const posIdx = (s - dealer + N) % N;
      players.push({
        seat: s, isHero: opts.allNames ? false : s === 0, name: opts.allNames ? opts.allNames[s] : s === 0 ? 'Toi' : names[s - 1],
        profile: opts.allKeys ? PROFILES[opts.allKeys[s]] : s === 0 ? PROFILES.regulier : PROFILES[keys[s - 1]],
        stack: stacks[s], startStack: stacks[s], bet: 0, total: 0,
        folded: false, allIn: false, hole: [deck.pop(), deck.pop()],
        needs: true, raiseLocked: false, pos: posList(N)[posIdx], posIdx,
        sAct: null, preRole: null, line: [],
        foldBias: opts.biases ? opts.biases[s] : (rng() - 0.35) * 0.06, pressMode: false, pressCount: 0
      });
    }
    const g = {
      rng, players, dealer, deck, board: [], street: 0, currentBet: 1, lastRaise: 1,
      toAct: -1, raiseCount: 0, limpers: 0, openerSeat: null, openerPos: null,
      over: false, heroDecisions: [], decisions: {}, humans: opts.humans ? opts.humans.slice() : [0], reads: opts.reads || null, styles: opts.styles || null, heroStyle: opts.heroStyle || null, result: null, lastActor: -1, bb: 1, n: N, sbSeat: N===2?dealer:(dealer + 1) % N, bbSeat: N===2?1-dealer:(dealer + 2) % N
    };
    players.forEach((q) => { q.pressMode = q.profile.key === 'gros' && pressRoll; });
    g.botLevel = Math.min(4, Math.max(1, opts.botLevel || 3));
    if (g.botLevel === 4) players.forEach((q) => { if (g.humans.indexOf(q.seat) < 0) q.profile = sharpen(q.profile); });
    g.humans.forEach((s) => { g.decisions[s] = []; });
    g.heroDecisions = g.decisions[0] || [];
    const sb = players[g.sbSeat], bbp = players[g.bbSeat];
    post(sb, 0.5); post(bbp, 1);
    sb.preRole = 'blind'; bbp.preRole = 'blind';
    g.lastActor = g.bbSeat;
    g.toAct = nextToAct(g,g.bbSeat);
    if (g.toAct < 0 || !owesAction(players, g.toAct)) {
      g.initialBets = players.map(q=>q.bet);
      g.initialEvents = [];
      advance(g,g.initialEvents);
      g.toAct = -1;
    }
    return g;
  }

  function newStack(tb, seat) {
    return tb.n===2 ? tb.heroStart : seat === tb.whale ? roundHalf(tb.heroStart * (3 + tb.rng())) : roundHalf(80 + tb.rng() * 100);
  }

  function createTable(opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random;
    const heroStart = opts.heroStack || 150;
    const N = Math.min(8, Math.max(2, Math.round(opts.n || 6)));
    const names = shuffle(NAMES.slice(), rng).slice(0, N - 1);
    const keys = shuffle(BOT_KEYS.slice(), rng).map((k) => (rng() < 0.25 ? BOT_KEYS[Math.floor(rng() * 5)] : k));
    while (keys.length < N - 1) keys.push(BOT_KEYS[Math.floor(rng() * BOT_KEYS.length)]);
    keys.length = N - 1;
    const whale = N===2?-1:1 + Math.floor(rng() * (N - 1));
    if(whale>0)keys[whale - 1] = 'gros';
    const tb = { rng, short: !!opts.short, n: N, names, keys, whale, heroStart, hand: 0, dealer: Math.floor(rng() * N), stacks: new Array(N).fill(0), biases: [0], rebuys: new Array(N).fill(0), botLevel: opts.botLevel || 3 };
    tb.stacks[0] = heroStart;
    for (let i = 1; i < N; i++) { tb.stacks[i] = newStack(tb, i); tb.biases[i] = (rng() - 0.35) * 0.06; }
    return tb;
  }

  function dealNext(tb) {
    const N = tb.stacks.length;
    tb.hand++;
    if (tb.hand > 1) tb.dealer = (tb.dealer + 1) % N;
    const rebought = [];
    // Mode tapis court : chaque main repart avec 10 à 25 bb, pour travailler toutes les profondeurs.
    if (tb.short) for (let i = 0; i < N; i++) tb.stacks[i] = 10 + Math.floor(tb.rng() * 16);
    else for (let i = 1; i < N; i++) {
      if (tb.stacks[i] < 15) { tb.stacks[i] = newStack(tb, i); tb.rebuys[i]++; rebought.push(i); }
    }
    const g = createHand({ rng: tb.rng, dealer: tb.dealer, stacks: tb.stacks.slice(), names: tb.names, profiles: tb.keys, biases: tb.biases, botLevel: tb.botLevel });
    g.rebought = rebought;
    g.heroRead = tb.heroRead || null;
    g.heroStyle = tb.heroStyle || null;
    if (tb.mood) g.players.forEach((q) => { q.mood = tb.mood[q.seat] || 0; });
    return g;
  }

  function createMpTable(opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random;
    const heroStart = opts.heroStack || 150;
    const pool = shuffle(NAMES.slice(), rng);
    const keys = shuffle(BOT_KEYS.slice(), rng);
    const N = Math.min(8, Math.max(2, Math.round(opts.n || 6)));
    const whale = N === 2 ? -1 : 1 + Math.floor(rng() * (N - 1));
    const seats = [];
    for (let s = 0; s < N; s++) {
      if (s === 0) seats.push({ kind: 'human', uid: opts.hostUid || 'host', name: opts.hostName || 'Hôte', key: 'humain', stack: heroStart, bias: 0, hands: 0, vpip: 0, rebuys: 0 });
      else {
        const key = s === whale ? 'gros' : (rng() < 0.25 ? BOT_KEYS[Math.floor(rng() * 5)] : keys[(s - 1) % keys.length]);
        seats.push({ kind: 'bot', uid: null, name: pool.pop(), key, stack: 0, bias: (rng() - 0.35) * 0.06, hands: 0, vpip: 0, rebuys: 0 });
      }
    }
    const tb = { rng, mp: true, botLevel:opts.botLevel||3, n: N, seats, pool, whale, heroStart, hand: 0, dealer: Math.floor(rng() * N), reads: {} };
    for (let s = 1; s < N; s++) seats[s].stack = newStack(tb, s);
    return tb;
  }

  function humanCount(tb) { return tb.seats.filter((x) => x.kind === 'human').length; }

  function pickBotToReplace(tb) {
    let cands = tb.seats.map((x, i) => ({ x, i })).filter((o) => o.x.kind === 'bot' && o.x.key !== 'gros');
    if (!cands.length && (tb.publicRoom || tb.seats.length <= 5)) cands = tb.seats.map((x, i) => ({ x, i })).filter((o) => o.x.kind === 'bot');
    if (!cands.length) return -1;
    const known = cands.filter((o) => o.x.hands >= 5);
    if (known.length === cands.length) {
      cands.sort((a, b) => (a.x.vpip / a.x.hands) - (b.x.vpip / b.x.hands) || a.x.stack - b.x.stack);
    } else {
      cands.sort((a, b) => a.x.stack - b.x.stack);
    }
    return cands[0].i;
  }

  function seatHuman(tb, uid, name) {
    if (tb.seats.some((x) => x.uid === uid)) return tb.seats.findIndex((x) => x.uid === uid);
    const s = pickBotToReplace(tb);
    if (s < 0) return -1;
    tb.pool.unshift(tb.seats[s].name);
    tb.seats[s] = { kind: 'human', uid, name: uniqueName(tb, name), key: 'humain', stack: tb.heroStart, bias: 0, hands: 0, vpip: 0, rebuys: 0 };
    return s;
  }

  function uniqueName(tb, name) {
    let base = String(name || '').replace(/[^\p{L}\p{N} _.'-]/gu, '').trim().slice(0, 14) || 'Joueur', n = base, i = 2;
    while (tb.seats.some((x) => x.name === n)) { n = base.slice(0, 12) + ' ' + i; i++; }
    return n;
  }

  function unseatHuman(tb, seat) {
    const x = tb.seats[seat];
    if (!x || x.kind !== 'human') return;
    let name = tb.pool.pop() || ('Bot ' + (tb.hand + seat));
    const key = BOT_KEYS[Math.floor(tb.rng() * BOT_KEYS.length)];
    tb.seats[seat] = { kind: 'bot', uid: null, name, key, stack: 0, bias: (tb.rng() - 0.35) * 0.06, hands: 0, vpip: 0, rebuys: 0 };
    tb.seats[seat].stack = newStack(tb, seat);
  }

  function dealMp(tb) {
    tb.hand++;
    if (tb.hand > 1) tb.dealer = (tb.dealer + 1) % tb.seats.length;
    const rebought = [];
    tb.seats.forEach((x, s) => {
      if (x.stack < 15) {
        x.stack = x.kind === 'human' ? tb.heroStart : newStack(tb, s);
        x.rebuys++;
        rebought.push(s);
      }
    });
    const humans = [];
    tb.seats.forEach((x, s) => { if (x.kind === 'human') humans.push(s); });
    const g = createHand({
      rng: tb.rng, dealer: tb.dealer, stacks: tb.seats.map((x) => x.stack), allNames: tb.seats.map((x) => x.name),
      allKeys: tb.seats.map((x) => x.key), biases: tb.seats.map((x) => x.bias), humans, reads: tb.reads, styles: tb.styles || (tb.styles = {}), botLevel: tb.botLevel || 3
    });
    g.rebought = rebought;
    return g;
  }

  function settleMp(tb, g) {
    const styles = tb.styles || (tb.styles = {});
    g.humans.forEach((s) => { styles[s] = learn138(styles[s], g, s); });
    g.players.forEach((p) => {
      const x = tb.seats[p.seat];
      x.stack = p.stack;
      x.hands++;
      if (p.vpipHand) x.vpip++;
      if (p.pfrHand) x.pfr = (x.pfr || 0) + 1;
      if (x.kind === 'human') tb.reads[p.seat] = { hands: x.hands, vpip: x.vpip / x.hands, pfr: (x.pfr || 0) / x.hands };
    });
  }

  function settleTable(tb, g) {
    // Une grosse perte rend un bot plus nerveux pendant quelques mains. Jamais l'Expert, ni pendant une enquête.
    const m = tb.mood || (tb.mood = {});
    g.players.forEach((p) => {
      const net = g.result ? g.result.nets[p.seat] : 0;
      m[p.seat] = g.humans.includes(p.seat) || g.leak13 || g.botLevel === 4 || tb.short ? 0 : net <= -40 ? 1 : Math.max(0, (m[p.seat] || 0) - .25);
    });
    g.players.forEach((p) => { tb.stacks[p.seat] = p.stack; });
  }

  function post(p, amt) {
    const a = Math.min(amt, p.stack);
    p.stack -= a; p.bet += a; p.total += a;
    if (p.stack === 0) p.allIn = true;
  }

  function potTotal(g) {
    let t = 0;
    g.players.forEach((p) => { t += p.total; });
    return t;
  }

  function legal(g, seat) {
    const p = g.players[seat];
    const toCall = Math.max(0, g.currentBet - p.bet);
    const others = g.players.filter((q) => q !== p && !q.folded && !q.allIn).length;
    const maxTo = p.bet + p.stack;
    let minTo = g.currentBet === 0 ? g.bb : g.currentBet + g.lastRaise;
    if (minTo > maxTo) minTo = maxTo;
    const canRaise = p.stack > toCall && !p.raiseLocked && others > 0;
    return {
      toCall, callAmount: Math.min(toCall, p.stack), canCheck: toCall === 0, canCall: toCall > 0 && p.stack > 0,
      canRaise, minTo, maxTo, eligiblePot:g.players.reduce((sum,q)=>sum+Math.min(q.total,p.total+p.stack),0), pot: potTotal(g), isBet: g.currentBet === 0,
      reason: p.raiseLocked ? 'Tu ne peux pas relancer : la dernière relance était incomplète.' : others === 0 ? 'Tous les adversaires sont à tapis : tu ne peux que payer.' : 'Il ne te reste pas assez de jetons pour relancer.'
    };
  }

  function sizeTo(g, seat, frac) {
    const p = g.players[seat];
    const L = legal(g, seat);
    let to = g.currentBet === 0 ? frac * L.pot : g.currentBet + frac * (L.pot + L.toCall);
    to = roundHalf(to);
    if (to < L.minTo) to = L.minTo;
    if (to > L.maxTo) to = L.maxTo;
    return { to, allIn: to >= L.maxTo - 1e-9, tooSmall: false };
  }

  function activeCount(g) {
    return g.players.filter((p) => !p.folded).length;
  }

  function nextToAct(g, from) {
    const N = g.players.length;
    for (let k = 1; k <= N; k++) {
      const s = (from + k) % N;
      const p = g.players[s];
      if (p.needs && !p.folded && !p.allIn) return s;
    }
    return -1;
  }

  // S'il ne reste qu'un joueur avec des jetons, il ne parle que s'il doit encore payer.
  function owesAction(alive,seat) {
    const actor=alive.find(p=>p.seat===seat);
    return !!actor && alive.some(p=>p!==actor && (!p.allIn || p.bet>actor.bet));
  }

  function snapshot(g, seat) {
    const p = g.players[seat];
    const L = legal(g, seat);
    return {
      street: g.street, pos: p.pos, hole: p.hole.slice(), board: g.board.slice(), level:g.botLevel,
      pot: L.pot, eligiblePot: L.eligiblePot, toCall: L.toCall, stack: p.stack, bet: p.bet, currentBet: g.currentBet,
      minTo: L.minTo, maxTo: L.maxTo, canRaise: L.canRaise, raiseCount: g.raiseCount,
      limpers: g.limpers, openerPos: g.openerPos, openerSeat: g.openerSeat,
      ...(g.leak13 && g.leak13.known ? { exp13: { id: g.leak13.id, seat: g.leak13.seat } } : {}),
      posIdx: p.posIdx, dealer: g.dealer, bb: g.bb, n: g.players.length, role: p.preRole, total: p.total, line:(p.line||[]).slice(),
      opps: g.players.filter((q) => q !== p && !q.folded).map((q) => ({
        seat: q.seat, name: q.name, profile: g.humans.includes(q.seat)?'humain':q.profile.key, label: q.profile.label,
        pre: q.preRole, s: q.sAct, pos: q.pos, stack: q.stack, bet: q.bet, total: q.total, posIdx: q.posIdx, line: (q.line || []).slice()
      }))
    };
  }

  function act(g, seat, type, amount) {
    if (g.over) return { ok: false, error: 'La main est terminée.' };
    if (seat !== g.toAct) return { ok: false, error: "Ce n'est pas encore ton tour." };
    if (!['fold','check','call','raise'].includes(type)) return {ok:false,error:'Action inconnue.'};
    const p = g.players[seat];
    if(!p || p.allIn || p.folded || !p.needs) return {ok:false,error:'Ce joueur a déjà terminé son tour.'};
    const L = legal(g, seat);
    let to = amount;
    if (type === 'check' && !L.canCheck) return { ok: false, error: 'Tu ne peux pas checker : il y a ' + fmt(L.toCall) + ' bb à payer.' };
    if (type === 'call' && !L.canCall) return { ok: false, error: 'Rien à payer : tu peux checker.' };
    if (type === 'raise') {
      if (!L.canRaise) return { ok: false, error: L.reason };
      if (!Number.isFinite(to)) return { ok: false, error: 'Montant invalide.' };
      to = roundHalf(to);
      if (to > L.maxTo + 1e-9) return { ok: false, error: 'Tu as seulement ' + fmt(L.maxTo) + ' bb au total.' };
      if (to < L.minTo - 1e-9 && to < L.maxTo - 1e-9) return { ok: false, error: 'Relance minimale : ' + fmt(L.minTo) + ' bb.' };
    }
    if (g.humans.indexOf(seat) >= 0) {
      const d = snapshot(g, seat);
      d.action = { type, to: type === 'raise' ? to : null, delta: type === 'call' ? L.callAmount : type === 'raise' ? to - p.bet : 0 };
      d.action.allIn = type === 'raise' ? to >= L.maxTo - 1e-9 : (type === 'call' && L.callAmount >= p.stack - 1e-9);
      g.decisions[seat].push(d);
    }
    const events = [];
    let kind = type, delta = 0;
    if (type === 'fold') {
      p.folded = true; p.needs = false; p.sAct = 'fold';
    } else if (type === 'check') {
      p.needs = false; p.sAct = 'check';
    } else if (type === 'call') {
      delta = L.callAmount;
      p.stack -= delta; p.bet += delta; p.total += delta;
      if (p.stack <= 1e-9) { p.stack = 0; p.allIn = true; }
      p.needs = false; p.sAct = 'call';
      if (g.street === 0) {
        if (g.raiseCount === 0) { g.limpers++; if (p.preRole !== 'blind') p.preRole = 'limper'; }
        else if (p.preRole !== 'blind') p.preRole = 'caller';
        else p.preRole = 'caller';
      }
    } else {
      const wasBet = g.currentBet === 0;
      delta = to - p.bet;
      p.stack -= delta; p.bet = to; p.total += delta;
      if (p.stack <= 1e-9) { p.stack = 0; p.allIn = true; }
      const inc = to - g.currentBet;
      const full = inc >= g.lastRaise - 1e-9;
      g.currentBet = to;
      g.players.forEach((q) => {
        if (q === p || q.folded || q.allIn) return;
        const acted = !q.needs || q.raiseLocked;
        q.raiseLocked = acted && !full && to - q.bet < g.lastRaise - 1e-9;
        q.needs = true;
      });
      if (full) g.lastRaise = inc;
      p.needs = false; p.raiseLocked = false;
      p.sAct = wasBet ? 'bet' : 'raise';
      kind = wasBet ? 'bet' : 'raise';
      if (g.street === 0) {
        g.raiseCount++;
        if (g.raiseCount === 1) { p.preRole = 'opener'; g.openerSeat = seat; g.openerPos = p.pos; }
        else p.preRole = 'aggr';
      }
    }
    // Prix observé à cet instant, sans information privée.
    if (p.line) p.line.push([g.street,kind,p.bet,L.pot,L.callAmount,activeCount(g)-(type==='fold'?0:1)]);
    g.lastActor = seat;
    if (g.street === 0 && (kind === 'call' || kind === 'bet' || kind === 'raise')) p.vpipHand = true;
    if (g.street === 0 && (kind === 'bet' || kind === 'raise')) p.pfrHand = true;
    events.push({ t: 'action', street: g.street, seat, kind, total: p.bet, delta, stack: p.stack, pot: potTotal(g), allIn: p.allIn });
    advance(g, events);
    return { ok: true, events };
  }

  function returnUncalled(g) {
    const leader = g.players.reduce((a,b)=>a.bet>=b.bet?a:b);
    if(leader.folded || !leader.bet)return;
    const matched = Math.max(...g.players.filter(q=>q!==leader).map(q=>q.bet));
    const amount = leader.bet - matched;
    if(amount<=0)return;
    leader.stack+=amount;
    leader.bet-=amount;
    leader.total-=amount;
    leader.allIn=leader.stack===0;
    g.uncalled={seat:leader.seat,amount};
  }

  function advance(g, events) {
    const alive = g.players.filter((p) => !p.folded);
    if (alive.length === 1) { returnUncalled(g);finishUncontested(g, alive[0], events); return; }
    for (;;) {
      const nx = nextToAct(g, g.lastActor);
      if (nx >= 0 && owesAction(alive, nx)) { g.toAct = nx; return; }
      if(nx>=0)g.players[nx].needs=false;
      returnUncalled(g);
      g.players.forEach((p) => { p.bet = 0; p.sAct = null; });
      g.currentBet = 0; g.lastRaise = g.bb;
      if (g.street === 3) { showdown(g, events); return; }
      if (!g.lockedBoard && alive.filter(q => !q.allIn).length < 2) g.lockedBoard = g.board.slice();
      g.street++;
      const n = g.street === 1 ? 3 : 1;
      const cards = [];
      for (let i = 0; i < n; i++) cards.push(g.deck.pop());
      g.board = g.board.concat(cards);
      const canAct = g.players.filter((p) => !p.folded && !p.allIn);
      const betting = canAct.length >= 2;
      events.push({ t: 'street', street: g.street, cards, pot: potTotal(g), runout: !betting });
      if (betting) {
        canAct.forEach((p) => { p.needs = true; p.raiseLocked = false; });
        g.lastActor = g.dealer;
        g.toAct = nextToAct(g, g.dealer);
        return;
      }
    }
  }

  function buildPots(players) {
    const live = players.filter((p) => !p.folded && p.total > 0);
    const levels = Array.from(new Set(live.map((p) => p.total))).sort((a, b) => a - b);
    const pots = [];
    let prev = 0;
    levels.forEach((lvl) => {
      let amount = 0;
      players.forEach((p) => { amount += Math.min(p.total, lvl) - Math.min(p.total, prev); });
      const elig = players.filter((p) => !p.folded && p.total >= lvl).map((p) => p.seat);
      if (amount > 0) pots.push({ amount, eligible: elig });
      prev = lvl;
    });
    return pots;
  }

  function finishUncontested(g, w, events) {
    const total = potTotal(g);
    const winnings = {}, nets = {}, stacks = {};
    g.players.forEach((p) => { winnings[p.seat] = 0; });
    winnings[w.seat] = total;
    w.stack += total;
    g.players.forEach((p) => { nets[p.seat] = winnings[p.seat] - p.total; stacks[p.seat] = p.stack; });
    g.over = true;
    g.result = { showdown: false, winners: [w.seat], winnings, nets, stacks, pots: [{ amount: total, winners: [w.seat] }], hands: {} };
    g.players.forEach((p) => { p.bet = 0; });
    events.push({ t: 'uncontested', seat: w.seat, amount: total, stacks, nets, winnings, uncalled:g.uncalled });
  }

  function showdown(g, events) {
    const full = g.board;
    const hands = {};
    g.players.forEach((p) => {
      if (!p.folded) {
        const sc = evaluate(p.hole.concat(full));
        hands[p.seat] = { score: sc, name: describe(sc), cat: catOf(sc), cards: p.hole.slice() };
      }
    });
    const pots = buildPots(g.players);
    const winnings = {}, nets = {}, stacks = {};
    g.players.forEach((p) => { winnings[p.seat] = 0; });
    const potOut = [];
    pots.forEach((pot) => {
      let best = -1, ws = [];
      pot.eligible.forEach((s) => {
        const sc = hands[s].score;
        if (sc > best) { best = sc; ws = [s]; } else if (sc === best) ws.push(s);
      });
      const fromLeft=seat=>(seat-g.dealer-1+g.players.length)%g.players.length;
      ws.sort((a,b)=>fromLeft(a)-fromLeft(b));
      const units = Math.round(pot.amount * 2);
      const base = Math.floor(units / ws.length);
      let rem = units - base * ws.length;
      ws.forEach((s) => {
        let share = base;
        if (rem > 0) { share += 1; rem--; }
        winnings[s] += share / 2;
      });
      potOut.push({ amount: pot.amount, winners: ws });
    });
    g.players.forEach((p) => {
      p.stack += winnings[p.seat];
      nets[p.seat] = winnings[p.seat] - p.total;
      stacks[p.seat] = p.stack;
    });
    const winners = Object.keys(winnings).filter((s) => winnings[s] > 0).map(Number);
    g.over = true;
    g.result = { showdown: true, winners, winnings, nets, stacks, pots: potOut, hands };
    events.push({ t: 'showdown', hands, winners, winnings, nets, stacks, pots: potOut, uncalled:g.uncalled });
  }

  function rngRange(rng, r) { return r[0] + rng() * (r[1] - r[0]); }

  function raiseAct(g, p, to) {
    const L = legal(g, p.seat);
    if (!L.canRaise) return L.toCall > 0 ? { type: 'call' } : { type: 'check' };
    let t = roundHalf(Math.min(Math.max(to, L.minTo), L.maxTo));
    if (L.maxTo - t < 0.3 * t) t = L.maxTo;
    return { type: 'raise', amount: t };
  }

  function postflopRank(posIdx, n) { const N = n || 6; return (posIdx + N - 1) % N; }

  function readOf(g, seat) {
    if (g.reads && g.reads[seat]) return g.reads[seat];
    return seat === 0 ? g.heroRead : null;
  }

  function botPre(g, p) {
    const rng = g.rng, pr = p.profile, L = legal(g, p.seat), hs = handScores(p.hole), pos = p.pos, rc = g.raiseCount;
    const hr = g.heroRead;
    const RD = g.botLevel === 4 ? 6 : 10;
    const tightHero = !!(hr && hr.hands >= RD && hr.vpip < 0.19);
    const looseHero = !!(hr && hr.hands >= RD && hr.vpip > 0.36);
    const eff = hs.play - pr.shift, effS = hs.str - pr.shift * 0.5;
    const total = p.stack + p.bet;
    if (rc === 0) {
      const T = openThr(pos, g.players.length) - open138(g, p);
      if (pos === 'BB') {
        if (g.limpers > 0 && eff >= T + 1 && rng() < 0.35 + 0.55 * pr.aggr) return raiseAct(g, p, rngRange(rng, pr.open) + g.limpers);
        return { type: 'check' };
      }
      if (!g.heroStyle && tightHero && (pos === 'CO' || pos === 'BTN' || pos === 'SB') && eff >= T - 1.5 && rng() < 0.5) return raiseAct(g, p, rngRange(rng, pr.open) + g.limpers);
      if (p.pressMode && eff >= T - 3 && (pos === 'CO' || pos === 'BTN' || pos === 'SB') && rng() < 0.55) return raiseAct(g, p, rngRange(rng, [3.5, 5]) + g.limpers);
      if (eff >= T) {
        if (rng() < pr.limp) return { type: 'call' };
        return raiseAct(g, p, rngRange(rng, pr.open) + g.limpers);
      }
      if (eff >= T - 2.5 && rng() < pr.limp * 0.7) return { type: 'call' };
      if ((pos === 'BTN' || pos === 'CO' || pos === 'SB') && rng() < pr.aggr * 0.07) return raiseAct(g, p, rngRange(rng, pr.open) + g.limpers);
      return { type: 'fold' };
    }
    if (rc === 1) {
      const late = pos !== 'x' && (g.openerPos === 'CO' || g.openerPos === 'BTN' || g.openerPos === 'SB');
      const ip = postflopRank(p.posIdx, g.players.length) > postflopRank(g.players[g.openerSeat].posIdx, g.players.length);
      const thr3 = (late ? 10 : 11) + pr.shift * 0.5 - (pr.aggr > 0.7 ? 1.5 : 0);
      if (effS >= thr3 && rng() < 0.45 + 0.5 * pr.aggr) return raiseAct(g, p, g.currentBet * (ip ? 3 : 3.8));
      const opener = g.players[g.openerSeat];
      if (p.pressMode && L.canRaise && hs.play >= 5.5 && p.stack >= opener.stack + opener.bet && rng() < (ip ? 0.45 : 0.3)) return raiseAct(g, p, g.currentBet * (ip ? 3.2 : 4));
      if (hs.suited && (hs.hi === 12 || hs.hi - hs.lo === 1) && hs.play >= 6 && rng() < pr.aggr * 0.1) return raiseAct(g, p, g.currentBet * (ip ? 3 : 3.8));
      const hro = readOf(g, g.openerSeat);
      const tightO = !!(hro && hro.hands >= RD && hro.vpip < 0.19), looseO = !!(hro && hro.hands >= RD && hro.vpip > 0.36);
      const adj = tightO ? 1 : looseO ? -0.8 : 0;
      if (eff >= (g.n===2&&g.currentBet<=3?4:callThr(pos, L.toCall, g.players.length)) + adj) return L.canCall ? { type: 'call' } : { type: 'fold' };
      return { type: 'fold' };
    }
    if (effS >= 15 - (pr.aggr > 0.7 ? 1 : 0) || (total <= 40 && effS >= 12)) {
      if (L.canRaise) return raiseAct(g, p, total <= 60 ? total : g.currentBet * 2.4);
      return { type: 'call' };
    }
    if (effS >= 11.5 && L.toCall <= 0.3 * total) return { type: 'call' };
    return { type: 'fold' };
  }

  // V4 : défense calée sur la fréquence de défense théorique (MDF) et bluffs river plus fréquents.
  // BOT_DEF multiplie le prix à payer selon la rue (flop, turn, river) ; BOT_RIVER_BLUFF règle la fréquence de bluff river.
  const BOT_DEF = [1, 1.12, 1.18, 1.08];
  const BOT_RIVER_BLUFF = 1.55;
  const BOT_SIZE_K = [0, 0, 0.2, 0.6];
  function botPost(g, p) {
    const rng = g.rng, pr = p.profile, L = legal(g, p.seat);
    const opp = g.players.filter((q) => q !== p && !q.folded);
    const n = opp.length;
    const samplers = opp.map((q) => makeSampler({ profile: q.profile.key, pre: q.preRole, s: q.sAct }, g.board));
    const eq = simulateEquity(p.hole, g.board, samplers, 260, rng);
    const draws = g.street < 3 ? computeOuts(p.hole, g.board).count : 0;
    const pot = L.pot;
    const frac = () => rngRange(rng, pr.size);
    const eb = Math.min(p.stack, Math.max.apply(null, opp.map((q) => q.stack + q.bet)));
    const spr = eb / Math.max(pot, 1);
    const whale = pr.key === 'gros';
    const canCover = p.stack >= eb - 1e-9;
    const aggressor = p.preRole === 'opener' || p.preRole === 'aggr';
    if (whale && p.pressMode && p.pressCount < 2 && canCover && n <= 2 && L.canRaise) {
      if (L.toCall === 0 && g.street >= 1 && eq >= 0.22 && eq < 0.72 && rng() < 0.65) {
        p.pressCount++;
        return raiseAct(g, p, rngRange(rng, [1.1, 1.6]) * pot);
      }
      if (L.toCall > 0 && L.toCall <= 0.5 * pot && eq >= 0.25 && spr > 0.5 && rng() < 0.35) {
        p.pressCount++;
        return raiseAct(g, p, g.currentBet * (2.8 + rng() * 0.8));
      }
    }
    if (L.toCall === 0) {
      if (eq > 0.93 && g.street < 3 && n === 1 && rng() < 0.22) return { type: 'check' };
      if (whale && eq >= 0.72 && canCover && rng() < 0.7) return raiseAct(g, p, rngRange(rng, [0.9, 1.3]) * pot);
      if (g.street === 1 && aggressor && eq >= 0.28 && rng() < (n === 1 ? 0.55 : 0.28) + 0.2 * pr.aggr - 0.1) return raiseAct(g, p, rngRange(rng, [0.33, 0.6]) * pot);
      if (eq >= pr.valueThr - 0.05 + 0.04 * (n - 1) && rng() < 0.6 + 0.35 * pr.aggr) {
        let f = frac();
        if (eq > 0.85) f = Math.min(1.1, f + 0.2);
        else if (eq < 0.7) f = Math.max(0.33, f - 0.1);
        return raiseAct(g, p, f * pot);
      }
      if (draws >= 8 && g.street < 3 && rng() < pr.bluff * 2.2 + 0.15 * pr.aggr) return raiseAct(g, p, Math.max(0.4, frac() * 0.85) * pot);
      if (eq < 0.3 && n === 1 && g.street >= 2 && rng() < pr.bluff * (g.street === 3 ? BOT_RIVER_BLUFF : 1.2)) return raiseAct(g, p, Math.min(0.75, frac()) * pot);
      return { type: 'check' };
    }
    const req = L.toCall / (pot + L.toCall);
    let eff = eq;
    if (draws >= 4 && g.street < 3 && spr > 1.5) eff += 0.04;
    eff += (rng() - 0.5) * 0.04 - p.foldBias;
    if (g.street >= 2 && L.toCall > 0.75 * pot && eq < 0.6) eff -= 0.03;
    const agg = g.players.find((q) => q !== p && !q.folded && g.humans.indexOf(q.seat) >= 0 && q.bet === g.currentBet);
    const hr = agg ? readOf(g, agg.seat) : null;
    if (hr && hr.hands >= (g.botLevel === 4 ? 6 : 10) && L.toCall > 0) {
      if (hr.vpip < 0.19) eff -= 0.05;
      else if (hr.vpip > 0.36) eff += 0.03;
    }
    if (L.canRaise && spr > 0.3) {
      if (eq >= pr.raiseThr - 0.12 && rng() < 0.3 + 0.55 * pr.aggr) return raiseAct(g, p, g.currentBet * (2.6 + rng() * 0.6));
      if (draws >= 8 && g.street < 3 && eq >= 0.35 && rng() < pr.aggr * 0.35) return raiseAct(g, p, g.currentBet * (2.6 + rng() * 0.6));
      if (eq < 0.2 && n === 1 && g.street < 3 && rng() < pr.bluff * 0.25) return raiseAct(g, p, g.currentBet * (2.8 + rng() * 0.5));
    }
    const betFrac = L.toCall / Math.max(0.5, pot - L.toCall);
    const defMul = BOT_DEF[g.street] * (1 + BOT_SIZE_K[g.street] * Math.max(-0.4, Math.min(1.2, betFrac - 0.6)));
    if (eff > req * defMul + pr.callMargin) return { type: 'call' };
    return { type: 'fold' };
  }

  // V10 · Modèle public. Les mains candidates sont construites à partir du
  // tableau, des deux cartes du décideur et des actions déjà observées.
  const viewCache10=new Map();
  function boardView10(board){
    const key=board.join('.');
    if(viewCache10.has(key))return viewCache10.get(key);
    const vals=boardRankCached(board),idx=new Float32Array(52*52),draw=new Uint8Array(52*52);
    for(let i=0;i<51;i++)if(!board.includes(i))for(let j=i+1;j<52;j++)if(!board.includes(j)){
      idx[52*i+j]=hsIn(vals,evaluate([i,j,...board]));
      if(board.length<5)draw[52*i+j]=fastDraw([i,j],board);
    }
    if(viewCache10.size>=16)viewCache10.delete(viewCache10.keys().next().value);
    const out={idx,draw};viewCache10.set(key,out);return out;
  }
  function range10(o,d,read){
    const board=d.board,seen=new Set([...board,...d.hole]);
    const line=o.line||[],actions=line.filter(a=>a[0]>0).map(a=>({a,view:boardView10(board.slice(0,a[0]+2))}));
    const style=o.profile,duel=d.n===2;
    const wide=(style==='loose'||style==='gros')||style!=='humain'&&d.level<=2;
    const trust=read?Math.min(.75,Math.max(0,(read.hands-9)/50)):0;
    const loose=trust*(read?.vpip-(duel?.67:.28)||0);
    const risk=(style==='serre'||style==='passif'?.62:style==='agressif'?1.3:1)*(1+Math.max(-.32,Math.min(.35,loose)));
    const ag=o.pre==='opener'||o.pre==='aggr',rr=line.filter(a=>a[0]===0&&a[1]==='raise').length;
    const late=duel||['BTN','CO','SB'].includes(o.pos);
    const open=duel?duel996.button:chartOpen(o.pos,d.n);
    const prev=line.filter(a=>a[0]===0).at(-1)?.[2]||1;
    const combos=[],cdf=[];let sum=0;
    for(let i=0;i<51;i++)if(!seen.has(i))for(let j=i+1;j<52;j++)if(!seen.has(j)){
      const h=[i,j],key=i*52+j,cls=handClassName(h),hs=handScores(h);
      let w=1;
      if(o.pre==='opener'&&open)w=open.r.has(cls)?1:open.e.has(cls)?.42:wide?.17:.035;
      else if(o.pre==='aggr'||rr>=2||prev>14){
        const core=rr>=2||prev>16?/^(AA|KK|QQ|AK.)$/:/^(AA|KK|QQ|JJ|TT|AQ.|AK.|AJs|KQs)$/;
        w=core.test(cls)?1:hs.str>=9?.23:/^A[2-5]s$/.test(cls)?.15:.009;
      }else if(o.pre==='caller'){
        w=hs.play>=(duel||late||o.pos==='BB'?4:6)?1:wide?.38:.085;
        if(prev>=6&&!hs.pair&&hs.str<8)w*=.16;
        if(/^(AA|KK|AKs)$/.test(cls))w*=wide?.35:.14;
      }else if(o.pre==='limper'||o.pre==='blind')w=hs.str>10?.18:1;
      if(loose&&hs.play<6)w*=Math.max(.2,1+loose*3);
      for(const {a,view} of actions){
        const v=view.idx[key],draw=view.draw[key],river=a[0]===3,kind=a[1],f=(a[2]||1)/Math.max(1,a[3]||3);
        const strength=v>.94?4:v>.82?3:v>.62?2:v>.36?1:0;
        if(kind==='check'){
          w*=strength>=3?(ag?.27:.58):ag&&a[0]===1?.61:.9;
        }else if(kind==='call'){
          w*=([.04,.19,.58,.84,.48][strength]+(draw?.46:0))*(wide&&strength<2?1.8:1);
          if(a[4]>.34*a[3]&&strength<2&&!draw)w*=.5;
        }else if(kind==='bet'||kind==='raise'){
          const big=f>.72||kind==='raise';
          let prob=(big?[.055,.045,.12,.48,.96]:[.13,.15,.38,.7,.85])[strength];
          if(draw)prob=Math.max(prob,.42);
          if(strength<2){
            prob*=risk*(d.opps.length>1?.61:1)*(ag&&a[0]===1?1.9:1);
            if(river&&wide&&style!=='agressif')prob*=.65;
            if(kind==='raise'&&river)prob*=.4;
          }
          if(f>1.4&&strength<4)prob*=strength>1?.24:.52;
          w*=prob;
        }
      }
      sum+=w;combos.push(h);cdf.push(sum);
    }
    function sample(used,rng){
      for(let z=0;z<42;z++){
        const u=rng()*sum;let l=0,r=cdf.length-1;
        while(l<r){const m=(l+r)>>1;if(cdf[m]<u)l=m+1;else r=m}
        const h=combos[l];if(!used[h[0]]&&!used[h[1]])return h;
      }
      return pickHand(used,rng);
    }
    const now=boardView10(board);
    sample.bucketNow=h=>{const k=h[0]*52+h[1];return 2*Math.min(7,Math.floor(now.idx[k]*8))+now.draw[k]};
    sample.each=fn=>{for(let k=0;k<combos.length;k++)fn(combos[k],(cdf[k]-(cdf[k-1]||0))/sum)};
    return sample;
  }
  function expertPre10(g,p){
    const quick=expertShort13(g,p);if(quick)return quick;
    if(g.raiseCount>1||g.raiseCount&&legal(g,p.seat).toCall>=.2*(p.stack+p.bet))return pre138(g,p);
    const d=snapshot(g,p.seat),rng=g.rng,h=handClassName(d.hole),spot=preSpot(d);
    const s138=g.raiseCount?lens138(g,(g.players.find(q=>q!==p&&!q.folded&&q.bet===g.currentBet)||p).seat):null,more138=g.raiseCount?0:open138(g,p)+(LOOK138[p.profile.key]||0);
    if(s138&&(s138.open>1.25||s138.open<.8||Math.abs(s138.give)>.3))return pre138(g,p);
    const rr=d.raiseCount,opp=d.opps.find(o=>o.bet===d.currentBet),read=opp&&readOf(g,opp.seat);
    const tight=read&&read.hands>=18&&read.pfr<(d.n===2?.28:.095);
    const late=['BTN','CO','SB'].includes(d.pos),bb=d.pos==='BB',hu=d.n===2;
    const price=Math.min(d.toCall,d.stack),need=price/(price+d.eligiblePot);
    const raise=t=>raiseAct(g,p,t),take=()=>({type:price?'call':'check'}),pass=()=>({type:price?'fold':'check'});
    const big=/^(AA|KK|QQ|AK.)$/.test(h),premium=/^(AA|KK)$/.test(h);
    const strong=spot.raise.r.has(h),edge=spot.raise.e.has(h),continueOK=spot.call?.r.has(h);
    if(!rr){
      if(hu&&!bb&&!big&&(continueOK||strong&&rng()<.19))return take();
      if(more138>.35&&!strong&&!d.limpers&&handScores(p.hole).play>=openThr(d.pos,d.n)-more138&&d.canRaise)return raise(2.4);
      if(more138<-.6&&strong&&!big&&rng()<.35&&handScores(p.hole).play<openThr(d.pos,d.n)+1)return pass();
      if(!strong&&!(edge&&rng()<.36*(1+4*(TAKE138[p.profile.key]||0)))){
        if(!bb&&d.limpers&&continueOK&&rng()<.62)return take();
        return pass();
      }
      const base=d.limpers?(bb||d.pos==='SB'?4:3):hu?2.25:d.pos==='SB'?3:late?2.35:2.6;
      return raise(base+d.limpers-(hu&&bb?.9:0));
    }
    if(price>=d.stack*.4||rr>=3||!d.canRaise||d.currentBet>=18&&rr===1){
      if(premium)return d.canRaise?raise(d.maxTo):take();
      if(!big&&price>35&&!/^(JJ|AQs)$/.test(h))return pass();
      const eq=simulateEquity(d.hole,[],d.opps.filter(o=>o.bet>=d.currentBet||o.stack===0).map(o=>jamSampler(o,d)),850,rng);
      if(big&&d.canRaise&&price<.45*d.stack&&eq>.49)return raise(d.maxTo);
      return eq>need+(tight?.06:.023)?take():pass();
    }
    const ip=opp&&postflopRank(d.posIdx,d.n)>postflopRank(opp.posIdx,d.n);
    const calls=d.opps.filter(o=>o.pre==='caller').length;
    const squeeze=d.currentBet*((ip?3.1:4)+calls);
    const four=d.currentBet*(ip?2.25:2.65);
    if(rr>=2&&d.currentBet>16&&!big&&need>.29)return pass();
    if(premium||strong&&(big||!tight||rng()<.65)){
      if(!big&&d.currentBet>5&&rr===1&&!/^(JJ|TT|AQ.)$/.test(h))return continueOK&&need<.28?take():pass();
      if(!big&&continueOK&&rng()<.4)return take();
      return raise(rr===1?squeeze:four);
    }
    if(!tight&&edge&&rng()<.23&&need<.35&&price<.12*d.stack)return raise(rr===1?squeeze:four);
    if(tight&&!big&&need>.31&&!continueOK)return pass();
    if(continueOK&&need<.38&&price<.24*d.stack)return take();
    if((hu||bb)&&price<=1.5&&handScores(p.hole).suited)return take();
    return spot.call?.e.has(h)&&need<.29&&rng()<.46?take():pass();
  }
  function expertPost10(g,p){
    const d=snapshot(g,p.seat),rng=g.rng,opp=d.opps,n=opp.length,river=d.street===3;
    const reads=opp.map(o=>readOf(g,o.seat)),ranges=opp.map((o,i)=>range10(o,d,reads[i]));
    const pot=d.eligiblePot,cost=Math.min(d.stack,d.toCall),need=cost/(pot+cost);
    const ip=opp.every(o=>postflopRank(d.posIdx,d.n)>postflopRank(o.posIdx,d.n));
    const cap=Math.min(d.maxTo,Math.max(...opp.map(o=>o.stack+o.bet)));
    const spr=(cap-d.currentBet)/(pot+cost);
    const ag=['opener','aggr'].includes(d.role),wet=textureOf(d.board).wet;
    const draw=!river&&fastDraw(d.hole,d.board),heads=n===1;
    const stick=reads.some(r=>r&&r.hands>=15&&r.vpip>(d.n===2?.79:.42)&&r.pfr<r.vpip*.45);
    const score=evaluate([...d.hole,...d.board]),rank=hsIn(boardRankCached(d.board),score);
    const check={type:'check'},call={type:'call'},fold={type:'fold'};
    const raise=t=>raiseAct(g,p,Math.min(cap,t));
    let eq=0,loss=0,tied=0;
    if(heads&&river){
      ranges[0].each((h,w)=>{
        const v=evaluate([...h,...d.board]);
        if(v===score)tied+=w;
        if(v>score)loss+=w;
      });
      eq=1-loss-.5*tied;
    }else eq=simulateEquity(d.hole,d.board,ranges,(n>2?420:cost||river?1050:620),rng);
    const blocker=d.hole.some(c=>(c>>2)>=11&&d.board.filter(x=>(c&3)===(x&3)).length>=3);
    const can=d.canRaise&&cap>d.currentBet;
    const position=ip?.015:-.035;
    const credible=ag||p.line.some(a=>a[0]>0&&['bet','raise'].includes(a[1]));
    if(cost){
      const price=cost/Math.max(1,pot-cost);
      if(can&&eq>(river?.81:heads?.735:.79)&&!(tied>.55)){
        if(!river&&heads&&!wet&&ip&&rng()<.18)return call;
        return raise(spr<1.35||eq>.95&&spr<2.3?cap:d.currentBet+(pot+cost)*(ip?.66:.84));
      }
      if(can&&heads&&!stick&&draw&&eq>.35&&spr>1.5&&price<.8&&rng()<.22)return raise(d.currentBet+(pot+cost)*.69);
      if(can&&heads&&river&&!stick&&blocker&&eq<.12&&spr>1&&price<.65&&rng()<.1)return raise(d.currentBet+(pot+cost)*.83);
      const realise=river||!can?1:Math.min(1,.92+position+(draw?.07:0));
      const caution=(price>1?.024:0)+(n>1?.025:0)+(river&&price>.4&&rank<.69&&!blocker?.03:0);
      return (river&&heads&&loss<1e-9)||eq*realise>need+caution?call:fold;
    }
    if(!can||tied>.98)return check;
    const trap=!river&&!ip&&!ag&&opp.some(o=>!o.s&&['opener','aggr'].includes(o.pre));
    if(trap&&rng()<(wet?.62:.88))return check;
    const value=eq>(heads?(river?.625:.59):.55)&&(!river||rank>.52);
    const cbet=ag&&heads&&d.street===1&&!wet&&eq>.25&&rng()<(stick?.14:.58);
    const semi=draw&&eq>.19&&rng()<(heads?.48:.15);
    const bluff=heads&&!stick&&eq<.28&&rng()<(river?(credible?.16:.045)+(blocker?.16:0):ip?.09:.035);
    if(!value&&!cbet&&!semi&&!bluff)return check;
    let frac=d.street===1&&!wet&&heads?.34:wet?.72:.56;
    if(river)frac=eq>.88||bluff?(spr>2&&credible&&rng()<.32?1.24:.88):eq>.76?.62:.39;
    if(stick&&value)frac+=.12;
    if(value&&eq>.77&&spr<1.25)frac=spr;
    if(!river&&eq>.85&&spr>1.5&&spr<5)frac=Math.max(frac,Math.min(1,(Math.pow(1+2*spr,1/(4-d.street))-1)/2));
    return raise(pot*frac);
  }
  function casual10(g,p){
    const l=g.botLevel,fun=l===1,L=legal(g,p.seat),rng=g.rng;
    const h=handScores(p.hole),r=p.profile,price=L.callAmount;
    const passive={type:price?'call':'check'},skip={type:price?'fold':'check'};
    const raise=v=>raiseAct(g,p,v);
    if(!g.street){
      const lean=r.key==='gros'?-.9:r.shift,open138=fun?{serre:.45,passif:.75,loose:1.45}[r.key]||1:{serre:.4,passif:.7,loose:1.8}[r.key]||1;
      const good=h.str>=10||h.pair&&h.hi>=7,late=['SB','BTN','CO'].includes(p.pos);
      if(!g.raiseCount){
        if(good&&rng()<(fun?.55:.86))return raise((fun?2:2.5)+g.limpers);
        if(!price)return passive;
        if(h.play>=(late?4.5:6)+lean*.9&&rng()<(fun?.1+.24*r.aggr:.35+.55*r.aggr))return raise((fun?2:2.5)+g.limpers);
        if((h.suited||h.pair||h.hi===12||h.play>=5)&&(h.play>=4+lean||rng()<.62*open138)||rng()<(fun?.4:g.n===2?.26:.09)*open138)return passive;
        return skip;
      }
      if(h.str>=14&&L.canRaise&&rng()<(fun?.3:.7))return raise(3*g.currentBet);
      if(h.str>=14||good&&price<14)return passive;
      if(price>=.25*p.stack||price>10)return h.str>=11&&rng()<(price>40?(fun?.4:.16):fun?.65:.36)*(r.key==='serre'?.6:1)?passive:skip;
      if(price<=3.5&&(h.play>=(fun?3.5:5.5)+lean||h.pair||h.hi===12&&rng()<.8*open138||rng()<(fun?.38:.08)*open138))return passive;
      if(price<=9&&(h.play>=(fun?6:8)+.8*lean||h.pair))return passive;
      return skip;
    }
    const c=classify(p.hole,g.board,catOf(evaluate(g.board)),boardTopRanks(g.board));
    const draw=fastDraw(p.hole,g.board),n=g.players.filter(q=>!q.folded&&p!==q).length;
    const strong=c==='strong',pair=c==='top'||c==='mid',pot=L.eligiblePot,take=TAKE138[r.key]||0,mood=.06*(p.mood||0);
    const f=price/Math.max(1,pot-price),river=g.street===3,all=price>=p.stack-1e-9||price>=.5*(p.stack+p.bet);
    const size=()=>pot*(fun?(rng()<.65?.32:.57):r.size[0]*.8+rng()*(r.size[1]-r.size[0]*.8));
    if(fun){
      if(!price){
        if(strong&&rng()<.88||pair&&rng()<(c==='top'?.5:.28)+.35*r.aggr||draw&&rng()<.1+.15*r.aggr||n===1&&rng()<.03+.4*r.bluff)return raise(size());
        return passive;
      }
      if(strong&&rng()<.12+.32*r.aggr)return raise(g.currentBet*2.2);
      if(strong)return passive;
      // Il croit à sa paire, mais il hésite quand la mise devient énorme.
      if(pair)return f<=(c==='top'?1.35:.85)+2*take&&rng()<(all?(c==='top'?.8:.42):f>.8&&c==='mid'?.7:.97)+take+mood?passive:skip;
      if(draw)return !all&&f<=.9+2*take||f<=.45?passive:skip;
      if(all)return c==='ahigh'&&f<=.3&&rng()<.18?passive:skip;
      const p0=river?(c==='ahigh'?.26:.03):g.street===2?(c==='ahigh'?.3:.12):c==='ahigh'?.5:.33;
      return f<.6+take&&rng()<p0*(1+4*take)+mood?passive:skip;
    }
    const seen=g.players.filter(q=>!q.folded&&p!==q).map(q=>makeSampler({profile:'loose',pre:q.preRole,s:q.sAct},g.board)),eq=simulateEquity(p.hole,g.board,seen,150,rng);
    if(!price){
      if(eq>.64&&rng()<.55+.4*r.aggr||pair&&rng()<.15+.3*r.aggr||n===1&&rng()<r.bluff*(river?1:.8))return raise(size());
      return passive;
    }
    if(eq>.82&&rng()<.2+.4*r.aggr)return raise(g.currentBet*2.7);
    const need=price/(price+pot);
    if(strong||eq+1.1*take+mood>need+(all?.09:.015)||draw&&price<pot*.31||c==='top'&&!all&&rng()<.8)
      return sane138(g,p,{hole:p.hole,board:g.board,street:g.street,toCall:price,stack:p.stack,bet:p.bet,pot,currentBet:g.currentBet,opps:g.players.filter(q=>q!==p&&!q.folded)},passive,eq-.02,null);
    return skip;
  }
  // V13.4 · Un seul petit défaut, ajouté au jeu normal d'un bot. Plus le niveau de la table est haut, plus il est rare.
  // Force par niveau : part des occasions où le bot suit son défaut au lieu de jouer comme les autres.
  const LEAKS13 = {
    station: [.95, .95, .95, .95], peur: [.5, .65, .9, .9], large: [0, .55, .36, .36], serre: [.6, .65, .85, .85],
    bluff: [.75, .55, .8, .95], timide: [.9, .9, .95, .8], abandon: [.85, .6, .95, 1], taille: [1, .2, 1, 1]
  };
  function leak13(g, p, d) {
    const k = g.leak13;
    if (!k || k.seat !== p.seat) return d;
    const L = legal(g, p.seat), r = g.rng, st = g.street, pot = L.pot, price = L.callAmount, hit = r() < LEAKS13[k.id][g.botLevel - 1];
    if (!hit) return d;
    const pass = { type: L.toCall ? 'fold' : 'check' };
    if (!st) {
      const h = handScores(p.hole);
      if (k.id === 'station' && d.type === 'fold' && g.raiseCount === 1 && price <= 4 && h.play >= 3 && L.canCall && r() < .3) return { type: 'call' };
      if (k.id === 'large' && d.type === 'fold' && g.raiseCount <= 1 && price <= 4.5 && h.play >= 1.5 && L.canCall) return { type: 'call' };
      // Un peu plus présent au flop, sinon ce défaut ne se verrait presque jamais.
      if (k.id === 'abandon' && g.botLevel > 2 && d.type === 'fold' && g.raiseCount === 1 && price <= 3 && h.play >= 2 && L.canCall && r() < .2) return { type: 'call' };
      if (k.id === 'serre' && d.type !== 'fold' && d.type !== 'check' && h.str < 10 && !(h.pair && h.hi >= 7)) return pass;
      return d;
    }
    const c = classify(p.hole, g.board, catOf(evaluate(g.board)), boardTopRanks(g.board)), good = c === 'strong' || c === 'top', draw = st < 3 && fastDraw(p.hole, g.board);
    const others = g.players.filter((q) => q !== p && !q.folded).length, led = p.line.some((a) => a[0] === 1 && a[1] === 'bet');
    const f0 = price / Math.max(1, L.eligiblePot - price), jam = price >= .6 * (p.stack + p.bet) || price >= 12 && g.players.some((o) => o !== p && !o.folded && o.stack <= 1e-9 && o.bet >= g.currentBet - 1e-9);
    if (k.id === 'station' && d.type === 'fold' && L.canCall && (good && f0 <= 1.6 || c === 'mid' && (jam ? f0 <= .8 : f0 <= 1.5) || draw && !jam && f0 <= 1.3 || c === 'ahigh' && !jam && f0 <= (st === 3 ? .6 : 1.1) || c === 'air' && st < 3 && !jam && f0 <= (st === 1 ? .7 : .4))) return { type: 'call' };
    if (k.id === 'peur' && L.toCall && d.type !== 'fold' && c !== 'strong' && (c !== 'top' || r() < (f0 <= .42 ? .25 : .6))) return pass;
    if (k.id === 'bluff' && d.type === 'check' && L.canRaise && !good && others < 3 && (c !== 'mid' || r() < .6)) return raiseAct(g, p, (.45 + .35 * r()) * pot);
    if (k.id === 'timide' && d.type === 'raise' && c !== 'strong' && !(c === 'top' && r() < .3)) return L.toCall ? { type: 'call' } : pass;
    if (k.id === 'abandon') {
      if (st === 1 && d.type === 'check' && L.canRaise && others < 3) return raiseAct(g, p, (.35 + .3 * r()) * pot);
      if (st > 1 && led && !good && d.type !== 'fold' && d.type !== 'check') return pass;
    }
    if (k.id === 'taille' && d.type === 'raise' && !L.toCall && L.canRaise) return raiseAct(g, p, (good ? .95 + .3 * r() : .28 + .1 * r()) * pot);
    return d;
  }
  // V13.8 · Le style du joueur, lu dans ses propres décisions. Chaque compteur oublie peu à peu les vieilles mains.
  const STYLE138={v:.25,p:.18,t:.08,f3:.55,j:.06,b:0,f:0,r:0,bl:.3},PRIOR138={v:14,p:14,t:14,f3:7,j:8,b:14,f:12,r:16,bl:5};
  // Références selon le nombre de joueurs : en tête-à-tête, jouer 70 % de ses mains est normal.
  const NORM138={2:[.64,.5,.14],3:[.42,.31,.11],4:[.33,.25,.1],5:[.28,.21,.09],6:[.25,.18,.08],7:[.23,.165,.075],8:[.21,.15,.07]};
  const RAW138=['rv','rp','rb','rf'],HAND138=['v','p','rv','rp','j'];
  const clamp138=(x,a,b)=>Math.max(a,Math.min(b,x));
  const validStyle138=S=>!!S&&typeof S==='object'&&Number.isFinite(S.h)&&S.h>=0&&!!S.k&&typeof S.k==='object'&&Object.keys(S.k).every(n=>(n in STYLE138||RAW138.includes(n))&&Array.isArray(S.k[n])&&S.k[n].length===2&&S.k[n].every(Number.isFinite)&&S.k[n][1]>=0);
  const foldBase138=(f,st)=>.2+.42*f/(f+.6)+(st>1?.05:0);
  function addStyle138(S,list,end){
    if(!validStyle138(S))S={h:0,k:{}};
    if(!Array.isArray(list)||!list.length)return S;
    const K=S.k;S.h=Math.min(100000,S.h+1);
    // Avant le flop, l'oubli suit les mains. Après, il suit les occasions, bien plus rares.
    const add=(n,x)=>{const a=K[n]??=[0,0],q=HAND138.includes(n)?.993:.985;a[0]=a[0]*q+x;a[1]=a[1]*q+1},up=d=>d.action.type==='raise'||d.action.type==='bet';
    const pre=list.filter(d=>!d.street),N=NORM138[clamp138(list[0].n||6,2,8)];
    if(pre.length){
      const v=pre.some(d=>up(d)||d.action.type==='call')?1:0,q=pre.some(up)?1:0;
      add('v',v-N[0]+.25);add('p',q-N[1]+.18);add('rv',v);add('rp',q);
      add('j',pre.some(d=>up(d)&&d.raiseCount<2&&d.action.to>=25&&d.action.to>=.6*(d.stack+d.bet))?1:0);
      const a=pre.find(d=>d.raiseCount===1&&d.toCall>0&&d.canRaise&&d.role!=='opener');if(a)add('t',(up(a)?1:0)-N[2]+.08);
      const b=pre.find(d=>d.raiseCount===2&&d.role==='opener');if(b)add('f3',b.action.type==='fold'?1:0);
    }
    let shown=null;
    for(const d of list)if(d.street){
      const ag=d.role==='opener'||d.role==='aggr',many=Math.max(0,(d.opps?d.opps.length:1)-1);
      if(!d.toCall){if(d.canRaise){add('b',(up(d)?1:0)-(d.street===1?(ag?.62:.28):ag?.42:.32)*(many?many>1?.55:.75:1)-(d.n===2?.05:0));add('rb',up(d)?1:0)}}
      else{
        const f=d.toCall/Math.max(1,d.pot-d.toCall);
        add('f',(d.action.type==='fold'?1:0)-Math.min(.8,foldBase138(f,d.street)+(many?.13+.02*Math.min(3,many):0)));add('rf',d.action.type==='fold'?1:0);
        if(d.canRaise)add('r',(up(d)?1:0)-.1);
      }
      shown=d.street===3?up(d):shown;
    }
    if(end&&end.shown&&shown)add('bl',end.weak?1:0);
    return S;
  }
  function learn138(S,g,seat){
    const p=g.players[seat],shown=!!(g.result&&g.result.showdown&&!p.folded);
    const c=shown&&g.board.length===5?classify(p.hole,g.board,catOf(evaluate(g.board)),boardTopRanks(g.board)):"";
    return addStyle138(S,g.decisions[seat]||[],{shown,weak:c==="air"||c==="ahigh"||c==="draw"});
  }
  // Ce que les bots retiennent : peu de mains, peu de certitudes.
  function readStyle138(S){
    if(!validStyle138(S))return null;
    const o={h:S.h};
    for(const n in STYLE138){const a=S.k[n]||[0,0],k=PRIOR138[n];o[n]=(a[0]+k*STYLE138[n])/(a[1]+k)}
    for(const n of['v','p','t'])o[n]=Math.max(.02,o[n]);
    return o;
  }
  // Premier style du joueur, tiré de ses anciennes statistiques. Elles mélangent toutes les tables : elles comptent peu
  // et ne servent jamais à prévenir d'une fuite.
  function seedStyle138(t){
    const S={h:0,k:{}};if(!t||!(t.n>=20))return S;
    const w=Math.min(12,t.n);S.h=w;
    S.k.v=[w*Math.min(.45,t.v/t.n),w];S.k.p=[w*Math.min(.36,t.p/t.n),w];
    if(t.o>5){const q=Math.min(8,t.o);S.k.t=[q*t.r/t.o,q]}
    return S;
  }
  // Fuites criantes : beaucoup de mains, un écart énorme, une marge d'erreur, et l'accord du coach sur les décisions notées.
  const PROOF138={loose:['open bb vsopen vs3bet','loose'],nit:['open bb vsopen vs3bet','tight'],limp:['open bb vsopen vs3bet','passive loose'],fold:['call river','tight'],call:['call river','loose'],wild:['cbet lead','wild thin'],shy:['cbet lead','passive missbluff']};
  function leaks138(S,list){
    if(!validStyle138(S))return[];
    const out=[],K=S.k,n=k=>K[k]?K[k][1]:0,m=k=>n(k)?K[k][0]/K[k][1]:0,pc=x=>Math.round(100*clamp138(x,0,1));
    const graded=Array.isArray(list)?list.slice(-400):[],end=graded.length?graded[graded.length-1].h:0;
    // Le coach confirme, doute ou contredit. S'il trouve tes choix bons, on ne dit rien.
    const proof=id=>{
      const [a,b]=PROOF138[id].map(x=>x.split(' ')),q=graded.filter(d=>d&&a.includes(d.k)&&d.h>end-300),c=q.length;
      const err=q.filter(d=>d.l==='e'&&b.includes(d.d)).length,e=err+(id==='wild'?0:.3*q.filter(d=>d.l==='a'&&b.includes(d.d)).length);
      if(c<4)return e||!c?1.7:0;
      if(!err&&(id==='fold'||id==='call'||id==='nit'))return 0;
      if(c<12)return e<1?0:e/c>=.2?1:1.5;
      return e/c<(id==='wild'?.1:.07)?0:e>=4&&e/c>=.14?.6:1;
    };
    const put=(id,k,gap,min,need)=>{
      const N=n('r'+k);if(N<min)return;
      const c=proof(id);if(!c)return;
      const q=clamp138(m('r'+k),.1,.9),x=Math.abs(gap)-1.65*Math.sqrt(q*(1-q)/N);
      if(x>need*c)out.push({id,you:pc(m('r'+k)),ref:pc(m('r'+k)-gap),n:Math.round(N),force:x/need/c});
    };
    const v=m('v')-.25,b=m('b'),f=m('f');
    if(v>0)put('loose','v',v,35,.1);else put('nit','v',v,55,.085);
    if(f>0)put('fold','f',f,22,.12);else put('call','f',f,22,.12);
    if(b>0)put('wild','b',b,35,.27);else put('shy','b',b,35,.16);
    if(n('rv')>=35&&m('rv')>.22&&m('rp')<.3*m('rv')-1.4*Math.sqrt(.2/n('rv'))*m('rv')&&proof('limp'))out.push({id:'limp',you:pc(m('rp')/m('rv')),ref:70,n:Math.round(n('rv')),force:1.2});
    if(n('j')>=30&&m('j')>.16)out.push({id:'jam',you:pc(m('j')),ref:2,n:Math.round(n('j')),force:m('j')/.1});
    return out.sort((a,b)=>b.force-a.force);
  }
  // Temps de réflexion : il dépend de la difficulté visible du coup, jamais des cartes du bot.
  function think138(g,seat){
    const p=g.players[seat],L=legal(g,seat),r=Math.random,price=Math.min(L.toCall,p.stack),pot=Math.max(1,L.eligiblePot),k={agressif:.82,gros:.85,loose:.92,serre:1.12}[p.profile.key]||1;
    let ms=430+320*r();
    if(!g.street){if(g.raiseCount)ms+=(g.raiseCount>1?750:260)*r()}
    else ms+=price?250+850*r()*Math.min(1,price/pot):330*r();
    if(price>=.3*(p.stack+p.bet)&&price>4)ms+=650+900*r();
    if(r()<.07)ms+=600*r();
    return Math.round(Math.min(2700,ms*k));
  }
  // Bon s'adapte à moitié et plus tard. Expert s'adapte vite et en entier.
  function lens138(g,seat){
    const lv=g.botLevel;if(lv<3||g.humans.indexOf(seat)<0)return null;
    const S=g.styles&&g.styles[seat]||(seat===0?g.heroStyle:null);if(!S)return null;
    const s=readStyle138(S);if(!s||s.h<(lv===4?6:10))return null;
    const w=(lv===4?1:.65)*(g.leak13?.5:1)*clamp138(s.h/(lv===4?20:30),.35,1),z=x=>clamp138(x*w,-1,1);
    return{w,open:clamp138(Math.pow(s.p/STYLE138.p,w),.45,3),play:clamp138(Math.pow(s.v/STYLE138.v,w),.45,3),
      three:clamp138(Math.pow(s.t/STYLE138.t,w),.5,5),jam:STYLE138.j+(s.j-STYLE138.j)*w,
      give:z((s.f3-STYLE138.f3)/.3),bet:z(s.b/.28+(s.bl-STYLE138.bl)/.7),fold:z(s.f/.26),raise:z(s.r/.2)};
  }
  // Les actions du joueur ne veulent pas dire la même chose selon son style.
  const tiltUp138=(p,x)=>x>0?p+(1-p)*.75*x:x<0?Math.pow(p,1-1.1*x):p;
  const tiltGo138=(p,x)=>x>0?Math.pow(p,1+1.2*x):x<0?p+(1-p)*.7*-x:p;
  function view138(g,p){
    const d=snapshot(g,p.seat);d.pot=d.eligiblePot;d.toCall=Math.min(d.toCall,d.stack);
    d.opps.forEach(o=>{const s=lens138(g,o.seat);if(s)o.st=s});
    return d;
  }
  // Place de la main dans tout ce que ce joueur pourrait avoir : il défend assez pour ne pas se faire voler le pot.
  function rank138(d){
    const r=range13({profile:'regulier',pre:d.role,line:d.line,pos:d.pos,posIdx:d.posIdx,stack:d.stack,bet:0,total:d.total},{...d,hole:[]},d.n===2?'m2':'m');
    const v=boardView10(d.board),q=Math.min(...d.hole)*52+Math.max(...d.hole),me=v.idx[q]+(d.street<3&&v.draw[q]?.2:0);
    let lo=0,s=0,z=0;
    r.hands.forEach((h,i)=>{const w=r.cdf[i]-z;z=r.cdf[i];if(!w)return;const x=v.idx[h]+(d.street<3&&v.draw[h]?.2:0);s+=w;if(x<me-1e-9)lo+=w;else if(x<me+1e-9)lo+=w/2});
    return s?lo/s:.5;
  }
  function duty138(d,opp){
    const f=d.toCall/Math.max(1,d.pot-d.toCall),x=f/(1+f)*(d.street<3?.94:1),cut=d.opps.length>1?Math.sqrt(x):x,s=opp&&opp.st;
    return rank138(d)-cut+(s?s.bet>0?.3*s.bet:.22*s.bet:0);
  }
  const LOOK138={loose:.9,gros:.6,agressif:.4,passif:-.35,serre:-.95};
  const TAKE138={passif:-.03,regulier:0,agressif:.02,loose:.09,serre:-.07,gros:.03,humain:0},OPEN138={passif:.65,regulier:1,agressif:1.15,loose:1.3,serre:.6,gros:1.2,humain:1};
  // Avant le flop, face à une relance : chances contre les mains probables du relanceur, comparées au prix.
  function pre138(g,p,o){
    const rng=g.rng,pr=p.profile,L=legal(g,p.seat),d=view138(g,p),lv=g.botLevel,cls=CLASS13[Math.min(...d.hole)*52+Math.max(...d.hole)];
    const opp=d.opps.find(x=>x.bet>=d.currentBet-1e-9)||d.opps[0],s=opp.st,h=handScores(d.hole),rr=d.raiseCount,per=pr.key;
    const price=d.toCall,need=price/(price+d.pot),total=d.stack+d.bet,big=d.currentBet>=20&&(opp.stack<=1e-9||d.currentBet>=.45*(opp.stack+opp.bet));
    const wide=OPEN138[opp.profile]||1;
    let x;
    if(big&&rr<2)x=s?Math.max(.045,s.jam):.055*wide;
    else if(rr===1){const c=d.n===2?null:chartOpen(opp.pos,d.n);x=(c?shareOf(c.r):d.n===2?.62:.25)*(s?s.open:wide)*Math.pow(clamp138(3/d.currentBet,.3,1.1),.55)}
    else if(rr===2)x=(d.n===2?.13:.085)*(s?s.three:wide)*(big?.7:1);
    else x=.032*(s?clamp138(s.three,.7,3):wide);
    x=clamp138(x,.028,1);
    const more=d.opps.filter(q=>q!==opp&&(q.bet>=d.currentBet-1e-9||q.stack<=1e-9)).length,e0=eqTop13(x,cls);
    // Un tapis déjà payé : il faut battre deux mains, pas une. Les chances fondent.
    const crowd=more&&(big||price>=.25*total),e=crowd?Math.pow(e0,1+.85*Math.min(3,more)):e0-.05*more;
    const ip=postflopRank(d.posIdx,d.n)>postflopRank(opp.posIdx,d.n),allin=price>=d.stack-1e-9||opp.stack<=1e-9;
    const real=allin?1:(ip?.96:.84)+(h.suited?.05:0)+(h.pair&&price<=.07*d.stack?.1:0)+(!h.pair&&h.hi-h.lo<=2&&h.suited?.05:0);
    const noise=(rng()-.5)*(lv===4?.012:.035),take=TAKE138[per]*(lv===4?.35:1)*(allin?.4:.75);
    const edge=e*Math.min(1.05,real)-need-(allin?.012:rr===1?(d.pos==='BB'?.045:.085):.025)+take+noise,call={type:'call'},pass={type:'fold'};
    if(d.canRaise&&!allin){
      const cut=rr===1?.585:rr===2?.6:.57,ag=pr.aggr,late=['CO','BTN','SB'].includes(opp.pos);
      const monster=h.pair&&h.hi>=11;
      const size=()=>{const t=d.currentBet*(rr===1?(ip?3:3.8)+more:ip?2.25:2.5);return t>.36*total||rr>2?total:t};
      if(monster&&(rr>1||rng()<.93)||e>cut&&rng()<(e>cut+.06?.92:.35+.6*ag))return raiseAct(g,p,size());
      // V13.9 · As-Roi fait partie des vraies mains de 4-bet, comme les Dames.
      if(rr===2&&h.hi===12&&h.lo===11&&d.currentBet<=.2*total&&rng()<(h.suited?.7:.55)*Math.min(1.15,.55+.6*ag))return raiseAct(g,p,size());
      // Relances d'attaque : un peu plus souvent contre quelqu'un qui abandonne ou qui ouvre trop.
      const soft=s?1+1.6*Math.max(0,s.give)+.8*Math.max(0,s.open-1)-.8*Math.max(0,-s.give):1,fine=h.suited&&(h.hi===12&&h.lo<=3||h.hi-h.lo===1&&h.lo>=3&&h.hi<=9);
      if(rr===1&&d.currentBet<=5&&(fine||p.pressMode&&h.play>=6)&&rng()<(late?.28:.12)*ag*soft)return raiseAct(g,p,size());
      if(rr===2&&d.role==='opener'&&h.hi===12&&h.lo<=3&&h.suited&&d.currentBet<=.14*total&&rng()<.3*ag*soft*(s?clamp138(s.three/1.4,.6,2):1))return raiseAct(g,p,size());
    }
    // Deux As ou deux Rois ne se couchent jamais avant le flop.
    return edge>0||h.pair&&h.hi>=11?call:pass;
  }
  const cheap138=(d,c)=>d.toCall>0&&d.toCall/(d.pot+d.toCall)<.05&&c!=='air'&&c!=='ahigh';
  function easy138(g,p){
    const a=casual10(g,p);if(!g.street||a.type!=='fold')return a;
    const L=legal(g,p.seat),c=classify(p.hole,g.board,catOf(evaluate(g.board)),boardTopRanks(g.board));
    return cheap138({toCall:Math.min(L.toCall,p.stack),pot:L.eligiblePot},c)?{type:'call'}:a;
  }
  // Garde-fou commun : un vrai joueur ne suit pas la dernière mise, ni un tapis, avec rien.
  function sane138(g,p,d,a,eq,s){
    if(!d.street||a.type!=='call'&&a.type!=='fold')return a;
    const c=classify(d.hole,d.board,catOf(evaluate(d.board)),boardTopRanks(d.board));
    // Avec une paire, personne ne se couche pour des miettes.
    if(a.type==='fold')return cheap138(d,c)?{type:'call'}:a;
    const all=d.toCall>=d.stack-1e-9||d.toCall>=.5*(d.stack+d.bet)||d.opps.some(o=>o.stack<=1e-9&&o.bet>=d.currentBet-1e-9)&&d.toCall>=12;
    if(d.street<3&&!all||c!=='air'&&c!=='ahigh'&&!(c==='draw'&&all))return a;
    const need=d.toCall/(d.pot+d.toCall),wild=s?Math.max(0,s.bet):0;
    if(c==='draw')return eq>=need-.03?a:{type:'fold'};
    if(c==='air')return !all&&eq>need+.16?a:{type:'fold'};
    // Hauteur As : possible contre quelqu'un qui bluffe beaucoup, ou contre une petite mise. Rare sinon.
    const duel=g.players.length===2?1.5:1,p0=all?wild>.35?.35*wild:need<.17?.2:.02:duel*(wild>.2?.65:need<.24?.5:.22);
    return eq>need+(all?.03:0)&&g.rng()<p0?a:{type:'fold'};
  }
  // Niveau Bon, après le flop : il se souvient de tout le coup, de la taille des mises et du style du joueur.
  function good138(g,p){
    const x={},a=play138(g,p,x);return sane138(g,p,x.d,a,x.eq,x.s);
  }
  function play138(g,p,out){
    const rng=g.rng,pr=p.profile,d=out.d=view138(g,p),L=legal(g,p.seat),n=d.opps.length,st=g.street,key=d.n===2?'m2':'m';
    const R=d.opps.map(o=>range13(o,d,key)),eq=simulateEquity(d.hole,d.board,R.map(r=>(used,rg)=>{const q=draw13(r,used,rg);return[(q/52)|0,q%52]}),240,rng);
    out.eq=eq;
    const pot=d.pot,cost=d.toCall,draws=st<3?computeOuts(d.hole,d.board).count:0,whale=pr.key==='gros';
    const eb=Math.min(d.stack,Math.max(...d.opps.map(o=>o.stack+o.bet))),spr=eb/Math.max(1,pot),cover=d.stack>=eb-1e-9;
    const ss=d.opps.map(o=>o.st).filter(Boolean),avg=k=>ss.length?ss.reduce((a,s)=>a+s[k],0)/n:0,fold=avg('fold'),ag=d.role==='opener'||d.role==='aggr';
    const frac=()=>rngRange(rng,pr.size),mood=p.mood||0,bluff=pr.bluff*(1+(fold>0?1.5*fold:.85*fold))*(1+.5*mood);
    if(!cost){
      if(!L.canRaise)return{type:'check'};
      const trap=ss.some(s=>s.bet>.25)&&n===1&&!ag;
      if(eq>.9&&st<3&&n===1&&rng()<(trap?.5:.2))return{type:'check'};
      if(p.pressMode&&p.pressCount<2&&cover&&n<=2&&eq>=.22&&eq<.72&&rng()<.55){p.pressCount++;return raiseAct(g,p,rngRange(rng,[.9,1.4])*pot)}
      if(whale&&eq>=.75&&cover&&rng()<.7)return raiseAct(g,p,rngRange(rng,[.8,1.2])*pot);
      if(st===1&&ag&&eq>=.28&&rng()<(n===1?.45:.18)+.2*pr.aggr+(fold>0?.25*fold:.2*fold*(eq<.5?1:0)))return raiseAct(g,p,rngRange(rng,[.33,.6])*pot);
      const val=pr.valueThr+.02+.035*(n-1)-(fold<0?.07*-fold:0);
      if(eq>=val&&rng()<.62+.33*pr.aggr){let f=frac();if(eq>.85)f=Math.min(1.1,f+.15*rng()+(fold<0?.2*-fold:0));else if(eq<.7&&rng()<.6)f=Math.max(.33,f-.1);return raiseAct(g,p,f*pot)}
      if(draws>=8&&st<3&&rng()<bluff*2+.15*pr.aggr)return raiseAct(g,p,Math.max(.4,frac()*.85)*pot);
      if(eq<.32&&n===1&&st>=2&&rng()<bluff*(st===3?1.55:1.2))return raiseAct(g,p,frac()*pot);
      return{type:'check'};
    }
    const opp=d.opps.find(o=>o.bet>=d.currentBet-1e-9),need=cost/(pot+cost),duty=duty138(d,opp),price=cost/Math.max(1,pot-cost),s=out.s=opp&&opp.st;
    if(L.canRaise&&spr>.3){
      const hit=pr.raiseThr-.1+(s?-.08*s.bet:0);
      if(eq>=hit&&rng()<.3+.55*pr.aggr)return raiseAct(g,p,g.currentBet+(pot+cost)*(.6+.3*rng()));
      if(draws>=8&&st<3&&eq>=.33&&rng()<pr.aggr*.3*(1+.8*fold))return raiseAct(g,p,g.currentBet+(pot+cost)*.65);
      if(eq<.24&&n===1&&st<3&&price<.8&&rng()<bluff*.22)return raiseAct(g,p,g.currentBet+(pot+cost)*.7);
    }
    const all=cost>=d.stack-1e-9||cost>=.6*(d.stack+d.bet),take=TAKE138[pr.key]*(all?.5:1)+.05*mood+(p.foldBias?-p.foldBias*.6:0),wob=(rng()-.5)*.05;
    const real=st===3||all?1:.93+(draws>=8?.12:draws>=4?.05:0);
    if(eq*real+take*.7+wob>need+(st===3&&d.n>2?.035:.015))return{type:'call'};
    if(duty+take+wob*1.6>(all?.1:st===3?d.n===2?-.02:.1:.03)&&eq>need*(all?.8:st===3?d.n===2?.45:.7:.5))return{type:'call'};
    return{type:'fold'};
  }
  function open138(g,p){
    // Le joueur en grosse blinde abandonne trop ? On ouvre un peu plus. Il se défend trop ? Un peu moins.
    const s=lens138(g,g.bbSeat),late=['CO','BTN','SB'].includes(p.pos);
    return s&&late&&!g.limpers&&g.bbSeat!==p.seat?clamp138(1.4*(1-s.play),-1.4,1.6):0;
  }
  // V13.9 · Celui qui a relancé (ou misé au tour d'avant) parle après : on le laisse parler, sauf rare exception.
  function lead139(d){
    if(!d.street||d.toCall||d.bet)return false;
    const hit=(l,s)=>(l||[]).filter(a=>a[0]===s&&(a[1]==='bet'||a[1]==='raise')).length;
    let foe;
    if(d.street===1)foe=d.opps.find(o=>o.pre==='aggr')||(d.role==='aggr'?null:d.opps.find(o=>o.pre==='opener'));
    else{const s=d.street-1,m=hit(d.line,s),o=d.opps.map(o=>[hit(o.line,s),o]).sort((a,b)=>b[0]-a[0])[0];foe=o&&o[0]>m?o[1]:o&&o[0]&&o[0]===m&&postflopRank(o[1].posIdx,d.n)<postflopRank(d.posIdx,d.n)?o[1]:null}
    return !!foe&&foe.stack>1e-9&&postflopRank(foe.posIdx,d.n)>postflopRank(d.posIdx,d.n);
  }
  function wait139(g,p){
    if(g.botLevel<3||!g.street||!legal(g,p.seat).canCheck||!lead139(view138(g,p)))return false;
    return g.rng()>({agressif:.2,loose:.16,passif:.08,serre:.08}[p.profile.key]??.12);
  }
  function botDecide(g, seat) {
    const p = g.players[seat];
    const d = leak13(g, p, wait139(g,p) ? { type: 'check' } : g.botLevel===4 ? (g.street?expertPost13(g,p):expertPre10(g,p))
      : g.botLevel<=2 ? easy138(g,p) : g.street ? good138(g,p) : g.raiseCount ? pre138(g,p) : botPre(g,p));
    if (g.botLevel>=3 && g.street && g.street<3 && d.type === 'raise' && legal(g, seat).toCall && legal(g, seat).canCall) {
      const mine=evaluate(p.hole.concat(g.board)),c=catOf(mine),pair=c===1||c===2&&catOf(evaluate(g.board))===1;
      if(pair&&!fastDraw(p.hole,g.board)&&g.players.filter(q=>!q.folded).length>1&&legal(g,seat).toCall<.5*p.stack&&g.rng()>.22)return { type: 'call' };
    }
    if (d.type === 'check' && !legal(g, seat).canCheck) return { type: 'call' };
    if (d.type === 'call' && !legal(g, seat).canCall) return { type: 'check' };
    return d;
  }

  function fracText(x) { return Math.round(x * 100) + ' % du pot'; }

  function didText(d) {
    const a = d.action;
    if (a.type === 'fold') return "Tu t'es couché";
    if (a.type === 'check') return 'Tu as checké';
    if (a.type === 'call') return 'Tu as payé ' + fmt(a.delta) + ' bb' + (a.allIn ? ' (tapis)' : '');
    if (d.currentBet === 0) return 'Tu as misé ' + fmt(a.to) + ' bb (' + fracText(a.to / d.pot) + ')' + (a.allIn ? ', tapis' : '');
    return 'Tu as relancé à ' + fmt(a.to) + ' bb' + (a.allIn ? ' (tapis)' : '');
  }

  function situationText(d) {
    return STREET_FR[d.street] + ' · ' + d.pos + ' · pot ' + fmt(d.pot) + ' bb · à payer ' + fmt(d.toCall) + ' bb';
  }

  function rIdx(ch) { return RANK_CHARS.indexOf(ch); }
  function clsKey(hi, lo, s) { return hi === lo ? RANK_CHARS[hi] + RANK_CHARS[hi] : RANK_CHARS[hi] + RANK_CHARS[lo] + (s ? 's' : 'o'); }
  function parseRange(str) {
    const set = new Set();
    (str || '').split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => {
      let m;
      if ((m = /^([2-9TJQKA])\1(\+)?$/.exec(t))) {
        const r = rIdx(m[1]);
        for (let x = r; x <= (m[2] ? 12 : r); x++) set.add(clsKey(x, x));
      } else if ((m = /^([2-9TJQKA])\1-([2-9TJQKA])\2$/.exec(t))) {
        let a = rIdx(m[1]), b = rIdx(m[2]);
        if (a > b) { const z = a; a = b; b = z; }
        for (let x = a; x <= b; x++) set.add(clsKey(x, x));
      } else if ((m = /^([2-9TJQKA])([2-9TJQKA])([so])-([2-9TJQKA])([2-9TJQKA])([so])$/.exec(t))) {
        const h = rIdx(m[1]);
        let a = rIdx(m[2]), b = rIdx(m[5]);
        if (a > b) { const z = a; a = b; b = z; }
        for (let x = a; x <= b; x++) set.add(clsKey(h, x, m[3] === 's'));
      } else if ((m = /^([2-9TJQKA])([2-9TJQKA])([so])?(\+)?$/.exec(t))) {
        const h = rIdx(m[1]), l = rIdx(m[2]);
        const kinds = m[3] ? [m[3]] : ['s', 'o'];
        const top = m[4] ? h - 1 : l;
        for (let x = l; x <= top; x++) kinds.forEach((k) => set.add(clsKey(h, x, k === 's')));
      }
    });
    return set;
  }
  function combosOf(c) { return c.length === 2 ? 6 : c[2] === 's' ? 4 : 12; }
  function shareOf(set) { let n = 0; set.forEach((c) => { n += combosOf(c); }); return n / 1326; }
  function rg(r, e) { const R = parseRange(r), E = parseRange(e); E.forEach((c) => { if (R.has(c)) E.delete(c); }); return { r: R, e: E, txt: r, etxt: e }; }

  const CH = {
    open: {
      7: rg('66+,A9s+,KTs+,QTs+,JTs,AJo+,KQo', '55,A8s,A5s,K9s,T9s,ATo'),
      6: rg('55+,A8s+,A5s,K9s+,Q9s+,J9s+,T9s,AJo+,KQo', '44,A7s,A4s,98s,ATo,KJo'),
      5: rg('55+,A2s+,K9s+,Q9s+,J9s+,T9s,98s,ATo+,KJo+', '44,33,22,K8s,87s,76s,QJo,KTo'),
      4: rg('33+,A2s+,K8s+,Q9s+,J9s+,T8s+,98s,87s,76s,ATo+,KTo+,QJo', '22,K7s,Q8s,65s,A9o,QTo,JTo'),
      3: rg('22+,A2s+,K5s+,Q8s+,J8s+,T8s+,97s+,86s+,76s,65s,54s,A8o+,KTo+,QTo+,JTo', 'K4s,Q7s,J7s,75s,64s,A7o,A5o,K9o,T9o'),
      2: rg('22+,A2s+,K2s+,Q4s+,J6s+,T6s+,96s+,85s+,74s+,64s+,53s+,43s,A2o+,K8o+,Q9o+,J9o+,T8o+,98o', 'Q3s,J5s,T5s,95s,84s,63s,K7o,Q8o,J8o,97o,87o'),
      SB: rg('22+,A2s+,K3s+,Q5s+,J7s+,T7s+,96s+,86s+,75s+,64s+,54s,A4o+,K9o+,Q9o+,J9o+,T9o', 'K2s,Q4s,J6s,T6s,85s,53s,A2o,A3o,K8o,Q8o,98o')
    },
    ipEarly: { raise: rg('QQ+,AKs,AKo', 'JJ,AQs,A5s,A4s,KQs'), call: rg('66-JJ,AQs,AJs,ATs,KQs,KJs,QJs,JTs,T9s,AQo', '55,44,98s,KTs,AJo,KQo') },
    ipLate: { raise: rg('TT+,ATs+,KJs+,AQo+,KQo,A5s-A3s', '99,88,A9s,A2s,KTs,K9s,QJs,QTs,JTs,T9s,AJo,KJo,76s,65s,54s'), call: rg('22-99,A2s-ATs,KTs+,QTs+,J9s+,T9s,98s,87s,76s,AJo,KQo', 'K9s,Q9s,T8s,97s,65s,ATo,KJo,QJo') },
    sbEarly: { raise: rg('JJ+,AKs,AKo,AQs,A5s', 'TT,KQs,AJs,A4s'), call: rg('', 'JJ,TT,99,AJs,KQs') },
    sbLate: { raise: rg('99+,ATs+,KJs+,QJs,AJo+,KQo,A5s-A2s', '88,77,A9s,KTs,QTs,JTs,T9s,ATo,KJo'), call: rg('', '88,77,66,A9s,KTs,QTs,JTs,T9s,98s') },
    bbEarly: { raise: rg('QQ+,AKs,AKo,A5s', 'JJ,AQs,KQs,A4s'), call: rg('22-JJ,A2s-AQs,K8s+,Q9s+,J9s+,T8s+,97s+,86s+,75s+,65s,54s,ATo+,KTo+,QTo+,JTo', 'K7s,Q8s,J8s,64s,A9o,K9o') },
    bbLate: { raise: rg('TT+,ATs+,KJs+,QJs,AQo+,KQo,A5s-A3s,76s,65s', '99,88,A9s,A2s,KTs,K9s,QTs,JTs,T9s,98s,87s,54s,AJo,ATo,KJo'), call: rg('22+,A2s+,K2s+,Q4s+,J6s+,T6s+,95s+,85s+,74s+,63s+,53s+,43s,A2o+,K7o+,Q8o+,J8o+,T8o+,97o+,87o,76o', 'Q2s,Q3s,J5s,T5s,84s,73s,52s,K5o,K6o,Q7o,J7o,96o,86o,65o') },
    squeeze: { raise: rg('QQ+,AKs,AKo,AQs', 'JJ,TT,AJs,KQs,A5s,A4s,AQo'), call: rg('22-JJ,AJs,ATs,KQs,KJs,QJs,JTs,T9s,98s,87s,76s', '65s,A9s,KTs,QTs,AQo') },
    bbSqueeze: { raise: rg('QQ+,AKs,AKo,AQs', 'JJ,TT,AJs,KQs,A5s,A4s,AQo'), call: rg('22+,A2s+,K6s+,Q8s+,J8s+,T7s+,96s+,85s+,75s+,64s+,54s,ATo+,KTo+,QTo+,JTo', 'K5s,Q7s,53s,A9o,K9o,T9o') },
    vs3Btn: { raise: rg('QQ+,AKs,AKo,A5s,A4s', 'JJ,AQs,KQs,A3s'), call: rg('22-JJ,A9s-AQs,KTs+,QTs+,J9s+,T9s,98s,87s,AQo,AJo,KQo', '66,55,44,A8s,A7s,K9s,Q9s,T8s,76s,65s,ATo,KJo,QJo') },
    bbVsSb: { raise: rg('TT+,ATs+,KJs+,QJs,AQo+,KQo,A5s-A3s,76s,65s', '99,88,A9s,A2s,KTs,K9s,QTs,JTs,T9s,98s,87s,54s,AJo,ATo,KJo'), call: rg('22+,A2s+,K2s+,Q2s+,J4s+,T5s+,95s+,84s+,74s+,63s+,53s+,43s,A2o+,K5o+,Q7o+,J7o+,T7o+,97o+,86o+,76o', 'J2s,J3s,T2s-T4s,94s,93s,92s,83s,82s,73s,72s,62s,52s,42s,32s,K2o-K4o,Q5o,Q6o,J6o,T6o,96o,85o,75o,65o,54o') },
    bbVsSbLimp: { raise: rg('55+,A2s+,K7s+,Q8s+,J8s+,T8s+,97s+,87s,76s,A7o+,K9o+,QTo+,JTo', 'K5s,K6s,Q6s,Q7s,J7s,96s,86s,65s,A5o,A6o,K8o,Q9o,T9o'), call: null },
    vs3Oop: { raise: rg('QQ+,AKs,AKo', 'JJ,A5s,A4s,AQs'), call: rg('99-JJ,AQs,AJs,KQs', '88,77,ATs,A5s,KJs,KTs,QJs,JTs,AQo') },
    vs3Duel: { raise: rg('QQ+,AKs,AKo', 'JJ,TT,AQs,A5s,A4s'), call: rg('77-JJ,A8s-AQs,K7s+,Q9s+,J9s+,T9s,98s,87s,AQo,AJo,KQo', '22-66,A2s-A7s,K5s,K6s,Q8s,J8s,T8s,97s,86s,76s,65s,54s,A9o,ATo,KTo,KJo,QTo,QJo,JTo') },
    vs3Ip: { raise: rg('QQ+,AKs,AKo,A5s', 'JJ,A4s,AQs,KQs'), call: rg('77-JJ,AQs,AJs,ATs,KQs,KJs,QJs,JTs,T9s,98s,AQo', '66,55,A9s,KTs,87s,76s,AJo,KQo') },
    cold3: { raise: rg('QQ+,AKs,AKo', 'JJ,AQs'), call: rg('JJ,TT,AQs', '99,AJs,KQs,AKo') },
    vs4: { raise: rg('QQ+,AKs,AKo', 'JJ'), call: rg('', 'JJ,TT,AQs') },
    bbIso: { raise: rg('99+,ATs+,KJs+,AJo+,KQo', '88,77,A9s,KTs,QJs,ATo,KJo'), call: null },
    overlimp: rg('22+,A2s+,K9s+,QTs+,J9s+,T8s+,97s+,86s+,75s+,65s,54s', 'K8s,Q9s,64s,53s')
  };

  const SB139 = rg(CH.open.SB.txt, CH.open.SB.etxt + ',Q2s,Q3s,J5s,T5s,95s,74s,63s,43s,K3o,K4o,K5o,K6o,K7o,Q7o,J8o,T8o,97o,87o');
  function openKey(pos, n) {
    if (pos === 'SB') return 'SB';
    const b = behindOf(pos, n);
    return Math.max(2, Math.min(7, b));
  }
  function chartOpen(pos, n) { return CH.open[openKey(pos, n || 6)]; }
  function isEarlyPos(pos, n) { return pos !== 'SB' && pos !== 'BB' && pos !== 'BTN' && behindOf(pos, n || 6) >= 4; }
  function chartVsOpen(pos, openerPos, n, toCall) {
    const early = isEarlyPos(openerPos, n);
    if (pos === 'BB') return (early || toCall > 3.5) ? CH.bbEarly : openerPos === 'SB' ? CH.bbVsSb : CH.bbLate;
    if (pos === 'SB') return early ? CH.sbEarly : CH.sbLate;
    return early ? CH.ipEarly : CH.ipLate;
  }
  function lean139(C, ok) { const r = new Set(), e = new Set(C.e); C.r.forEach((c) => (ok(RANK_CHARS.indexOf(c[0]), RANK_CHARS.indexOf(c[1]), c[2] === 's') ? r : e).add(c)); return { ...C, r, e }; }
  function chartVs3bet(ip, pos, aggrPos) { return ip && pos === 'BTN' && (aggrPos === 'SB' || aggrPos === 'BB') ? CH.vs3Btn : ip ? CH.vs3Ip : CH.vs3Oop; }
  function rangeLabel(R) { return R.txt + (R.etxt ? ' (limite : ' + R.etxt + ')' : ''); }

  // Ranges pédagogiques du duel, à tapis profonds.
  const duel996={
    button:rg('22+,A2s+,K2s+,Q2s+,J3s+,T5s+,95s+,85s+,74s+,64s+,53s+,43s,A2o+,K2o+,Q5o+,J7o+,T7o+,97o+,87o,76o','Q2o+,J5o+,T6o,96o,86o,75o,65o'),
    complete:rg('Q2o+,J3o+,T5o+,95o+,85o+,74o+,64o+,54o,J2s,T2s+,92s+,82s+,72s+,62s+,52s+,42s+,32s','J2o,T3o,T4o,94o,84o,73o,63o,53o,43o'),
    defend:rg('22+,A2s+,K2s+,Q2s+,J2s+,T4s+,95s+,84s+,74s+,63s+,53s+,43s,A2o+,K3o+,Q6o+,J7o+,T7o+,97o+,87o,76o','K2o,Q2o-Q5o,J5o,J6o,T6o,96o,86o,85o,75o,65o,54o,T2s,T3s,93s,94s,82s,83s,73s,62s,52s,42s,32s'),
    three:rg('99+,ATs+,KTs+,QJs,AJo+,KQo,A2s-A5s', '88,77,A6s-A9s,K9s,Q9s,QTs,J9s,JTs,T9s,98s,87s,76s,65s,54s,ATo,KJo,QJo'),
    limped:rg('22-JJ,A2s+,K2s+,Q2s+,J2s+,T3s+,94s+,84s+,74s+,63s+,53s+,43s,A2o+,K5o+,Q8o+,J8o+,T8o+,98o,87o','T2s,92s,93s,82s,83s,72s,73s,62s,52s,42s,32s,K2o-K4o,Q5o-Q7o,J6o,J7o,T6o,T7o,96o,97o,86o,76o,75o,65o,54o'),
    isolate:rg('55+,A5s+,K8s+,Q9s+,J9s+,T9s,A8o+,KTo+,QTo+,JTo','22+,A2s+,K5s+,Q8s,J8s,T8s,98s,87s,76s,A5o+,K9o')
  };
  // Mains limites en plus quand le prix est bon : payer ou se coucher se défendent.
  const ALL13=(()=>{const r='23456789TJQKA',o=[];for(let i=12;i>=0;i--)for(let j=i;j>=0;j--)o.push(...(i===j?[r[i]+r[j]]:[r[i]+r[j]+'s',r[i]+r[j]+'o']));return o})();
  const wide13=(C,ok)=>({...C,e:new Set([...C.e,...ALL13.filter(c=>{if(C.r.has(c))return false;const hi=RANK_CHARS.indexOf(c[0]),lo=RANK_CHARS.indexOf(c[1]);return ok(hi,lo,c[2]==='s')})])});
  function preSpot(d) {
    if(d.n===2){
      if(!d.raiseCount)return d.pos==='SB'?
        {kind:'open',raise:duel996.button,call:duel996.complete,limp:true,raiseWord:'ouvrir au bouton',ctx:'Un seul adversaire à passer. Tu auras la position après le flop.'}:
        {kind:'bbiso',raise:duel996.isolate,call:null,free:true,raiseWord:'relancer la petite blinde',ctx:'Le bouton a complété. Tu peux voir le flop gratuitement.'};
      if(d.raiseCount===1&&d.currentBet<=3&&d.pos==='BB')return {kind:'vsopen',raise:duel996.three,call:d.currentBet<=2.2?wide13({...duel996.defend,r:new Set([...duel996.defend.r,...duel996.defend.e])},(hi,lo,su)=>su||hi-lo<=3||hi>=8&&lo>=2):d.currentBet>2.7?lean139(duel996.defend,(hi,lo,su)=>su?hi>=10||hi-lo<=4:hi>=12||hi===11&&lo>=4||lo>=6):duel996.defend,raiseWord:'surrelancer',ctx:'Contre une petite ouverture du bouton, tu peux défendre davantage de mains.'};
    }
    const pos = d.pos, n = d.n || 6;
    const opps = d.opps || [];
    const myRank = postflopRank(d.posIdx, n);
    const ipVs = (o) => o && o.posIdx != null ? myRank > postflopRank(o.posIdx, n) : pos === 'BTN';
    if (d.raiseCount === 0) {
      if (pos === 'BB') {
        const sbOnly = d.limpers === 1 && !opps.some((o) => o.pre === 'limper');
        if (sbOnly) return { kind: 'bbiso', sbOnly: true, raise: CH.bbVsSbLimp.raise, call: null, free: true, raiseWord: 'relancer contre le limp de la small blind', ctx: 'La small blind a complété : tu joueras en position, donc tu peux relancer assez large (environ 3 à 4 bb) et checker le reste gratuitement.' };
        return { kind: 'bbiso', raise: CH.bbIso.raise, call: null, free: true, raiseWord: 'relancer pour isoler les limpers', ctx: 'Des joueurs ont limpé jusqu\'à toi : tu relances tes mains fortes et tu checkes le reste.' };
      }
      const o = pos === 'SB' && !d.limpers ? SB139 : chartOpen(pos, n);
      if (d.limpers > 0) return { kind: 'iso', raise: o, call: CH.overlimp, limp: true, raiseWord: 'relancer pour isoler (3 à 4 bb + 1 bb par limper)', ctx: d.limpers + ' joueur' + (d.limpers > 1 ? 's ont' : ' a') + ' limpé : on relance pour isoler avec la range d\'ouverture de ' + pos + ', et on peut suivre avec des petites paires et des connecteurs assortis.' };
      return { kind: 'open', raise: o, call: null, limp: true, raiseWord: 'ouvrir en relançant', ctx: 'Depuis ' + pos + ', on ouvre environ ' + pct(shareOf(o.r)) + ' des mains' + (pos === 'SB' ? ', face à la seule big blind' : behindOf(pos, n) >= 5 ? ' : beaucoup de joueurs parlent encore après toi' : pos === 'BTN' ? ' : seules les blindes restent, et tu joueras en position' : '') + '.' };
    }
    if(d.n===2&&d.raiseCount===1&&d.pos==='SB'){
      const c=d.currentBet<=3.2?{raise:duel996.three,call:duel996.limped}:d.currentBet<=4.2?{raise:CH.ipLate.raise,call:lean139(duel996.limped,(hi,lo,su)=>hi===lo||su&&(hi>=9||hi-lo<=2)||hi===12&&lo>=5||lo>=8)}:CH.ipEarly;
      return {kind:'vsopen',raise:c.raise,call:c.call,near:d.currentBet<=4?(hi,lo,su)=>su&&(hi>=10||hi===9&&lo>=4||hi-lo<=2&&lo>=2)||hi===12||hi===11&&lo>=5||hi>=9&&lo>=7||hi===8&&lo===7:null,raiseWord:'surrelancer',ctx:'La grosse blinde relance après que tu as complété. Tu auras la position après le flop.'};
    }
    if (d.raiseCount === 1) {
      const callers = opps.filter((o) => o.pre === 'caller').length;
      const opener = opps.find((o) => o.pre === 'opener');
      const op = d.openerPos || (opener && opener.pos) || 'CO';
      if (callers > 0 && d.role !== 'limper') {
        const c = pos === 'BB' ? CH.bbSqueeze : CH.squeeze, price = d.toCall / (d.pot + d.toCall), late = pos === 'BTN' || pos === 'CO';
        const call = pos === 'BB' ? (price <= .15 ? wide13(c.call, (hi, lo, su) => su || hi - lo <= 3 || hi >= 11 || hi === 10 && lo >= 4) : price <= .23 ? wide13(c.call, (hi, lo, su) => su || hi === 12 || hi === 11 && lo >= 6 || lo >= 8 || hi === 10 && lo >= 6 || hi - lo <= 2 && lo >= 4 || hi - lo === 3 && lo >= 5) : c.call)
          : pos === 'SB' ? c.call : wide13(c.call, (hi, lo, su) => su && hi === 12 && lo <= 6 || !su && late && hi === 11 && lo === 10);
        return { kind: 'squeeze', raise: c.raise, call, near: late ? (hi, lo) => hi === 12 && lo === 9 : null, raiseWord: 'faire un squeeze (3-bet)', ctx: op + ' a relancé et ' + callers + ' joueur' + (callers > 1 ? 's ont' : ' a') + ' payé : le squeeze se fait avec des mains fortes et quelques bluffs bloqueurs ; on paie avec les mains qui jouent bien à plusieurs (paires, connecteurs assortis).' };
      }
      let c = chartVsOpen(pos, op, n, d.toCall + (pos === 'BB' ? 1 : pos === 'SB' ? 0.5 : 0));
      if (pos === 'BB' && d.currentBet <= 2.2) c = { raise: c.raise, call: wide13({ ...c.call, r: new Set([...c.call.r, ...c.call.e]) }, (hi, lo, su) => su || hi === 12 || hi - lo <= 2 && lo >= 3 || hi >= 10 && lo >= 5) };
      else if (pos === 'BB' && op !== 'SB' && d.currentBet > 2.7 && d.currentBet <= 3.5) c = { raise: c.raise, call: lean139(c.call, (hi, lo, su) => su ? hi >= 10 || hi - lo <= 2 : hi === lo || hi === 12 && lo >= 6 || lo >= 7) };
      else if (pos !== 'BB' && pos !== 'SB' && d.currentBet >= 3.8) c = CH.ipEarly;
      const early = isEarlyPos(op, n);
      const ctx = 'Face à une ouverture ' + (early ? 'de début de table (' + op + '), sa range est serrée' : 'tardive (' + op + '), sa range est large') + (pos === 'SB' ? ' ; depuis la SB, hors de position, on joue surtout 3-bet ou fold.' : pos === 'BB' ? ' ; en big blind tu as déjà 1 bb investi et un bon prix : on défend large.' : ' ; en position, tu peux payer un peu plus large.');
      return { kind: 'vsopen', raise: c.raise, call: c.call, raiseWord: 'faire un 3-bet', ctx };
    }
    if (d.raiseCount === 2) {
      const aggr = opps.find((o) => o.pre === 'aggr');
      if (d.role === 'opener') {
        const ip = ipVs(aggr);
        let c = chartVs3bet(ip, pos, aggr && aggr.pos);
        if (n === 2) c = CH.vs3Duel;
        // Le prix compte : une petite surrelance se paie plus souvent, une grosse moins souvent.
        const p139 = d.toCall / (d.pot + d.toCall);
        if (p139 < .285) c = { raise: c.raise, call: wide13({ ...c.call, r: new Set([...c.call.r, ...c.call.e]) }, (hi, lo, su) => su && (hi === 12 || hi - lo <= 2 && lo >= 2) || hi === lo) };
        else if (p139 > .385) c = { raise: c.raise, call: lean139(c.call, (hi, lo, su) => hi === lo ? hi >= 7 : hi === 12 && (su ? lo >= 8 : lo >= 10) || su && hi === 11 && lo >= 9) };
        return { kind: 'vs3', raise: c.raise, call: c.call, raiseWord: 'faire un 4-bet', ctx: 'Tu as ouvert et ' + (aggr ? aggr.name + ' (' + aggr.pos + ')' : 'un adversaire') + ' te sur-relance. ' + (ip ? 'Tu joueras en position : tu peux continuer un peu plus large.' : 'Tu joueras hors de position : on continue plus serré.') + ' Les As assortis faibles (A5s, A4s) servent de 4-bet bluffs : ils bloquent AA et AK.' };
      }
      return { kind: 'cold3', raise: CH.cold3.raise, call: CH.cold3.call, raiseWord: 'faire un 4-bet', ctx: 'Il y a déjà une relance et une sur-relance devant toi : les ranges sont fortes, on ne continue qu\'avec le haut de la sienne.' };
    }
    return { kind: 'vs4', raise: CH.vs4.raise, call: CH.vs4.call, raiseWord: 'relancer à tapis', ctx: 'Face à un 4-bet ou plus, la range adverse est très forte : on continue avec QQ+ et AK, JJ reste limite.' };
  }

  function chartVerdict(d) {
    const a = d.action.type;
    const cls = handClassName(d.hole);
    const hand = cardsStr([...d.hole].sort((a,b)=>b-a));
    const spot = preSpot(d);
    const R = spot.raise, C = spot.call;
    const inR = R.r.has(cls), edgeR = R.e.has(cls);
    const inC = !!(C && C.r.has(cls)), edgeC = !!(C && C.e.has(cls));
    const strong = /^(AA|KK|QQ|JJ|TT|AKs|AKo|AQs)$/.test(cls);
    const facing = d.raiseCount > 0;
    const eff = Math.min(d.stack + d.bet, Math.max.apply(null, (d.opps || []).map((o) => o.stack + o.bet).concat([0])));
    let ideal = inR ? 'raise' : inC ? 'call' : spot.free ? 'check' : 'fold';
    const words = { raise: spot.raiseWord.charAt(0).toUpperCase() + spot.raiseWord.slice(1), call: spot.limp && !facing ? 'Limper (payer la blinde)' : 'Payer', fold: 'Se coucher', check: 'Checker' };
    let label, why, tags = [], huge13 = false;
    const lead = 'Ta main en '+d.pos+' · '+hand+' ('+cls+'). ';
    if (a === 'raise') {
      if (inR) { label = 'bon'; why = lead + 'Elle fait partie de la range pour ' + spot.raiseWord + ' : bonne décision.'; tags.push('pre-ok'); }
      else if (edgeR) { label = 'bon'; why = lead + 'C\'est une main limite pour ' + spot.raiseWord + ' : ' + (inC ? 'payer' : spot.free ? 'checker' : 'se coucher') + ' se défend aussi.'; tags.push('pre-ok'); }
      else if (inC || edgeC) { label = 'acceptable'; why = lead + 'Elle se joue plutôt en payant : la relancer gonfle le pot avec une main qui ne domine pas sa range.'; tags.push('pre-large'); }
      else { label = 'erreur'; why = lead + 'Elle est hors des ranges de ' + (C ? 'relance et de call' : 'relance') + ' ici : tu investis avec une main qui joue mal contre ' + (facing ? 'la range qui a relancé.' : d.pos === 'BB' ? 'les mains qui ont limpé, alors que checker était gratuit.' : 'les joueurs qui parlent après toi.'); tags.push('pre-large'); if (!facing && spot.sbOnly) { label = 'acceptable'; why = lead + 'Elle est hors de la range de relance habituelle, mais contre le seul limp de la small blind, en position, une relance un peu large se défend. Checker reste le plus simple.'; } }
      let sizeNote = '', bad = false;
      if (d.raiseCount === 0 && d.maxTo>=4+d.limpers) {
        const x = d.action.to - d.limpers;
        const iso = d.limpers > 0;
        const oop = d.pos === 'SB' || d.pos === 'BB';
        const lo = d.n===2?2:iso ? 2.5 : pos2Lo(d.pos), hi = iso ? (oop ? 5.5 : 5) : 4;
        const aim = d.n===2?(iso?'3,5 bb':'2,5 bb'):iso ? (oop ? '4 à 5 bb' : '3 à 4 bb') + ' plus 1 bb par limper' : d.pos === 'SB' ? '3 bb' : '2,5 bb';
        if (x < lo) { sizeNote = 'Taille trop petite : vise ' + aim + '.'; bad = true; }
        else if (x > hi + 0.5) { sizeNote = 'Taille trop grosse : ' + aim + ' suffit.'; bad = true; }
        else sizeNote = 'Taille bien dimensionnée.';
      } else if (d.raiseCount >= 1 && (!d.action.allIn||eff>(d.raiseCount===1?60:4.5*d.currentBet))) {
        const ip = d.n===2?d.pos==='SB':d.raiseCount===1&&d.pos!=='SB'&&d.pos!=='BB';
        const ratio = d.action.to / d.currentBet;
        const callers = d.raiseCount === 1 ? (d.opps || []).filter((o) => o.pre === 'caller').length : 0;
        const lo = (d.raiseCount >= 2 ? 2 : ip ? 2.6 : 3.2) + callers, hi = (d.raiseCount >= 2 ? 2.8 : ip ? 3.6 : 4.6) + callers * 1.2;
        const target = (d.raiseCount >= 2 ? 'environ 2,2 à 2,5 fois' : ip ? 'environ 3 fois' : '3,5 à 4,5 fois') + ' la mise adverse' + (callers ? ', plus une fois par joueur qui a payé' : '');
        if (ratio < lo * 0.85) { sizeNote = 'Relance trop petite : ' + target + '.'; bad = true; }
        else if (ratio > hi * 1.4 && eff > 40) { sizeNote = 'Relance trop grosse : ' + target + ' suffit.'; bad = true; }
        else sizeNote = 'Taille bien dimensionnée (' + fmt(ratio) + ' fois la mise).';
      }
      if (sizeNote) why += ' ' + sizeNote;
      if (bad) { tags.push('taille'); huge13 = d.action.to > (d.raiseCount ? 8 * d.currentBet : 12 + d.limpers); if (huge13 && label === 'acceptable' || huge13 && d.action.to > 40 && d.action.to > 6 * d.currentBet) label = 'erreur'; else if (label === 'bon') label = 'acceptable'; }
    } else if (a === 'check') {
      if (inR) { label = 'acceptable'; why = lead + 'Elle est assez forte pour ' + spot.raiseWord + ' : checker ne coûte rien, mais laisse de la valeur.'; tags.push('pre-passif'); }
      else { label = 'bon'; why = lead + 'Pas assez forte pour relancer : checker gratuitement est correct.'; tags.push('pre-ok', 'facile'); }
    } else if (a === 'call') {
      if (d.raiseCount === 0) {
        if(d.n===2&&!strong&&(inC||edgeC||edgeR||inR)){label='bon';why=lead+'Compléter pour un demi-bb te permet de voir un flop à bas prix si la grosse blinde checke.';tags.push('pre-ok')}
        else if (inR) { label = 'acceptable'; why = lead + 'Elle est dans la range de relance : relancer prend l\'initiative au lieu de limper.'; tags.push('pre-passif'); }
        // V13.3 · Suivre derrière des joueurs déjà entrés est un vrai choix avec les petites paires et les mains assorties.
        else if (spot.kind === 'iso' && (inC || edgeC)) { label = 'bon'; why = lead + 'Suivre à bas prix derrière d’autres joueurs convient à ce type de main.'; tags.push('pre-ok'); }
        else if (edgeR && d.pos === 'SB' && !d.limpers) { label = 'mixte'; why = lead + 'Main limite : compléter, relancer ou se coucher se valent presque.'; tags.push('pre-ok'); }
        else if (edgeR || inC || edgeC) { label = 'acceptable'; why = lead + (spot.kind === 'iso' ? 'Suivre derrière les limpers est jouable avec ce type de main, mais relancer ou se coucher reste plus simple.' : 'Main limite : relancer ou se coucher est plus standard que limper.'); tags.push('pre-passif'); }
        else { label = 'erreur'; why = lead + 'Trop faible pour jouer depuis ' + d.pos + ' : le limp perd de l\'argent sur le long terme.'; tags.push('pre-large'); }
      } else if ((inC || edgeC) && inR) { label = 'bon'; why = lead + 'Payer se défend, mais elle est assez forte pour ' + spot.raiseWord + ' : c\'est le jeu le plus courant.'; tags.push('pre-ok'); }
      else if (inC || edgeC) { label = 'bon'; why = lead + (inC ? 'Elle est dans la range de call à cette position et à ce prix.' : 'Main limite : payer ou se coucher se défendent.'); tags.push('pre-ok'); }
      else if (inR && spot.kind === 'vs3' && strong) { label = 'mixte'; why = lead + 'Payer cache sa force ; relancer se défend aussi.'; tags.push('pre-ok'); }
      else if (inR) { label = 'acceptable'; why = lead + 'Elle est assez forte pour ' + spot.raiseWord + ' : payer laisse de la valeur et laisse entrer d\'autres joueurs.'; tags.push('pre-passif'); }
      else if (edgeR) { label = 'acceptable'; why = lead + 'Elle se joue plutôt en relance (ou se couche) : payer la met dans un pot sans initiative.'; tags.push('pre-passif'); }
      else { label = spot.near && spot.near(...[cls[0], cls[1]].map((c) => RANK_CHARS.indexOf(c)), cls[2] === 's') ? 'acceptable' : 'erreur'; why = lead + 'Elle est trop faible pour payer ici : tu seras souvent dominé ou mal placé après le flop.'; tags.push('pre-large'); }
    } else {
      if (inR) { label = 'erreur'; why = lead + 'Elle est dans la range pour ' + spot.raiseWord + ' : se coucher gaspille une main rentable.'; tags.push('pre-serre'); }
      else if (inC) {
        if (strong) { label = 'erreur'; why = lead + 'Elle est clairement assez forte pour continuer : se coucher est trop serré.'; tags.push('pre-serre'); }
        else { label = 'acceptable'; why = lead + 'Elle est dans la range de call : se coucher est un peu trop serré, payer rapportait un peu.'; tags.push('pre-serre'); }
      } else if (edgeR || edgeC) { label = 'bon'; why = lead + 'Main limite : se coucher est correct, continuer se défendait aussi.'; tags.push('pre-ok'); }
      else { label = 'bon'; why = lead + 'Elle est hors de la range ici : se coucher est correct.'; tags.push('pre-ok', 'facile'); }
    }
    if (spot.kind==='open'&&d.n!==2) {
      const behind=behindOf(d.pos,d.n);
      const position=d.n===2?'Au bouton, tu agiras en dernier au flop.':d.pos==='BTN'?'Seules les deux blindes restent à parler. Après le flop, tu agiras en dernier.':
        d.pos==='SB'?'Seule la grosse blinde reste à parler. Si elle paie, tu agiras en premier au flop.':
        'Il reste '+behind+' joueurs à parler derrière toi.';
      if(a==='fold' && inR) why=lead+position+' Cette main fait partie des ouvertures standard ici.';
      else if(a==='fold' && !edgeR) why=lead+position+' Cette main est en dehors des ouvertures recommandées. Ton fold est justifié.';
      if(inR && a!=='raise' && d.minTo<=2.5 && d.maxTo>=3) words.raise='Ouvrir à '+(d.pos==='SB'?'3':'2,5')+' bb';
    }
    if(label==='bon' && (a==='raise'?edgeR:a==='call'?edgeC:!inR&&!inC&&(edgeR||edgeC))) label='mixte';
    if(tags.includes('taille')&&edgeR&&a==='raise')ideal='raise';
    if(tags.includes('taille') && ideal==='raise') words.raise='Ajuster le montant';
    const metrics = [spot.ctx];
    metrics.push('Range de relance : ' + rangeLabel(R) + ' (≈ ' + pct(shareOf(R.r)) + ')');
    if (C && C.txt) metrics.push('Range de call : ' + rangeLabel(C));
    const tier = label==='erreur' && a==='fold' && d.raiseCount<=1 && /^(AA|KK|QQ|AKs|AKo)$/.test(cls) ? 'gaffe' : '';
    const steal=steal13(d);
    if(steal){const was=ideal;ideal='raise';words.raise='Ouvrir à 3 bb';if(a==='raise'&&d.action.to<=4)label='bon';else if(a==='fold'&&was!=='raise')label='mixte'}
    return { street: 0, plan95:ideal, label, tier, huge13, steal13:steal, situation: situationText(d), did: didText(d), better: words[ideal], why, metrics, tags, cost: 0 };
  }
  function pos2Lo(pos) { return pos === 'SB' ? 2.5 : 2; }

  function posIdxOf(posName, n) {
    return posList(n || 6).indexOf(posName);
  }

  const PROFILE_NOTE = {
    passif: "passif : une mise ou une relance de sa part est rarement un bluff",
    agressif: "agressif : il mise aussi avec des mains faibles, tu peux payer plus large",
    regulier: "régulier : fréquences assez équilibrées",
    loose: "loose : il paie trop souvent, la valeur passe, les bluffs beaucoup moins",
    serre: "très serré : sa range est forte, ses mises sont rarement des bluffs",
    humain: "joueur humain : sa range est difficile à lire, fie-toi surtout à ses actions de la main",
    gros: "gros tapis : il peut te mettre sous pression au bon moment, ses grosses mises sont parfois des bluffs, mais pas à chaque fois"
  };

  function spotSeed(d) {
    let h = 2166136261;
    const xs = d.hole.concat(d.board, [d.street, Math.round(d.pot * 2), Math.round(d.toCall * 2)]);
    for (let i = 0; i < xs.length; i++) { h ^= xs[i] + 11; h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function holePairRank(h, board, sc) {
    const r0 = h[0] >> 2, r1 = h[1] >> 2;
    if (r0 === r1) return r0;
    const br = board.map((c) => c >> 2);
    const m = [r0, r1].filter((r) => br.indexOf(r) >= 0);
    return m.length ? Math.max.apply(null, m) : digitsOf(sc)[0];
  }

  function classify(h, board, boardCat, tops) {
    const sc = evaluate(h.concat(board));
    const cat = catOf(sc);
    if (cat >= 3 && cat > boardCat) return 'strong';
    if (cat === 2 && boardCat === 0) return 'strong';
    if ((cat === 1 && boardCat === 0) || (cat === 2 && boardCat === 1)) {
      const r = holePairRank(h, board, sc);
      const usesHole = (h[0] >> 2) === (h[1] >> 2) || board.some((c) => (c >> 2) === r);
      if (usesHole) return r >= tops[0] ? 'top' : 'mid';
    }
    if (board.length < 5 && quickDraw(h, board)) return 'draw';
    if ((h[0] >> 2) === 12 || (h[1] >> 2) === 12) return 'ahigh';
    return 'air';
  }

  const CLS_FR = { strong: 'deux paires ou mieux', top: 'top paire ou overpair', mid: 'paire moyenne ou faible', draw: 'tirage', ahigh: 'hauteur As', air: 'rien' };

  function contBet(c, f, profile, river, lead) {
    let p;
    if (c === 'strong' || c === 'top') p = 1;
    else if (c === 'mid') p = f <= 0.4 ? 0.9 : f <= 0.75 ? 0.7 : f <= 1.1 ? 0.5 : 0.3;
    else if (c === 'draw') p = river ? 0 : f <= 0.75 ? 0.95 : f <= 1.1 ? 0.8 : 0.5;
    else if (c === 'ahigh') p = f <= 0.4 ? (river ? 0.3 : 0.45) : f <= 0.75 ? 0.2 : 0.08;
    else p = f <= 0.35 ? 0.15 : 0.05;
    if (c !== 'strong' && c !== 'top') {
      if (profile === 'loose') p += 0.15;
      else if (profile === 'serre') p -= 0.12;
      else if (profile === 'passif') p -= 0.04;
      if (lead) p += 0.15;
    }
    return Math.max(0, Math.min(1, p));
  }

  function contRaise(c, ratio, profile, reqV) {
    let p;
    if (c === 'strong') p = 1;
    else if (c === 'top') p = ratio <= 3.5 ? 0.92 : 0.75;
    else if (c === 'mid') p = 0.45;
    else if (c === 'draw') p = 0.75;
    else p = 0.06;
    if (c !== 'strong' && profile === 'loose') p += 0.12;
    if (c !== 'strong' && profile === 'serre') p -= 0.1;
    if (reqV < 0.3 && (c === 'mid' || c === 'draw' || c === 'top')) p += 0.2;
    return Math.max(0, Math.min(1, p));
  }

  // Modèle mesuré des bots (coach V3) : 542 829 décisions simulées avec ce moteur.
  // Chaque main est rangée dans une case selon sa force sur le tableau (huit tranches, de la plus faible à la plus forte)
  // et selon qu'elle a un tirage fort ou non (16 cases). Pour chaque profil, en % :
  // b = miser sans mise à payer [rue][relanceur préflop][tête-à-tête, pot à 3, pot à 4+][case], c = continuer face à une mise
  // [rue][taille 0-40/40-75/75-110/110+ % du pot][case], r = relancer face à une mise [rue][case],
  // c2 = continuer face à une relance [rue][case].
  const BOTM = (function (raw) {
    const o = {};
    Object.keys(raw).forEach((p) => { o[p] = {}; Object.keys(raw[p]).forEach((t) => { o[p][t] = raw[p][t].split(',').map((x) => +x / 100); }); });
    return o;
  })({"agressif": {"b": "1,68,4,68,3,80,7,82,20,90,49,93,80,93,85,91,4,52,4,54,1,56,2,70,2,66,0,48,8,66,68,87,4,30,2,55,6,34,1,54,2,50,0,50,2,42,39,66,11,89,9,84,25,90,45,94,69,96,80,97,93,97,94,99,5,67,1,61,4,69,3,75,9,71,14,65,35,80,80,82,8,59,6,42,3,26,2,64,1,58,1,39,4,61,62,44,35,70,39,73,27,70,22,78,30,85,60,92,84,95,84,92,0,46,0,68,2,55,2,62,0,44,1,55,18,71,78,85,8,34,5,46,1,62,1,47,1,48,1,51,4,50,48,65,30,68,29,65,30,73,27,77,32,87,60,94,84,94,85,93,2,63,3,60,2,56,1,50,1,62,1,44,21,64,77,73,12,41,7,39,4,51,2,43,2,47,2,26,6,31,43,57,98,30,95,30,85,30,57,30,50,30,71,30,83,30,88,30,0,30,0,30,0,30,0,30,1,30,3,30,47,30,84,30,4,30,1,30,1,30,0,30,1,30,0,30,12,30,69,30,99,30,95,30,79,30,54,30,56,30,72,30,88,30,84,30,0,30,0,30,0,30,2,30,0,30,2,30,45,30,78,30,14,30,5,30,2,30,2,30,3,30,2,30,4,30,70,30", "c": "23,97,39,98,44,99,58,99,68,98,71,96,85,98,100,97,18,93,20,98,29,97,45,99,46,99,48,98,81,99,99,99,2,85,10,82,11,86,21,95,32,92,32,92,76,97,100,98,9,65,5,83,5,77,10,83,19,89,17,96,58,97,100,97,14,61,21,76,32,86,53,89,61,87,80,87,95,99,100,97,8,21,9,45,14,55,34,79,43,93,64,99,94,99,100,100,4,14,4,18,3,16,14,58,18,82,39,90,87,95,100,99,4,7,10,9,3,10,5,31,7,49,17,69,68,94,99,98,15,50,14,50,26,50,48,50,61,50,79,50,99,50,100,50,0,50,1,50,5,50,11,50,35,50,72,50,97,50,100,50,0,50,1,50,3,50,5,50,28,50,64,50,95,50,100,50,5,50,3,50,4,50,13,50,32,50,57,50,90,50,100,50", "r": "3,15,5,17,3,20,2,21,1,37,0,33,2,55,51,63,4,3,5,6,2,5,2,11,1,20,1,22,17,52,56,65,0,10,0,10,0,10,0,10,0,10,0,10,15,10,43,10", "c2": "39,93,40,95,44,92,55,96,65,97,79,99,91,99,99,99,14,40,12,51,25,58,49,77,65,91,90,97,97,100,100,100,5,50,4,50,9,50,20,50,54,50,91,50,99,50,100,50"}, "gros": {"b": "14,74,17,70,25,77,30,85,38,88,53,91,81,94,91,90,11,64,4,65,7,62,9,72,12,67,22,61,33,60,70,82,4,24,2,55,4,43,0,52,1,35,0,37,0,37,19,67,22,87,24,89,40,89,61,94,73,95,84,97,94,98,96,99,5,70,4,81,9,81,7,74,25,68,33,49,51,85,82,78,8,66,6,42,3,30,2,61,3,52,1,37,9,59,53,42,32,69,27,69,36,73,35,71,39,83,56,91,83,95,91,92,0,51,2,66,3,64,2,53,4,55,10,49,25,71,77,85,8,40,4,38,2,55,4,38,1,51,1,49,5,48,39,60,21,69,30,66,34,71,38,75,44,79,61,89,86,96,91,91,2,69,2,57,1,61,5,51,5,45,10,54,29,57,76,75,10,35,7,33,4,42,2,48,2,41,2,26,3,28,41,55,99,30,96,30,85,30,58,30,52,30,66,30,89,30,96,30,0,30,0,30,0,30,1,30,6,30,12,30,41,30,90,30,4,30,2,30,1,30,0,30,1,30,0,30,7,30,71,30,99,30,97,30,86,30,63,30,50,30,70,30,92,30,95,30,0,30,0,30,0,30,1,30,5,30,11,30,45,30,88,30,14,30,4,30,2,30,2,30,2,30,2,30,8,30,74,30", "c": "31,97,30,98,41,99,58,99,67,97,71,97,89,97,100,98,16,97,14,94,26,98,42,100,52,97,58,99,86,98,99,100,4,86,10,92,15,94,24,96,39,92,43,95,78,97,99,98,10,63,12,73,5,82,19,86,17,89,25,94,59,95,98,96,12,67,35,71,26,82,59,90,62,91,79,95,96,99,100,97,3,24,9,38,11,57,34,81,47,91,72,95,95,99,100,100,9,11,4,15,6,37,17,58,20,79,53,92,84,94,100,100,5,8,10,11,3,10,4,24,5,52,17,64,68,90,99,97,14,50,17,50,34,50,53,50,74,50,88,50,98,50,100,50,0,50,1,50,6,50,19,50,44,50,70,50,96,50,100,50,0,50,1,50,3,50,11,50,37,50,67,50,95,50,100,50,6,50,3,50,4,50,11,50,26,50,52,50,95,50,99,50", "r": "5,30,5,25,5,32,8,28,10,30,11,29,15,47,49,76,4,5,6,9,3,15,6,22,9,25,12,38,23,51,59,58,0,10,0,10,0,10,0,10,1,10,3,10,18,10,41,10", "c2": "41,97,36,96,36,96,43,98,56,97,70,99,91,100,100,99,19,52,18,44,25,63,42,86,60,87,84,98,96,99,100,100,6,50,5,50,17,50,21,50,67,50,91,50,99,50,100,50"}, "loose": {"b": "2,55,2,51,2,60,4,69,13,76,34,89,65,81,76,81,2,59,3,42,2,53,2,55,2,49,0,45,4,63,57,80,4,32,2,51,3,32,1,42,3,41,0,33,0,32,32,63,12,79,12,79,21,78,39,85,55,89,68,93,85,86,89,93,1,61,1,73,1,60,5,62,5,64,12,50,27,85,68,81,8,59,6,42,3,29,1,61,1,48,1,39,10,61,54,46,20,52,19,50,18,48,13,54,17,63,37,81,70,89,77,90,0,42,1,44,2,51,1,44,1,47,3,44,13,58,65,84,7,37,4,48,5,54,1,37,2,57,2,45,2,33,40,61,19,60,22,51,19,52,13,56,16,64,38,80,73,88,76,87,9,66,2,40,0,53,3,37,1,51,2,44,11,47,69,73,12,33,7,35,3,44,2,51,2,49,2,28,5,26,45,55,93,30,89,30,73,30,44,30,41,30,55,30,77,30,78,30,0,30,0,30,0,30,0,30,0,30,2,30,39,30,73,30,3,30,2,30,1,30,0,30,0,30,0,30,10,30,54,30,94,30,88,30,78,30,45,30,32,30,54,30,80,30,79,30,0,30,0,30,0,30,0,30,0,30,3,30,30,30,77,30,14,30,4,30,2,30,2,30,2,30,2,30,4,30,63,30", "c": "53,97,58,99,66,99,88,99,88,99,93,97,98,98,100,98,31,98,34,99,52,100,70,100,81,99,84,99,96,99,100,100,13,87,18,91,28,95,44,98,67,97,61,95,89,97,100,97,15,78,11,86,18,87,28,95,44,96,50,96,82,96,99,97,30,65,33,79,49,92,71,95,76,92,87,95,97,98,100,97,15,72,21,73,34,85,59,93,73,97,85,97,98,100,100,100,9,23,7,30,11,63,40,78,44,82,68,96,93,99,100,100,6,8,5,16,1,12,13,42,19,66,38,77,87,97,100,99,43,50,41,50,74,50,74,50,88,50,97,50,100,50,100,50,3,50,16,50,40,50,58,50,81,50,93,50,100,50,100,50,0,50,8,50,24,50,44,50,68,50,85,50,98,50,100,50,3,50,2,50,7,50,23,50,47,50,71,50,97,50,100,50", "r": "3,25,2,13,2,15,1,14,1,17,0,16,0,22,20,36,5,0,4,2,3,5,1,9,1,14,0,20,1,24,35,50,0,10,0,10,0,10,0,10,0,10,0,10,4,10,34,10", "c2": "45,97,47,97,57,97,66,99,81,98,88,99,96,99,100,99,25,67,13,67,32,84,58,94,84,95,93,95,97,100,100,100,17,50,21,50,43,50,54,50,78,50,97,50,99,50,100,50"}, "passif": {"b": "3,50,1,39,2,33,1,37,3,51,11,65,39,71,68,84,4,58,2,42,1,39,2,49,1,29,0,31,1,49,37,69,5,28,3,53,3,35,5,47,4,39,0,40,0,34,19,61,20,63,7,71,29,68,46,68,56,89,56,92,71,88,87,90,3,64,2,71,1,57,3,58,11,59,13,39,22,69,55,84,9,59,7,42,3,30,2,61,1,48,2,39,7,61,50,44,21,39,11,35,10,26,6,32,5,42,14,57,52,74,70,75,1,38,1,41,2,34,2,41,1,31,0,31,5,46,43,73,8,38,6,43,3,62,2,31,1,51,1,47,3,39,30,63,13,43,16,35,12,34,6,36,5,45,13,59,51,76,69,88,3,57,2,45,1,42,1,38,1,34,2,39,5,38,52,61,12,35,8,33,4,41,2,40,3,49,2,28,3,25,43,55,55,30,48,30,33,30,22,30,15,30,36,30,66,30,76,30,0,30,0,30,0,30,0,30,0,30,1,30,22,30,67,30,5,30,2,30,1,30,1,30,1,30,0,30,11,30,52,30,67,30,46,30,37,30,17,30,17,30,33,30,67,30,70,30,1,30,0,30,0,30,0,30,0,30,1,30,26,30,77,30,15,30,4,30,3,30,2,30,2,30,2,30,4,30,69,30", "c": "28,96,37,98,45,99,67,99,72,99,63,96,81,96,100,97,16,96,31,93,34,96,49,98,58,97,52,91,80,99,99,99,4,77,7,88,8,92,20,97,41,89,27,95,68,96,98,97,8,65,4,72,3,88,10,89,26,90,12,95,52,96,96,97,14,59,19,75,29,84,53,81,71,89,72,94,93,98,100,96,4,33,8,38,16,45,41,85,45,91,62,93,93,98,100,100,9,11,5,10,3,37,14,64,25,69,38,87,79,95,99,99,5,7,5,9,2,10,7,24,5,47,15,61,55,92,96,98,20,50,18,50,28,50,28,50,51,50,80,50,100,50,100,50,0,50,1,50,3,50,11,50,44,50,73,50,97,50,100,50,0,50,1,50,5,50,8,50,41,50,73,50,97,50,100,50,6,50,3,50,6,50,14,50,22,50,46,50,93,50,100,50", "r": "1,20,3,18,0,15,1,10,1,12,0,13,0,26,18,40,3,1,3,1,1,7,1,10,0,7,1,10,1,24,32,44,0,10,0,10,0,10,0,10,0,10,0,10,5,10,33,10", "c2": "44,94,40,95,41,95,52,95,59,99,78,98,92,99,99,99,18,49,15,51,34,64,44,88,65,93,86,96,97,100,100,100,10,50,8,50,14,50,39,50,71,50,95,50,99,50,100,50"}, "regulier": {"b": "1,49,3,40,2,44,2,63,6,70,19,82,55,87,78,89,1,49,2,50,2,48,3,46,1,37,0,49,1,49,47,75,4,26,2,57,1,32,2,43,2,39,0,43,0,37,23,53,8,70,9,68,25,77,44,79,57,89,66,92,82,93,90,96,5,64,2,73,3,59,1,54,9,46,15,47,25,80,62,77,6,58,8,44,4,36,3,60,2,50,2,40,4,60,54,46,17,48,20,51,14,42,11,47,10,51,29,75,66,88,79,86,0,28,0,50,4,47,2,38,0,47,0,47,5,42,58,82,7,40,6,44,2,51,4,35,2,42,2,47,2,36,33,55,14,41,20,53,16,45,12,43,9,61,27,77,69,87,79,83,2,54,2,46,1,40,2,37,0,37,1,46,5,46,59,74,9,32,9,35,3,43,3,49,3,51,4,30,2,28,38,57,79,30,77,30,60,30,36,30,24,30,50,30,77,30,80,30,0,30,0,30,0,30,0,30,0,30,2,30,27,30,85,30,3,30,1,30,0,30,0,30,0,30,0,30,9,30,60,30,79,30,74,30,59,30,35,30,26,30,47,30,77,30,82,30,0,30,0,30,0,30,0,30,0,30,2,30,33,30,78,30,14,30,4,30,2,30,1,30,2,30,1,30,2,30,65,30", "c": "24,97,23,99,36,98,53,100,62,100,56,95,78,98,99,98,9,88,13,89,17,96,33,95,42,94,38,96,74,100,99,100,5,74,3,82,6,89,13,94,23,94,18,93,60,98,98,98,5,48,4,57,2,79,5,83,16,90,9,94,46,98,96,98,11,48,6,72,26,64,49,86,53,87,67,96,92,99,100,97,6,20,5,27,7,36,26,73,31,79,56,96,88,98,100,100,4,12,3,10,4,21,10,47,14,67,31,88,78,94,99,100,3,4,2,9,7,10,1,25,2,38,13,60,52,85,97,99,10,50,6,50,10,50,22,50,46,50,68,50,98,50,100,50,0,50,0,50,2,50,6,50,31,50,62,50,95,50,100,50,0,50,0,50,2,50,6,50,25,50,60,50,92,50,100,50,4,50,2,50,1,50,6,50,22,50,49,50,92,50,100,50", "r": "2,20,2,13,2,17,1,14,1,17,0,17,0,23,29,56,4,2,2,4,3,6,1,14,0,14,1,19,5,32,44,61,0,10,0,10,0,10,0,10,0,10,0,10,7,10,43,10", "c2": "34,92,46,94,32,92,43,97,66,97,66,99,91,100,100,98,15,32,18,45,16,57,34,77,58,90,90,95,97,99,100,100,5,50,5,50,7,50,22,50,63,50,92,50,99,50,100,50"}, "serre": {"b": "2,61,1,38,1,38,3,30,1,35,1,62,11,69,64,75,4,55,3,43,2,44,1,39,1,32,1,46,1,47,22,67,5,28,3,53,4,35,1,50,3,37,0,38,0,34,16,61,10,75,7,83,24,60,50,74,51,71,54,82,60,79,84,91,3,60,5,71,3,53,1,52,13,47,12,49,25,63,49,75,9,59,8,42,4,27,2,62,1,48,2,42,3,59,46,44,13,40,14,44,8,34,5,22,2,28,4,44,24,52,69,78,1,36,1,50,2,36,2,36,0,26,0,37,2,35,33,61,8,38,6,43,3,56,2,33,1,42,1,42,1,38,26,60,9,39,8,35,6,31,8,33,4,27,4,46,27,58,72,77,4,54,2,46,1,31,4,30,3,38,1,36,3,50,36,65,12,35,9,35,5,41,2,46,3,47,2,28,3,28,34,57,51,30,41,30,21,30,13,30,7,30,17,30,52,30,73,30,1,30,0,30,0,30,0,30,0,30,0,30,11,30,67,30,5,30,3,30,1,30,1,30,1,30,0,30,6,30,47,30,54,30,24,30,26,30,15,30,8,30,17,30,52,30,78,30,1,30,0,30,0,30,0,30,0,30,1,30,15,30,57,30,15,30,5,30,3,30,3,30,2,30,2,30,4,30,51,30", "c": "27,95,22,98,33,98,34,99,55,99,46,96,76,97,99,97,8,94,8,92,11,92,24,94,46,93,23,92,62,96,98,99,4,70,6,83,6,87,9,93,24,85,16,94,50,93,97,98,9,60,5,69,4,70,5,83,8,83,8,94,32,96,90,96,14,61,20,71,21,81,50,89,56,83,63,89,88,98,100,96,4,27,4,46,7,36,19,60,28,66,38,90,82,97,99,100,6,10,3,16,2,29,7,59,11,72,25,86,69,96,99,99,6,8,6,10,3,13,5,25,4,41,15,47,39,87,99,98,22,50,12,50,20,50,24,50,43,50,70,50,98,50,100,50,1,50,1,50,3,50,5,50,23,50,60,50,91,50,100,50,1,50,1,50,2,50,5,50,28,50,61,50,91,50,99,50,6,50,4,50,3,50,8,50,29,50,44,50,89,50,100,50", "r": "1,18,1,12,1,11,0,10,1,14,0,23,0,20,14,43,2,1,1,5,2,3,1,15,1,10,0,15,1,19,30,55,0,10,0,10,0,10,0,10,0,10,0,10,3,10,33,10", "c2": "41,89,42,94,36,94,42,98,65,98,46,94,82,99,97,99,19,47,16,52,25,65,38,88,65,88,82,94,95,99,99,100,10,50,10,50,20,50,30,50,68,50,92,50,98,50,100,50"}});
  const NBK = 16;
  const fBucket = (f) => (f <= 0.4 ? 0 : f <= 0.75 ? 1 : f <= 1.1 ? 2 : 3);
  // V4 : multi = nombre d'adversaires du bot (1 = tête-à-tête, 2 = pot à 3, 3 ou plus = pot à 4 et plus).
  function pBetM(M, st, ag, multi, k) { const nm = multi >= 3 ? 2 : multi === 2 || multi === true ? 1 : 0; return M.b[((st - 1) * 6 + ag * 3 + nm) * NBK + k]; }
  function pContM(M, st, f, k) { return M.c[((st - 1) * 4 + fBucket(f)) * NBK + k]; }
  function pRaiseM(M, st, k) { return M.r[(st - 1) * NBK + k]; }
  function pCont2M(M, st, k) { return M.c2[(st - 1) * NBK + k]; }
  // Force d'une main sur le tableau : part des mains possibles qu'elle bat (0 à 1), plus un drapeau tirage fort.
  function boardRank(board) {
    const used = new Uint8Array(52); board.forEach((c) => { used[c] = 1; });
    const vals = [];
    for (let a = 0; a < 52; a++) { if (used[a]) continue; for (let b = a + 1; b < 52; b++) { if (used[b]) continue; vals.push(evaluate([a, b].concat(board))); } }
    vals.sort((x, y) => x - y);
    return vals;
  }
  function hsIn(vals, v) {
    let lo = 0, hi = vals.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (vals[m] < v) lo = m + 1; else hi = m; }
    let up = lo, top = vals.length;
    while (up < top) { const m = (up + top) >> 1; if (vals[m] <= v) up = m + 1; else top = m; }
    return (lo + (up - lo) / 2) / vals.length;
  }
  function hasStraight(mask) {
    const mm = (mask << 1) | ((mask >> 12) & 1);
    for (let lo = 0; lo <= 9; lo++) if (((mm >> lo) & 31) === 31) return true;
    return false;
  }
  function fastDraw(h, board) {
    if (board.length >= 5) return 0;
    const all = h.concat(board);
    for (let s = 0; s < 4; s++) {
      const n = all.filter((c) => (c & 3) === s).length;
      if (n === 4 && h.some((c) => (c & 3) === s)) return 1;
    }
    let mAll = 0, mB = 0;
    all.forEach((c) => { mAll |= 1 << (c >> 2); });
    board.forEach((c) => { mB |= 1 << (c >> 2); });
    if (hasStraight(mAll)) return 0;
    let outs = 0;
    for (let r = 0; r < 13; r++) { if ((mAll >> r) & 1) continue; if (hasStraight(mAll | (1 << r)) && !hasStraight(mB | (1 << r))) outs++; }
    return outs >= 2 ? 1 : 0;
  }
  function bucketOf(h, board, vals) {
    return Math.min(7, Math.floor(hsIn(vals, evaluate(h.concat(board))) * 8)) * 2 + fastDraw(h, board);
  }
  const RANK_CACHE = new Map();
  function boardRankCached(board) {
    const key = board.join(',');
    let v = RANK_CACHE.get(key);
    if (!v) { if (RANK_CACHE.size > 64) RANK_CACHE.clear(); v = boardRank(board); RANK_CACHE.set(key, v); }
    return v;
  }

  // Range adverse pour le coach : filtre préflop, puis chaque action après le flop pondère les mains
  // selon la probabilité que ce profil la joue avec chaque catégorie (un check retire surtout les mains fortes).
  function makeSamplerCoach(o, board, multi) {
    const pr = PROFILES[o.profile] || PROFILES.regulier;
    const M = BOTM[o.profile] || BOTM.regulier;
    const lens = [3, 4, 5];
    const cur = board.length === 3 ? 1 : board.length === 4 ? 2 : board.length === 5 ? 3 : 0;
    const ag = o.pre === 'opener' || o.pre === 'aggr' ? 1 : 0;
    const line = o.line || [];
    const preRaises = line.filter((x) => x[0] === 0 && x[1] === 'raise').length;
    const preCallAfterRaise = preRaises > 0 && line.some((x, i) => x[0] === 0 && x[1] === 'call' && line.slice(0, i).some((y) => y[0] === 0 && y[1] === 'raise'));
    const events = [];
    for (let st = 1; st <= cur; st++) {
      const acts = line.filter((x) => x[0] === st).map((x) => x[1]);
      if (!acts.length) continue;
      const b = board.slice(0, lens[st - 1]);
      const w = [];
      for (let c = 0; c < NBK; c++) w.push((() => {
        let p = 1, aggSt = false;
        acts.forEach((k) => {
          let q;
          if (k === 'check') q = 1 - pBetM(M, st, ag, multi, c);
          else if (k === 'bet') q = pBetM(M, st, ag, multi, c);
          else if (k === 'raise') q = aggSt ? pCont2M(M, st, c) * 0.5 : pRaiseM(M, st, c);
          else if (k === 'call') q = aggSt ? pCont2M(M, st, c) : pContM(M, st, 0.6, c) - pRaiseM(M, st, c);
          else q = 1;
          if (k === 'bet' || k === 'raise') aggSt = true;
          p *= Math.max(0.004, Math.min(1, q));
        });
        return p;
      })());
      const mx = Math.max.apply(null, w);
      events.push({ b, vals: boardRankCached(b), w: w.map((x) => x / mx) });
    }
    function prePass(h) {
      const hs = handScores(h);
      if (o.pre === 'opener' && hs.play < 6 + pr.shift) return false;
      if (o.pre === 'aggr') {
        const effS = hs.str - pr.shift * 0.5;
        if (preRaises >= 2) { if (effS < 15 - (pr.aggr > 0.7 ? 1 : 0) && effS < 12) return false; }
        else if (hs.str < 9 + pr.shift * 0.5) return false;
      }
      if (o.pre === 'caller' && (preCallAfterRaise ? hs.str - pr.shift * 0.5 < 11.5 : hs.play < 5.5 + pr.shift * 0.5)) return false;
      if (o.pre === 'limper' && hs.play < 3) return false;
      return true;
    }
    const nowVals = board.length >= 3 ? boardRankCached(board) : null;
    const sampler = function (used, rng) {
      let h = null;
      for (let t = 0; t < 400; t++) {
        h = pickHand(used, rng);
        if (!prePass(h)) continue;
        let ok = true;
        for (let i = 0; i < events.length && ok; i++) {
          const e = events[i];
          if (rng() >= e.w[bucketOf(h, e.b, e.vals)]) ok = false;
        }
        if (ok) return h;
      }
      return h;
    };
    sampler.bucketNow = (h) => (nowVals ? bucketOf(h, board, nowVals) : 0);
    return sampler;
  }

  // Range de tapis préflop : pour un bot, sa vraie règle de tapis ; pour un joueur humain, des ranges de référence à 100 bb.
  function jamSampler(o, d) {
    const pr = PROFILES[o.profile] || PROFILES.regulier;
    const total = o.stack + o.bet;
    let ok;
    if(d.level===4||!BOTM[o.profile]) {
      const R = parseRange(total<=18?'55+,A7s+,KTs+,QJs,ATo+,KQo':total<=40?'TT+,AJs+,KQs,AQo+':d.raiseCount>=3?'QQ+,AKs,AKo':d.raiseCount===2?'TT+,AQs+,AKo,A5s,A4s,KQs':'77+,ATs+,AJo+,KQs');
      ok = (h) => R.has(handClassName(h));
    } else if (d.raiseCount >= 3) {
      ok = (h) => { const e = handScores(h).str - pr.shift * 0.5; return e >= 15 - (pr.aggr > 0.7 ? 1 : 0) || (total <= 40 && e >= 12); };
    } else if (d.raiseCount === 2) {
      const late = ['CO', 'BTN', 'SB'].indexOf(d.openerPos || d.pos) >= 0;
      const thr3 = (late ? 10 : 11) + pr.shift * 0.5 - (pr.aggr > 0.7 ? 1.5 : 0);
      ok = (h) => handScores(h).str - pr.shift * 0.5 >= thr3;
    } else {
      const T = openThr(o.pos, d.n);
      ok = (h) => handScores(h).play - pr.shift >= T;
    }
    return function (used, rng) {
      let h = null;
      for (let t = 0; t < 3000; t++) { h = pickHand(used, rng); if (ok(h)) return h; }
      return h;
    };
  }

  function textureOf(board) {
    const sc = [0, 0, 0, 0];
    board.forEach((c) => { sc[c & 3]++; });
    const flushy = Math.max.apply(null, sc) >= (board.length >= 4 ? 3 : 2);
    const rs = Array.from(new Set(board.map((c) => c >> 2))).sort((a, b) => a - b);
    let conn = 0;
    for (let i = 1; i < rs.length; i++) if (rs[i] - rs[i - 1] <= 2) conn++;
    const paired = rs.length < board.length;
    const wet = flushy || conn >= 2;
    return { wet, flushy, paired, word: wet ? 'coordonné' : 'sec' };
  }

  function buildSamples(d, N) {
    const rng = mulberry32(spotSeed(d));
    const board = d.board;
    const boardCat = catOf(evaluate(board));
    const tops = boardTopRanks(board);
    const samplers = d.opps.map(o=>range10(o,d));
    const out = [];
    for (let it = 0; it < N; it++) {
      const used = new Uint8Array(52);
      d.hole.forEach((c) => { used[c] = 1; });
      board.forEach((c) => { used[c] = 1; });
      const hands = [];
      for (let k = 0; k < samplers.length; k++) {
        let h = samplers[k](used, rng);
        if (!h) h = pickHand(used, rng);
        used[h[0]] = 1; used[h[1]] = 1;
        hands.push(h);
      }
      const full = board.slice();
      while (full.length < 5) {
        let c;
        do { c = Math.floor(rng() * 52); } while (used[c]);
        used[c] = 1; full.push(c);
      }
      const hs = evaluate(d.hole.concat(full));
      out.push({
        hs,
        os: hands.map((h) => evaluate(h.concat(full))),
        cls: hands.map((h) => classify(h, board, boardCat, tops)),
        bk: hands.map((h, k) => samplers[k].bucketNow(h)),
        u: hands.map(() => rng()),
        v: rng()
      });
    }
    return out;
  }

  function shareVs(s, set) {
    let best = -1, ties = 1;
    for (let k = 0; k < s.os.length; k++) {
      if (!set[k]) continue;
      if (s.os[k] > best) { best = s.os[k]; }
    }
    if (best < 0) return 1;
    if (s.hs > best) return 1;
    if (s.hs < best) return 0;
    for (let k = 0; k < s.os.length; k++) if (set[k] && s.os[k] === s.hs) ties++;
    return 1 / ties;
  }

  function postVerdict(d) {
    const n = d.opps.length;
    const facing = d.toCall > 0;
    const river = d.street === 3;
    const P = d.pot;
    // À la river, si la meilleure main possible est déjà sur la table,
    // aucune mise ne peut améliorer notre combinaison.
    if(river&&evaluate(d.board)===evaluate([...d.board,...d.hole])&&
      boardRankCached(d.board).at(-1)===evaluate(d.board)){
      const fold=d.action.type==='fold',action=facing?'Payer':'Checker';
      return {street:3,label:fold?'erreur':'bon',tags:fold?['cotes']:[],cost:0,
        plan95:facing?'call':'check',boardTie10:true,situation:situationText(d),did:didText(d),
        better:action,why:'Les cinq cartes communes forment la meilleure main possible. Si tu restes, tu partages le pot.',
        metrics:['La meilleure combinaison se trouve sur la table.']};
    }
    const cs=cands13(d),act=d.action,capB=Math.min(d.maxTo,Math.max(d.minTo||0,...d.opps.map(o=>o.stack+o.bet)));
    // La mise du joueur est étudiée telle quelle, même si aucun montant standard ne lui ressemble.
    let mi=act.type==='raise'?cs.findIndex(o=>o.amt!=null&&Math.abs(o.amt-Math.min(act.to,capB))<1e-9):cs.findIndex(o=>o.id===act.type);
    if(mi<0){mi=cs.length;cs.push({id:facing?'raise':'bet',amt:Math.min(act.to,capB),frac:act.to/P,name:(facing?'Relancer à ':'Miser ')+fmt(act.to)+' bb'})}
    const deep=deep13(d,cs),opts=deep.opts,call13=opts.find(o=>o.id==='call');
    // deepEq : quand payer termine le coup, l'équité affichée est exactement celle qui sert au conseil.
    const eq=river&&n===1&&call13?Math.max(0,Math.min(1,(call13.ev+d.toCall)/(P+d.toCall))):deep.eq;
    const req = facing ? d.toCall / (P + d.toCall) : 0;
    const outs = d.street < 3 ? computeOuts(d.hole, d.board) : { count: 0, list: [], label: '' };
    const draw = !!fastDraw(d.hole,d.board);
    const allInNow = d.toCall > 0 && d.toCall >= d.stack - 1e-9;
    const mult = d.street === 1 && allInNow ? 4 : 2;
    const pairOuts = (outs.kinds && outs.kinds.paire) || 0;
    const cleanOuts = outs.count - pairOuts;
    const focus = d.opps.find((o) => o.s === 'bet' || o.s === 'raise') || d.opps[0];
    const fi = d.opps.indexOf(focus);
    const vs = n === 1 ? focus.name : 'les ' + n + ' adversaires';
    const myScore = evaluate(d.hole.concat(d.board));

    const tex = textureOf(d.board);
    const inPos = d.opps.every((o) => o.posIdx == null || postflopRank(d.posIdx, d.n) > postflopRank(o.posIdx, d.n));
    const hasHoleSuit = (function () {
      const sc = [0, 0, 0, 0];
      d.hole.concat(d.board).forEach((c) => { sc[c & 3]++; });
      for (let s = 0; s < 4; s++) {
        if (sc[s] === 4) {
          const mine = d.hole.filter((c) => (c & 3) === s);
          if (mine.length) {
            const top = Math.max.apply(null, mine.map((c) => c >> 2));
            const seen = d.hole.concat(d.board).filter((c) => (c & 3) === s).map((c) => c >> 2);
            let better = 0;
            for (let r = top + 1; r <= 12; r++) if (seen.indexOf(r) < 0) better++;
            return { suit: s, hasAce: mine.some((c) => (c >> 2) === 12), better };
          }
        }
      }
      return null;
    })();
    const eb = Math.min(d.stack - d.toCall, Math.max.apply(null, d.opps.map((o) => o.stack)));
    const nowCat = catOf(myScore);
    const reverse = !!(hasHoleSuit && hasHoleSuit.better >= 2 && !river);
    const implied = !reverse && nowCat <= 1 && outs.count >= 4 && !river && eb >= 1.5 * (P + d.toCall) && /loose|passif/.test(focus.profile);
    const deN = (nm) => (/^[AEIOUÉÈÊÂÎaeiou]/.test(nm) ? "d'" : 'de ') + nm;
    const dist=deep.seen(fi);
    const distTxt = ['strong', 'top', 'mid', 'draw', 'ahigh', 'air'].filter((c) => dist[c] >= 0.05).map((c) => Math.round(100 * dist[c]) + ' % ' + CLS_FR[c]).join(', ');

    const heroCls = classify(d.hole, d.board, catOf(evaluate(d.board)), boardTopRanks(d.board));
    const heroAggr = d.role === 'opener' || d.role === 'aggr';
    const a = d.action.type,mine=opts[mi];
    const best = pick139(d, opts.filter((o) => !(o === mine && o.amt != null && o.over13 > 3 * P)));
    const gap = Math.max(0, best.ev - mine.ev);
    const rel = gap / Math.max(1, P);
    const nz=Math.max(...opts.map((_,k)=>deep.noise(opts.indexOf(best),k)));
    const loose = d.opps.length > 2 ? (!facing ? [0.15, 0.32] : [0.1, 0.24]) : d.opps.length > 1 ? (!facing ? [0.12, 0.28] : [0.08, 0.2]) : !facing ? [0.08, 0.2] : [0.05, 0.15];
    const sameKind = best.id===mine.id;
    const better=best.name;
    const tags=[];
    const pe=x=>fmt(Math.round(x*10)/10);
    const rangeLine='Range estimée '+deN(focus.name)+' · '+distTxt+'.';
    // Seules les actions distinctes comptent pour un verdict mixte.
    const alt=opts.filter(o=>o.id!==mine.id).sort((a,b)=>b.safe-a.safe)[0];
    const margin=alt ? mine.ev-alt.ev : 0;
    // Une seule échelle pour tous les choix : plus un choix rapporte, meilleure est sa note.
    // Le bruit de l'estimation élargit la zone « Choix proches ».
    const close=Math.max(.4,P*(river?.05:n>1?.1:.08),1.6*nz),wrong=Math.max(1,close*1.5,P*loose[1]);
    const mixed=!!alt && gap<=close && best.ev-alt.ev<=close;
    const value=mine.eqC>=.5;
    const bluff=mine.fold!=null && !value && mine.fold>.45;
    const toughCall=mine.id==='call' && eq<.5 && eq>=req+.05 && !(d.street<3&&fastDraw(d.hole,d.board));
    const disciplined=mine.id==='fold' && nowCat>=1 && eq<req-.06 && d.toCall>=P*.28;
    // Une erreur doit en être une contre les deux types d'adversaire étudiés, sinon c'est une imprécision.
    const both=o=>[0,1].every(k=>Math.max(...opts.map(z=>z.evs[k]))-o.evs[k]>.6*wrong);
    const big=o=>o.amt!=null&&o.over13>0&&o!==best;
    const worse139=o=>opts.some(z=>z.id!==o.id&&z.ev>o.ev+Math.max(close,.1*P));
    // V13.5 · Vérifié sur de vraies fins de coup : ces choix se valent, on ne les reproche plus.
    const soft13=deep.known||facing||best.id!=='bet'||mine===best?'':
      mine.id==='check'?(!river&&d.opps.some(o=>!o.s&&(o.pre==='opener'||o.pre==='aggr')&&postflopRank(o.posIdx,d.n)>postflopRank(d.posIdx,d.n))?'lead':river&&eq>=.5&&best.eqC<.5?'show':''):
      !river&&mine.id==='bet'&&mine.amt>best.amt&&mine.amt<=1.05*P&&!worse139(mine)?'size':'';
    const own=o=>{
      const g=best.ev-o.ev;if(o===best)return 0;
      if(big(o))return g>0&&(o.over13>P||g>wrong)?2:1;
      // Même geste, autre montant raisonnable : seule une vraie perte se corrige, et jamais comme une faute.
      if(o.id===best.id)return g<=Math.max(wrong,.25*best.ev)&&!worse139(o)?0:1;
      let k=g<=close?0:g<=wrong||!both(o)&&!(river&&g>1.8*wrong)?1:2;
      // Vérifié sur de vraies fins de coup : ces choix perdent peu. On les signale sans les compter comme des fautes.
      if(k===2&&!river&&(o.id==='check'&&best.id==='bet'||o.id==='call'&&best.id==='raise'||o.id==='raise'&&best.id==='call'&&(o.eqC>=.5||eq>=.5||draw&&cleanOuts>=8)))k=1;
      return k};
    // Jamais une note plus douce qu'un choix qui rapporte davantage.
    const par13=!!deep.known?.good?.(mine)&&best!==mine,grade0=soft13?0:par13?(gap<=2*wrong||known13.free13(d,deep.known,mine)?0:1):Math.max(own(mine),...opts.filter(o=>o.ev>mine.ev+.01).map(own));
    // V13.5 · Vérifié sur de vraies fins de coup : avec une main souvent gagnante, relancer ou miser à un montant normal
    // vaut au moins payer ou checker. Et un écart de prix de quelques points n'est jamais une faute.
    const calm13=!river&&mine!==best&&mine.amt!=null&&!big(mine)&&eq>=.5&&(mine.id==='raise'?best.id==='call'&&mine.amt<=4*d.currentBet+1:best.id==='check'&&mine.amt-d.bet<=1.1*P);
    const thin13=facing&&(mine.id==='call'||mine.id==='fold')&&Math.abs(eq-req)<=.04;
    const fort13=calm13&&eq>=.6&&grade0>0,grade=fort13?0:calm13||thin13?Math.min(1,grade0):grade0;
    // Un tapis de plus de cinq fois le pot n'est jamais félicité, même si ce robot paierait.
    const top13=river&&mine.id==='bet'&&best.id==='check'&&mine.amt<=1.05*P+.5&&eq>=.7;
    const note13=top13||mine.id===best.id&&mine.amt!=null&&!big(mine)?Math.min(1,grade):mine.over13>3*P?Math.max(1,grade):grade;
    let label=['bon','acceptable','erreur'][note13];
    const huge13=big(mine);
    if(huge13);
    else if(mixed||fort13||par13&&!grade&&best.id!==mine.id||soft13&&soft13!=='size') label='mixte';
    else if(label==='bon' && gap<.01 && margin>Math.max(1,P*.075) && (toughCall || disciplined || bluff&&(river||facing||margin>.35*P))) label='excellent';
    // V13.9 · Repères tirés d'un solveur indépendant (duel, flop et tournant) : ces choix sont corrects contre un très bon joueur.
    // Ils ne sont jamais notés comme des fautes, même si un autre rapporte plus contre ces adversaires.
    let th139='';
    if(n===1&&!river&&!deep.known&&!huge13&&mine!==best){
      const lv=['erreur','acceptable','mixte'],up=l=>{if(lv.indexOf(label)>=0&&lv.indexOf(l)>lv.indexOf(label)){label=l;th139=mine.id}},lose=best.ev-mine.ev;
      if(mine.id==='check')up(eq<.88?'mixte':'acceptable');
      else if(mine.id==='bet'&&best.id==='check'&&mine.amt<=1.05*P+.5&&lose<=.45*P)up((d.street===1||eq<.5||eq>=.8)&&lose<=(eq<.35&&!draw?.08:.16)*P?'mixte':'acceptable');
      else if(mine.id==='call'&&eq>=req+.04&&lose<=.3*P)up(lose<=.15*P?'mixte':'acceptable');
      else if(mine.id==='fold'&&eq<=req+.03&&lose<=.4*P)up(lose<=.15*P?'mixte':'acceptable');
      else if(mine.id==='raise'&&best.id!=='raise'&&mine.amt<=4*d.currentBet+1&&lose<=.25*P)up(d.street===1&&lose<=.07*P?'mixte':'acceptable');
    }
    // V13.9.5 · Rivière en duel : le calcul d'équilibre a le dernier mot. Un choix qui n'y perd rien n'est jamais une faute,
    // et un choix qui y perd nettement n'est jamais validé, sauf si ce joueur-là le rend vraiment bon.
    let read139='';
    if(deep.th&&!deep.known&&!huge13){
      const tv=deep.th.map(x=>x.ev),tl=(Math.max(...tv)-tv[mi])/P,f=deep.th[mi].freq,rk=['erreur','acceptable','mixte'],up=l=>{if(rk.indexOf(label)>=0&&rk.indexOf(l)>rk.indexOf(label)){label=l;th139='eq'}};
      // L'équilibre ne sauve pas un choix que ce joueur-là fait perdre : contre quelqu'un qui bluffe peu, payer sans chances reste une faute.
      const oa=opts.map(o=>o.evs[0]),lost=(Math.max(...oa)-oa[mi])/P,xp=(d.level||3)>=4,room=mine.id==='call'?(eq>=req*(xp?.75:.88)?2:eq>=req*(xp?.55:.65)?1:0):xp?2:mine.id==='raise'||mine.id==='bet'?(lost<=.15?2:lost<=.35?1:0):lost<=.45?2:1;
      if(room===2&&(tl<=.012||f>=.12&&tl<=.04))up('mixte');else if(room&&tl<=.05)up('acceptable');
      if(mine.id==='call'&&room<2&&(label==='bon'||label==='mixte'||label==='excellent'))label=room?'acceptable':'erreur';
      // Relancer là où l'équilibre ne relance presque jamais : jouable parfois, mais pas à féliciter.
      if(mine.id==='raise'&&best.id!=='raise'&&opts.reduce((s,o,i)=>s+(o.id==='raise'?deep.th[i].freq:0),0)<.1&&(label==='bon'||label==='mixte'||label==='excellent')){label='acceptable';th139=''}
      if(tl>=.1&&gap>.02*P&&(label==='bon'||label==='mixte'||label==='excellent')&&mine!==best)label='acceptable';
      if(tl>=.3&&gap>.12*P&&label==='acceptable')label='erreur';
      // Ce que ce joueur-là permet de gagner en plus, à part du conseil de base.
      const av=opts.map(o=>o.evs[0]),k=av.indexOf(Math.max(...av));
      if(n===1&&opts[k].id!==best.id&&av[k]-av[opts.indexOf(best)]>.12*P&&tv[k]>=Math.max(...tv)-.25*P)read139=opts[k].id;
    }
    // Relance sans vraie main ni tirage, alors que payer ou se coucher fait mieux : une imprécision, pas un choix validé.
    if(n===1&&!river&&facing&&!deep.known&&mine.id==='raise'&&best.id!=='raise'&&mine.eqC<.42&&!draw&&gap>.03*P&&label==='mixte'){label='acceptable';th139=''}
    // Pot surrelancé, ni paire ni tirage, et mieux vaut se coucher : relancer coûte cher (rejoué contre les bots).
    if(!river&&!deep.known&&mine!==best&&mine.id==='raise'&&best.id==='fold'&&best.ev-mine.ev>.1*P&&(d.role==='aggr'||d.opps.some(o=>o.pre==='aggr'))&&catOf(evaluate(d.hole.concat(d.board)))<=catOf(evaluate(d.board))&&!fastDraw(d.hole,d.board)){label='erreur';th139=''}
    // Bonne relance à une taille courante (de 2,3 à 4,5 fois la mise) : la taille seule n'est jamais une faute.
    if(!river&&!deep.known&&mine!==best&&mine.id==='raise'&&best.id==='raise'&&(label==='acceptable'||label==='erreur')&&mine.amt>=2.3*d.currentBet&&mine.amt<=4.5*d.currentBet&&best.ev-mine.ev<=.45*P)label='mixte';
    // Miser avant celui qui a l'attaque : possible, mais ce n'est pas le jeu habituel.
    if(n===1&&!river&&!deep.known&&mine.id==='bet'&&lead139(d)&&(label==='bon'||label==='excellent'||label==='mixte')){label='mixte';th139='donk'}
    // V5 : exceptionnel = décision difficile qui bat nettement la suivante ; grosse erreur = écart énorme avec le meilleur choix.
    const tier = label==='excellent' && margin>=Math.max(3,P*.3) && (mine.id!=='fold' || heroCls==='strong' || heroCls==='top') && (mine.id!=='bet' || (mine.amt-d.bet)>=P*.6) ? 'brillant' : label==='erreur' && gap>=Math.max(4,P*.45) ? 'gaffe' : '';
    let why='';
    if(facing) {
      why='Équité estimée contre les mains adverses possibles : '+pct(eq)+'. Pour payer '+fmt(d.toCall)+' bb, le seuil direct est de '+pct(req)+'. ';
      if(!river && d.canRaise) why+='Les mises suivantes peuvent modifier ce calcul. ';
    }
    if(mixed) {
      why+=alt.name+' et '+(mine.id==='check'?'checker':mine.id==='call'?'payer':mine.id==='fold'?'se coucher':mine.id==='raise'?'ta relance':'ta mise')+' donnent des résultats proches dans les simulations.';
    } else if (sameKind && mine!==best && mine.amt!=null && (label==='acceptable'||label==='erreur')) {
      why+='Le montant change les mains qui continuent. Le modèle préfère '+better.toLowerCase()+'.';
      tags.push('taille');
    } else if (best.id==='check' && mine.id==='check') {
      why+='Checker garde le pot à sa taille actuelle. Aucune des mises testées ne fait mieux dans ce modèle.';
    } else if (best.id==='check') {
      why+='Après ta mise, il te reste environ '+pct(mine.eqC)+' d’équité quand tu es payé. Le modèle préfère le check.';
      tags.push(fort13||top13?'valeur':value?'milieu':'bluff');
    } else if (best.id==='fold') {
      why+=eq<req?'Le prix est trop élevé selon cette estimation.':'Le modèle estime que tu ne réaliseras pas assez de ton équité pour continuer.';
      tags.push(a==='fold'?'discipline':'cotes');
    } else if (best.id==='call') {
      why+=a==='raise'?'Payer garde ses bluffs dans le coup et évite de surinvestir.':
        eq>=req?'Le prix permet de payer selon le modèle.':'Les gains potentiels si tu touches rendent le paiement envisageable.';
      tags.push(a==='call'?'pot-odds':'cotes');
    } else {
      const move=sameKind?mine:best;
      const goodValue=move.eqC>=.5;
      why+=(sameKind?(mine.id==='raise'?'Ta relance':'Ta mise'):best.id==='raise'?'La relance proposée':'La mise proposée')+
        (goodValue?' peut être payée par moins bien. Ton équité estimée quand tu es payé atteint '+pct(move.eqC)+'.':
        ' repose sur les folds adverses, estimés à '+pct(move.fold)+'. Quand tu es payé, ton équité est estimée à '+pct(move.eqC)+'.');
      tags.push(goodValue?'valeur':draw?'semi-bluff':'bluff');
    }
    if(!facing && heroAggr && d.street===1) why='Tu as relancé préflop. '+why;
    if(!river && best.id==='bet') {
      if(best.frac<=.34 && !tex.wet) why+=' Sur ce tableau sec, une petite mise suffit souvent.';
      if(best.frac>=.66 && tex.wet && best.eqC>.5) why+=' Une mise plus forte fait payer les tirages.';
    }
    if((label==='acceptable'||label==='erreur') && gap>=.1)
      why+=' Écart estimé entre les deux choix ≈ '+pe(gap)+' bb ('+pct(Math.min(1,rel))+' du pot).';
    const draws=Object.entries(outs.kinds||{}).filter(([k])=>k==='quinte'||k==='couleur'||k==='quinte flush')
      .map(([k,v])=>v+' pour une '+k);
    const drawText=draws.length?'Tirages à la prochaine carte · '+draws.join(', ')+'. Ces cartes ne garantissent pas de gagner.':'';
    const metrics = [];
    metrics.push('Équité ' + pct(eq) + ' (' + vs + ')');
    if (facing) metrics.push('Équité requise ' + pct(req));
    if (cleanOuts > 0) metrics.push('Outs : ' + cleanOuts + ' pour une main forte' + (pairOuts ? ' (+ ' + pairOuts + ' pour une simple paire, souvent insuffisante)' : '') + ' · règle du ' + mult + ' ≈ ' + Math.min(100, cleanOuts * mult) + ' % ' + (mult === 4 ? 'd’ici la river, car tu es à tapis' : 'à la prochaine carte'));
    else if (pairOuts > 0) metrics.push('Outs : ' + pairOuts + ' pour une simple paire, souvent insuffisante');
    if (implied) metrics.push('Cotes implicites favorables : ' + fmt(eb) + ' bb derrière');
    if (reverse) metrics.push('Cotes implicites inversées : ' + hasHoleSuit.better + ' cartes plus hautes de ta couleur peuvent battre ta couleur');
    metrics.push(rangeLine);
    if (d.opps.length > 1) metrics.push('Pot à ' + (d.opps.length + 1) + ' joueurs : estimation moins précise qu’en tête-à-tête, la marge d’erreur tolérée est plus large');
    // V4 : repère théorique, pour ne pas confondre ce qui marche contre ce bot et le jeu équilibré.
    if (facing && d.opps.length === 1 && !d.bet && d.toCall < P) {
      const mdf = (P - d.toCall) / P;
      metrics.push('En théorie, face à une mise de ' + pct(d.toCall / (P - d.toCall)) + ' du pot, on continue avec environ ' + pct(mdf) + ' de ses mains pour ne pas se faire exploiter. Le verdict, lui, tient compte de ce que ' + focus.name + ' mise vraiment');
    }
    if (!facing && mine.id === 'bet' && !value && mine.fold != null && d.opps.length === 1) {
      const risk = Math.min(mine.amt, Math.max(...d.opps.map(o => o.stack + o.bet))) - d.bet;
      const need = risk / (P + risk);
      metrics.push('Si ta main ne gagne jamais à l’abattage, ton bluff doit faire coucher au moins '+pct(need)+' des adversaires. Estimation du modèle · '+pct(mine.fold)+'.');
    }
    if(PROFILE_NOTE[focus.profile]&&!/^(Suspect|Innocent|Démasqué)$/.test(focus.label||'')) metrics.push(focus.name+' · '+PROFILE_NOTE[focus.profile]);
    metrics.push('Board ' + tex.word + (inPos ? ', tu es en position' : ', tu es hors de position'));
    metrics.push('Modèle simplifié, estimation en bb · ' + opts.map((o) => (o.id === 'bet' ? o.name.replace(/^Miser /, 'mise ').replace(/ \(.*\)$/, '') : o.name.toLowerCase()) + ' ' + pe(o.ev)).join(' · '));
    if (mine.id === 'raise' && !(mine.eqC >= .5)) {
      const risk = Math.min(mine.amt, Math.max(...d.opps.map(o => o.stack + o.bet))) - d.bet;
      metrics.push('Si tu perds chaque fois que tu es payé, fréquence de retrait nécessaire · ' + pct(risk/(P+risk)) + ' · estimés ' + pct(mine.fold));
    }
    return { street: d.street, plan95:best.id, alt95:alt?.name, amount95:best.amt, value95:best.eqC>=.5, label, tier, huge13, soft13:fort13?'fort':soft13, th139, read139, act139:mine.id, mval139:mine.eqC>=.5, altId139:alt?.id, fine139:[...new Set(opts.map(o=>o.id))].filter(id=>{const v=Math.max(...opts.filter(o=>o.id===id).map(o=>o.ev));return best.ev-v<=.05*P&&(id!=='call'||eq>=req-.02)&&(id!=='fold'||eq<=req+.08)&&(id!=='raise'&&id!=='bet'||v>=best.ev-.02*P)}), readVal139:read139&&opts.some(o=>o.id===read139&&o.eqC>=.5), known13: deep.known&&{id:deep.known.id,weak:deep.known.weak}, situation: situationText(d), did: didText(d), better, why, drawText, metrics, tags, eq, req, cost: gap, opts13: opts.map(o=>({id:o.id,amt:o.amt,name:o.name,ev:o.ev})) };
  }

  const GRADES = { excellent:'Excellent', bon:'Correct', mixte:'Mixte', acceptable:'Imprécision', erreur:'Erreur', neutre:'Incertain' };
  const validGrade = label => ['excellent','bon','mixte'].includes(label);

  // Ne retenir que les cartes nécessaires à la meilleure combinaison à cet instant.
  function readBoard(d) {
    const {hole,board}=d, score=evaluate(hole.concat(board)), cat=catOf(score);
    const [first,second]=digitsOf(score), br=board.map(rankOf), hr=hole.map(rankOf);
    const count=r=>br.filter(x=>x===r).length;
    if (board.length===5 && evaluate(board)===score) {
      return ['Le tableau donne déjà ta meilleure main ('+describe(score).toLowerCase()+'). Aucune de tes cartes ne l’améliore.',
        'Si ton adversaire joue aussi le tableau, vous partagez le pot. Vérifie quelles cartes peuvent le battre.'];
    }
    const used=hole.filter((c,i)=>board.length===3 || evaluate(board.concat(hole[1-i]))<score);
    const kickers=used.map(rankOf).sort((a,b)=>b-a).map(r=>RANK_SING[r]);
    if (cat===1 && count(first)===2) {
      const other=br.filter(r=>r!==first).sort((a,b)=>b-a)[0];
      const extra=kickers.length===2?'Tes deux cartes servent de kickers.':
        'Ton kicker est '+(kickers[0]==='Dame'?'une ':'un ')+kickers[0]+'. '+cardStr(hole.find(c=>c!==used[0]))+' ne joue pas.';
      return ['La paire '+de(first)+' est commune. '+extra+' '+(other===10?'Une ':'Un ')+RANK_SING[other]+' en face suffit à faire deux paires ou mieux.',
        d.street===3 && d.toCall?'Pour payer ici, cherche les bluffs que ton kicker bat. La paire commune ne te donne aucun avantage.':
        'Sur un tableau doublé, distingue la paire commune de ce que tes cartes ajoutent.'];
    }
    if (cat===1) {
      const pocket=hr[0]===hr[1], higher=new Set(br.filter(r=>r>first)).size;
      const txt=pocket?(higher?'Ta paire est en dessous de la plus haute carte du tableau.':'Ta paire est au-dessus de toutes les cartes du tableau.'):
        (higher?'Tu touches une paire sous la plus haute carte du tableau.':'Tu touches la plus haute paire du tableau.');
      const kicker=hr.find(r=>r!==first);
      return [describe(score)+'. '+txt+(!pocket && used.some(c=>rankOf(c)===kicker)?' Ton kicker est '+(kicker===10?'une ':'un ')+RANK_SING[kicker]+'.':''),
        higher?'Avant de payer, cherche quelles mains moins fortes miseraient encore.':'Avec une seule paire, adapte la taille du pot aux mains moins fortes qui peuvent payer.'];
    }
    if (cat===2) {
      const shared=[first,second].filter(r=>count(r)===2);
      if (shared.length===2) return ['Les deux paires sont communes. Seul le kicker départage les mains qui gardent ces deux paires.',
        'Compare ton kicker aux cartes que ton adversaire peut avoir gardées.'];
      if (shared.length) return ['La paire '+de(shared[0])+' est commune. Tu ajoutes une paire '+de(shared[0]===first?second:first)+'.',
        'Une double paire dont une paire est commune reste vulnérable aux meilleures paires et aux brelans.'];
    }
    if(cat===3 && count(first)===3) return ['Le brelan '+de(first)+' est sur la table. Tes cartes servent à départager les joueurs au kicker.',
      'Une paire en main peut déjà donner un full à ton adversaire.'];
    if (cat===0) return [describe(score)+'. Tu n’as pas de paire.',d.toCall&&d.street<3&&fastDraw(d.hole,d.board)?'Avec un tirage, compare tes chances de compléter ta main au prix à payer.':d.toCall?'Pour payer avec une hauteur, demande-toi quels bluffs tu bats réellement.':'Avant de bluffer, identifie les meilleures mains que tu peux faire coucher.'];
    const contribution=used.length===2?'Tes deux cartes participent à cette combinaison.':
      used.length===1?'Le '+cardStr(used[0])+' complète ta main.':'Tes deux cartes sont interchangeables ici.';
    return [describe(score)+'. '+contribution,cat>=4?(d.toCall?'Cherche quelles mains encore plus fortes sont possibles sur ce tableau.':'Avant de miser, identifie les mains moins fortes qui pourraient payer.'):'Repère les cartes communes qui peuvent aussi avoir aidé ton adversaire.'];
  }

  function explain(d,x) {
    x.holeText=cardsStr(d.hole);
    x.boardText=cardsStr(d.board);
    if (d.street) {
      [x.read,x.lesson]=readBoard(d);
      if(x.drawText) x.read+=' '+x.drawText;
      if (x.label==='neutre') return;
      if(x.label==='mixte'){
        const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,k=x.act139||(d.action.type==='raise'&&!d.toCall?'bet':d.action.type),e=x.eq||0;
        x.lesson=k==='call'||k==='fold'?T('Compare ta part du pot au prix à payer.','Compare your share of the pot with the price you pay.'):
          k==='check'?(e>=.62?T('Avec une bonne main, checker peut laisser l’autre bluffer.','With a good hand, checking can let the other player bluff.'):T('Avec une main moyenne, garde un petit pot.','With a medium hand, keep the pot small.')):
          x.mval139?T('Mise quand des mains moins fortes peuvent payer.','Bet when weaker hands can call.'):T('Un bluff est rentable s’il fait coucher assez souvent de meilleures mains.','A bluff pays off when it makes better hands fold often enough.');
      }
      else if(x.tags.includes('taille')) x.lesson='Compare plusieurs montants en te demandant quelles mains paient chaque mise.';
      else if((x.eq||0)<.55&&(x.tags.includes('bluff') || x.tags.includes('semi-bluff'))) x.lesson='Pour évaluer un bluff, compare la somme risquée au pot et aux chances de faire coucher ton adversaire.';
      else if(!x.value95&&!x.tags.includes('valeur')&&(x.tags.includes('bluff')||x.tags.includes('semi-bluff'))) {if(d.action.type==='raise'&&!d.toCall) x.lesson='Une main moyenne préfère souvent un petit pot.';}
      else if(x.tags.includes('valeur')||x.tags.includes('bluff')||x.tags.includes('semi-bluff')) x.lesson='Pour miser en valeur, cherche les mains moins fortes qui peuvent encore payer.';
      else if(x.label==='excellent' && d.action.type==='call') x.lesson='Un bon paiement dépend du prix et de la fréquence des bluffs, même si tu perds cette main.';
      return;
    }
    if(x.label==='neutre') return;
    const h=handScores(d.hole);
    if (x.req!=null) x.lesson='À tapis, compare le coût restant au pot que tu peux réellement gagner.';
    else if (x.tags.includes('taille')&&!/coucher|payer|check/i.test(x.better)) x.lesson='Choisis ta taille de relance en tenant compte des blindes et des joueurs déjà entrés.';
    else if (d.raiseCount>0) {
      const pos=d.raiseCount===1?d.openerPos:d.opps.find(o=>o.pre==='aggr')?.pos;
      if(pos) x.read=(d.raiseCount===1?'Ouverture':'Surrelance')+' en '+pos+' à '+fmt(d.currentBet)+' bb. Il te reste '+fmt(d.toCall)+' bb à payer.';
      x.lesson=d.pos==='BB'?'La grosse blinde est déjà engagée. Compare le supplément à payer à la force de la range adverse.':
        'Face à une relance, regarde qui a ouvert et combien de joueurs peuvent encore surrelancer.';
    } else if (h.pair) x.lesson='Avec une paire servie, vérifie ta position et la profondeur des tapis avant de construire le pot.';
    else if (h.hi===12 && h.lo>=10) x.lesson='Avec deux grosses cartes, ouvrir te permet de prendre les blindes ou de faire payer des mains moins fortes.';
    else if (x.label==='mixte') x.lesson='Avec une main limite, ta place à la table décide souvent.';
    else if (d.pos==='BTN') x.lesson='Au bouton, tu agiras en dernier après le flop si tu restes dans le coup.';
    else if(d.pos==='BB') x.lesson='Si personne ne relance, checker te permet de voir le flop gratuitement.';
    else x.lesson='Plus il reste de joueurs derrière toi, plus tu risques de rencontrer une main supérieure.';
  }

  // La correction ne reçoit que l'instantané public et les deux cartes du joueur.
  // V4 : chaque décision est analysée une seule fois, de préférence pendant les temps morts (prewarm),
  // pour que le débrief de fin de main s'affiche sans à-coup. Le résultat est identique : le calcul est déterministe.
  const JCACHE = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const cloneJ = (x) => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));
  function judgeCached(d) {
    if (!JCACHE || !d || typeof d !== 'object') return judge(d);
    let x = JCACHE.get(d);
    if (!x) { x = judge(d); JCACHE.set(d, x); }
    return cloneJ(x);
  }
  function prewarm(g, seat) {
    if (!JCACHE || !g || !g.decisions) return false;
    const list = g.decisions[seat || 0] || [];
    for (let i = 0; i < list.length; i++) {
      if (!JCACHE.has(list[i])) { try { JCACHE.set(list[i], judge(list[i])); } catch (e) { return false; } return true; }
    }
    return false;
  }
  const OCACHE139 = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const hasJudge139 = (d) => !JCACHE || JCACHE.has(d);
  function seedJudge139(d, x, o) { if (!JCACHE) return; if (x && !JCACHE.has(d)) JCACHE.set(d, x); if (o) OCACHE139.set(d, o); }
  const otherJudge139 = (d) => { const o = OCACHE139 && OCACHE139.get(d); return o ? cloneJ(o) : null; };
  function analyzePre(d) { return judgeCached(d); }
  function analyzePost(d) { return judgeCached(d); }
  function coach95(d,x){
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr;
    const bb=n=>fmt(n)+' bb', a=d.action.type, facing=d.toCall>0, pre=!d.street;
    const mixed=x.label==='mixte',bad=['erreur','acceptable'].includes(x.label);
    const uncertain=x.label==='neutre',multi=d.opps.length>1;
    const pos=d.pos, bet=bb(d.currentBet), price=bb(d.toCall);
    let best=x.plan95||(/coucher/i.test(x.better)?'fold':/payer|limper/i.test(x.better)?'call':/check/i.test(x.better)?'check':'raise');
    const size=x.tags.includes('taille')&&best==='raise'&&a==='raise';
    let target=x.amount95;
    if(pre&&best==='raise'&&d.canRaise&&!x.s13){
      const blinds=['SB','BB'].includes(pos),calls=d.opps.filter(o=>o.pre==='caller').length;
      const wanted=d.n===2?(d.raiseCount?d.currentBet*(d.raiseCount>=2?2.3:pos==='SB'?3:4):pos==='SB'?2.5:3.5):d.raiseCount?d.currentBet*((d.raiseCount>=2?2.3:blinds?4:3)+(d.raiseCount===1?calls:0)):
        d.limpers?(blinds?4:3)+d.limpers:pos==='SB'?3:2.5;
      target=Math.min(d.maxTo,Math.max(d.minTo,roundHalf(wanted)));
    }
    if(!uncertain&&bad){
      if(best==='raise'&&Number.isFinite(target)&&!x.s13)x.better=(pre&&!d.raiseCount&&!d.limpers?'Ouvrir à ':'Relancer à ')+bb(target);
      if(best==='bet'&&Number.isFinite(target))x.better='Miser '+bb(target);
      if(best==='call'&&facing)x.better='Payer '+price;
    }
    const headsUp=!multi,locked=!d.canRaise&&facing&&(pre||d.street===3||d.stack===d.toCall||d.opps.every(o=>!o.stack));
    const tight=Number.isFinite(x.eq)&&facing&&Math.abs(x.eq-x.req)<.05;
    const low=uncertain||mixed||x.low13||(pre?(d.stack<20&&x.eq==null):multi||tight);
    const high=!low&&(pre?(x.tier==='gaffe'||x.tags.includes('facile')||locked&&!(Number.isFinite(x.eq)&&Math.abs(x.eq-x.req)<.08)):locked&&headsUp&&Math.abs(x.eq-x.req)>.12);
    x.trust=uncertain?T('Non noté','Unrated'):mixed?T('Choix proches','Close call'):low?T('Conseil incertain','Low confidence'):high?T('Confiance élevée','High confidence'):T('Confiance moyenne','Moderate confidence');
    const move=bad?best:a==='raise'&&!facing&&!pre?'bet':a;
    const more=Number.isFinite(target)&&target>d.action.to;
    const count=pos==='SB'?1:pos==='BB'?0:behindOf(pos,d.n);
    let reason,topic;
    if(uncertain){
      reason=multi?T('Il y a plusieurs adversaires. Leurs mains possibles rendent ce choix trop difficile à évaluer.','Too many possible hands to rate this reliably.'):T('Je manque de repères pour évaluer ce choix. Il ne compte pas dans ta note.','I cannot rate this choice reliably. It does not affect your score.');
    }else if(mixed&&(pre||x.eq==null)){
      reason=pre?pre139(d,x,price):
      T(x.alt95?'Autre option possible · '+x.alt95.replace(/^Miser .*?\(([\d,]+ bb)\)$/,'Miser $1')+'. Les deux choix se défendent.':'Les deux options sont proches. Ton choix est validé.','Both options are close. Your play counts as correct.');
    }else if((size||(!pre&&best==='bet'&&x.tags.includes('taille')))&&bad&&Number.isFinite(target)){
      topic=more?'small':'large';
      reason=more?T('L’idée est bonne. Avec ce montant, tes adversaires peuvent suivre pour trop peu de jetons.','Betting makes sense. This small amount gives opponents a cheap call.'):
      T('L’idée est bonne. En misant moins, tu risques moins de jetons et tu peux garder des mains plus faibles dans le coup.','Good idea. A smaller size risks fewer chips and can keep weaker hands in.');
    }else if(facing&&Number.isFinite(x.eq)&&['fold','call'].includes(move)){
      const need=Math.round(x.req*100)+' %',have=Math.round(x.eq*100)+' %';
      topic=move==='fold'?'price':'call';
      if((move==='fold')===(x.eq<x.req)&&need!==have){
        reason=move==='fold'?T('Payer '+price+' coûte trop cher pour tes chances de gagner.','Calling '+price+' is too expensive for your chances.'):T('Tes chances de gagner justifient de payer '+price+'.','Your chances justify calling '+price+'.');
        x.odds95=T('Ta part ≈ '+have+' · Minimum requis '+need,'Estimated share ≈ '+have+' · Call threshold '+need);
      }else if(move==='fold')reason=d.street===3||locked?T('Pour ce prix, tes chances semblent trop justes.','Your chances look too low at this price.'):T('Même après avoir payé '+price+', tu risques de devoir payer encore pour voir la dernière carte.','Even after calling '+price+', you may need to pay again to see the last card.');
      else reason=T('Le pot contient déjà '+bb(d.pot)+'. Pour '+price+', continuer reste envisageable.','There is '+bb(d.pot)+' in the pot. Continuing for '+price+' looks reasonable.');
    }else if(pre){
      const open=!d.raiseCount&&!d.limpers;
      const where=pos==='BTN'?T('Seules les deux blindes restent à parler.','Only the blinds are left.'):pos==='SB'?T('Il reste seulement la grosse blinde.','Only the big blind is left.'):T(count+' joueurs peuvent encore relancer.',count+' players can still raise.');
      if(move==='fold'){
        topic='fold';
        reason=open?where+' '+T('Cette main est trop fragile pour ouvrir ici.','This hand is too weak to open here.'):d.raiseCount?T('Face à une relance à '+bet+', tu risques trop souvent de tomber sur une main plus forte.','Against a raise to '+bet+', you will run into a better hand too often.'):d.limpers===1?T('Un joueur a déjà payé. Ta main est trop fragile pour entrer dans ce coup.','One player has already called. This hand is too weak to join in.'):T('Des joueurs ont déjà payé. Ta main est fragile face à plusieurs adversaires.','Others have already called. This hand struggles against several players.');
      }else if(move==='raise'){
        topic='raise';
        reason=open?where+' '+T('Ta main est assez forte pour ouvrir en relançant.','Your hand is strong enough to open.'):d.raiseCount?T('Même face à '+bet+', ta main est assez forte pour relancer et faire payer les mains moins fortes.','Even facing '+bet+', you can raise for value.'):T('Relancer évite de laisser les autres voir le flop pour une seule blinde.','Raising stops other players seeing the flop for just one blind.');
      }else if(move==='check'){
        topic='check';reason=T('Tu peux voir le flop sans ajouter de jetons. Ta main ne justifie pas une relance.','You can see the flop for free. Your hand does not need a raise.');
      }else{
        topic='call';reason=T('Pour '+price+' de plus, cette main vaut la peine de voir le flop sans grossir davantage le pot.','For '+price+' more, this hand can see the flop without making the pot bigger.');
      }
    }else if(move==='check'){
      topic='check';reason=T('Tu peux garder le pot à '+bb(d.pot)+'. Miser ne semble pas plus avantageux.','Checking costs nothing. No tested bet has a clear advantage.');
    }else{
      const value=x.tags.includes('valeur')||x.value95;
      topic=value?'value':'bluff';
      reason=value?T('Des mains moins fortes peuvent encore payer. '+(move==='raise'?'Relancer':'Miser')+' te permet de gagner plus contre elles.','Weaker hands can still call. '+(move==='raise'?'Raising':'Betting')+' lets you win more from them.'):
      T('Pour gagner ce pot de '+bb(d.pot)+', tu comptes surtout sur le fait que '+(multi?'tes adversaires se couchent.':'ton adversaire se couche.'),'This play relies on winning the '+bb(d.pot)+' pot by getting folds.');
    }
    x.simple=reason;
    x.key95=(!low&&topic)?[d.street,d.n,pre?(d.raiseCount?'vs'+Math.min(2,d.raiseCount):d.limpers?'limp':'open'):(facing?(d.toCall/d.pot>.4?'high':'low'):'free'),pre?pos:'post',topic].join('/'):'';
    x.focus95=topic||'';
    x.cert95=low?0:high?2:1;
    x.short95=x.did?.replace(/ \(\d.*?pot\)/,'')||x.did;
    if(!bad&&!uncertain&&!mixed){
      x.same95=move==='raise'?'Relancer à '+bb(d.action.to):move==='bet'?'Miser '+bb(d.action.to):move==='call'?'Payer '+price:move==='check'?'Checker':'Se coucher';
    }
    x.basis95=x.s13&&!mixed&&!multi?T('Le calcul compare le prix, tes chances et les abandons possibles.','This compares the price, your chances and possible folds.'):uncertain?T('Ce choix ne change pas ta note.','This choice does not affect your score.'):mixed?T('Les deux choix sont acceptés.','Both choices count.'):pre&&x.eq==null?T('Je compare tes cartes aux mains conseillées à cette position.','I compare your cards to starting hands for this seat.'):multi?T('Avec plusieurs adversaires, l’estimation est moins précise.','More opponents make this estimate less reliable.'):T('Le calcul dépend des mains que ton adversaire pourrait avoir.','This estimate depends on possible opposing hands.');
  }


  // Le résumé ne dépend jamais des cartes révélées après la décision.
  function refine10(d,x){
    const en=window.PKi18n?.lang?.()==='en',bb=v=>fmt(v)+' bb',a=d.action;
    const bad=x.label==='erreur'||x.label==='acceptable';
    const action=bad?(x.plan95||(/coucher/i.test(x.better)?'fold':'call')):a.type==='raise'&&d.street&&!d.toCall?'bet':a.type;
    const facing=d.toCall>0,board=d.street>0,free=!facing;
    const hh=handScores(d.hole),pos=d.pos,late=['BTN','CO','SB'].includes(pos);
    const close=x.label==='mixte';
    if(!en&&d.street&&x.basis95&&!close&&x.label!=='neutre')x.basis95='Le coach estime les mains possibles à partir des cartes visibles et des mises. Il ne connaît pas les cartes adverses.';
    if(x.boardTie10){
      x.simple=en?'The board is unbeatable. Stay in to split the pot.':x.why;
      x.read=en?'Neither of your cards improves the board.':'Aucune de tes cartes ne change le résultat.';x.lesson=en?'Stay in the hand to claim your share.':'Reste dans le coup pour recevoir ta part du pot.';
      x.focus95='';x.key95='';x.odds95='';return;
    }
    if(x.label==='neutre'){
      if(!en)x.simple=d.opps.length>1?'Plusieurs joueurs peuvent gagner des parts différentes du pot. Je laisse ce choix sans note.':
        d.tournament?'Les enjeux de ce tournoi changent le calcul. Cette décision reste sans note.':
        d.stack<15?'Avec si peu de jetons, les repères habituels changent. Ce choix reste sans note.':
        'Cette suite de mises sort des cas que je peux évaluer avec assez de précision.';
      if(!en&&d.opps.length>3)x.simple='Trop de joueurs restent en jeu pour une estimation fiable. Ce choix reste sans note.';
      x.better='';return;
    }
    const price=bb(d.toCall),total=bb(d.pot+d.toCall);
    if(facing&&Number.isFinite(x.eq)&&Number.isFinite(x.req)){
      x.math10={part:Math.round(100*x.eq),need:Math.round(100*x.req),price,total};
    }
    if(en)return;
    if(close&&(!board||x.eq==null))return;
    if(bad&&x.tags.includes('taille')&&['bet','raise'].includes(action)){
      const up=!board?parseFloat(x.better.split(' ').at(-2)?.replace(',','.'))>a.to:x.amount95>a.to;
      x.simple=up?(board&&a.type==='raise'&&!facing&&a.to<.45*d.pot?'Ta mise laisse un prix très bas pour suivre. '+((x.eq||0)>=.55?'Un montant plus élevé fait payer les mains qui veulent continuer.':'Un montant plus élevé ferait coucher plus de mains.'):'L’idée est bonne. Un montant un peu plus élevé rapporterait davantage.'):x.cost>.25*d.pot&&board?((x.eq||0)>=.5?'Une mise plus petite rapporte davantage ici : elle garde plus de mains faibles dans le coup.':'Une mise plus petite rapporte davantage ici : tu risques moins de jetons si on te suit.'):
        'Tu peux obtenir un résultat similaire en risquant moins de jetons.';return;
    }
    if(!board&&x.eq==null){
      if(d.n===2)return;
      const players=behindOf(pos,d.n);
      if(!d.raiseCount&&!d.limpers&&pos!=='BB'){
        const place=players===1?'Seule la grosse blinde peut encore répondre.':players+' joueurs peuvent encore répondre.';
        x.simple=action==='fold'?place+' '+(hh.hi>=10?'Ta deuxième carte est trop faible face aux bonnes mains qui suivraient.':'Tes cartes sont trop fragiles pour ouvrir ici.'):
          action==='raise'?place+' '+(hh.pair?'Ta paire est déjà formée. '+(hh.hi>=7?'Relance pour faire payer les mains moins fortes.':'Relance pour tenter de gagner le pot tout de suite.'):hh.hi>=11&&hh.lo>=10?'Ta main est forte. Relance pour faire payer les mains moins fortes.':pos==='SB'?'Relance pour tenter de gagner le pot tout de suite.':late?'Profite de ta position pour tenter de prendre les blindes.':'Ta main est assez forte pour ouvrir les enchères.'):x.simple;
      }else if(!d.raiseCount&&action==='check'){
        x.simple='Voir le flop ne te coûte rien. Garde tes jetons pour la suite.';
      }else if(d.raiseCount===1&&action==='call'){
        x.simple=(pos==='BB'?'Tu as déjà mis une grosse blinde. ':'')+'Il te reste '+price+' à ajouter pour un pot de '+total+'. Ta main mérite de voir le flop à ce prix.';
      }else if(d.raiseCount&&action==='fold'){
        x.simple='Il faut ajouter '+price+'. Face à '+(d.raiseCount>=2?'cette surrelance':'cette relance')+', tu tomberas trop souvent sur une meilleure main.';
      }else if(d.raiseCount&&action==='raise'){
        x.simple=hh.hi===12&&hh.lo<=4&&!hh.pair?'Ton As réduit les chances que l’autre joueur ait deux As ou As-Roi. La relance sert surtout à le faire passer.':
          'Ta main est assez forte pour relancer. Des mains moins bonnes peuvent encore payer.';
      }
      return;
    }
    const made=board?describe(evaluate([...d.hole,...d.board])):'';
    const multi=d.opps.length>1;
    const end=d.street===3||!d.canRaise;
    if(facing&&['call','fold'].includes(action)&&x.math10){
      const {part,need}=x.math10;
      if(action==='fold'){
        x.simple=part<need?'Pour payer '+price+', il faudrait récupérer au moins '+need+' % du pot en moyenne. Ta main est estimée à '+(part<5?'moins de 5':part)+' %.':
          end?(part>=need+4?'Le prix paraît correct, mais ta main ne bat presque que des bluffs.':'Tes chances sont trop justes pour suivre à ce prix.'):'Le prix semble intéressant, mais une autre mise peut te forcer à abandonner avant la dernière carte.';
      }else if(a.type==='raise'&&bad){
        x.simple='Payer '+price+' suffit pour continuer. '+((x.eq||0)<.45?'Relancer grossit le pot avec une main encore fragile.':'Relancer risque surtout de faire fuir les mains que tu bats.');
      }else if(part>=need){
        x.simple='Payer '+price+' te donne accès à un pot de '+total+'. Tes chances estimées justifient ce prix.';
      }else x.simple=end?'Le prix est un peu juste. Payer de temps en temps évite de te faire voler le pot.':'Le prix est un peu élevé. Si ta main s’améliore, tu peux encore gagner des jetons sur les mises suivantes.';
      if(!x.lesson||!board)x.lesson=end?'Compare ta part estimée au minimum requis pour payer.':'Le seuil suppose que tu n’auras plus rien à payer. Une autre mise peut changer le calcul.';
    }else if(board&&action==='check'){
      const last=d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n));
      x.simple=last?(d.street===3?'Tu peux voir les cartes adverses gratuitement. '+((x.eq||0)<.4?'Miser ne ferait pas coucher assez souvent une meilleure main.':'Miser risque surtout de faire coucher les mains que tu bats.'):
        'Tu parles en dernier. Tu peux voir la prochaine carte sans payer.'):(x.eq||0)>=.6&&d.street<3?(multi?'Ta main est forte. Checker laisse les autres miser, puis tu peux relancer.':'Ta main est forte. Checker laisse ton adversaire miser, puis tu peux relancer.'):'Checker te permet de voir ce que '+(multi?'les autres font':'ton adversaire fait')+' avant d’engager plus de jetons.';
    }else if(board&&['raise','bet'].includes(action)){
      const val=x.value95||x.tags.includes('valeur');
      const mine=evaluate([...d.hole,...d.board]),ours=catOf(mine)>0&&(catOf(mine)>catOf(evaluate(d.board))||catOf(mine)>=4);
      x.simple=val&&!ours?'Ta main est souvent la meilleure ici. '+(action==='raise'?'Relance':'Mise')+' pour faire payer les autres.':!val&&(x.eq||0)>=.55?'Ta main est souvent la meilleure, mais peu de mains moins fortes vont payer. Cette mise gagne surtout quand '+(multi?'les autres se couchent.':'l’autre joueur se couche.'):val?made+'. '+(d.street<3&&textureOf(d.board).wet?'Fais payer les mains qui attendent encore une carte pour te battre.':'Des mains moins fortes peuvent encore payer. Profites-en pour faire grossir le pot.'):
        x.tags.includes('semi-bluff')?'Une mise peut faire coucher une meilleure main. Si tu es payé, tu peux encore compléter ton tirage.':
        'Cette mise compte sur un abandon adverse. Elle perd de son intérêt contre un joueur qui suit souvent.';
    }
  }

  function judge(raw) {
    const skip = (why, metrics=[]) => ({street:raw?.street, label:'neutre', tags:[], cost:0,
      situation:STREET_FR[raw?.street] || 'Décision', did:'Sans note', why, better:'', metrics});
    if (!raw || !Array.isArray(raw.hole) || raw.hole.length !== 2 || !Array.isArray(raw.board)
        || raw.board.length !== [0,3,4,5][raw.street] || !raw.opps?.length || !raw.action)
      return skip('Situation incomplète.');
    const cards = raw.hole.concat(raw.board);
    const invalid = 'Cartes, mise ou action incohérentes. Cette décision ne compte pas.';
    if (new Set(cards).size !== cards.length || cards.some(c => !Number.isInteger(c) || c<0 || c>51)
      || ![raw.stack,raw.pot,raw.toCall,raw.bet,raw.currentBet,raw.eligiblePot ?? raw.pot].every(v => Number.isFinite(v) && v>=0)
      || !raw.stack || !raw.pot || raw.eligiblePot>raw.pot || !POS_BY_N[raw.n] || !posList(raw.n).includes(raw.pos)
      || !Array.isArray(raw.opps) || raw.opps.length>=raw.n
      || raw.opps.some(o=>!o || !Number.isFinite(o.stack) || !Number.isFinite(o.bet) || o.stack<0 || o.bet<0)
      || raw.toCall !== Math.max(0,raw.currentBet-raw.bet)) return skip(invalid);
    const d = {...raw, pot:raw.eligiblePot ?? raw.pot, toCall:Math.min(raw.toCall,raw.stack)};
    const a = d.action;
    const legalMoves = d.toCall ? ['fold','call'] : ['check'];
    if (d.canRaise) legalMoves.push('raise');
    if (!legalMoves.includes(a.type) || (a.type==='raise' && !(a.to>=d.minTo && a.to<=d.maxTo))
        || (a.type==='call' && a.delta!==d.toCall)) return skip(invalid);
    const req = d.toCall/(d.pot+d.toCall);
    const detail = d.toCall && (d.street || d.raiseCount) ? ['Cote directe · '+fmt(d.toCall)+' / '+fmt(d.pot+d.toCall)+' = '+pct(req)] : [];
    let x;
    const sidePot = d.opps.some(o=>!o.stack) || d.toCall>=d.stack;
    // V4 : les pots jusqu'à 4 joueurs sont notés après le flop, s'il n'y a pas de pot annexe (pas assez de mesures au-delà).
    const eff13=Math.min(d.stack+d.bet,Math.max(...d.opps.map(o=>o.stack+o.bet)));
    const crowd=d.opps.length>1&&(sidePot||d.opps.length>3), short=d.street===0&&(!d.raiseCount&&!d.limpers&&d.pos!=='BB'&&d.canRaise?eff13<=13:eff13<=25&&(d.raiseCount>0||eff13<=13&&d.limpers>0));
    const unusualPre=d.street===0 && d.canRaise && (d.raiseCount>=3 || d.toCall>=.35*d.stack || d.raiseCount===1&&d.currentBet>8);
    const locked=d.street===0 && d.raiseCount>0 && !d.canRaise && d.opps[0].stack>0 && d.stack>d.toCall;
    if (d.tournament) {
      x = skip('Cette structure de mises sort du modèle de cash game.', ['Confiance faible']);
      x.did=didText(d); x.situation=situationText(d);
    } else if (short || d.street===0 && (unusualPre || locked || d.opps.length>1&&sidePot)) {
      x=short13(d);
    } else if (d.street===0 && !d.canRaise && d.toCall) {
      const o=d.opps[0];
      const eq=simulateEquity(d.hole,[],[jamSampler(o,d)],3500,mulberry32(spotSeed(d)));
      const close=Math.abs(eq-req)<.05, pay=eq>=req;
      const label=close?'mixte':(a.type==='call')===pay?'bon':'erreur';
      x={street:0,label,eq,req,tags:close?[]:[label==='bon'?'pot-odds':'cotes'],cost:0,tier:label==='erreur'&&Math.abs(eq-req)>=.15?'gaffe':'',
        situation:situationText(d), did:didText(d), better:pay?'Payer':'Se coucher',
        why:cardsStr(d.hole)+' · '+pct(eq)+' d’équité estimée contre sa range pour '+pct(req)+' requis. '+
          (close?'Payer et se coucher sont proches dans ce modèle.':pay?'Le prix permet de payer.':'Le prix est trop élevé pour payer.'),
        metrics:['Tapis effectif · range estimée']};
    } else {
      x=d.street===0?chartVerdict(d):postVerdict(d);
      if (!d.street) {
        x.cost=0;
        if (d.stack<20) x.metrics.unshift('Confiance faible · profondeur ou relances atypiques');
        else x.metrics.unshift('Repère préflop · '+d.n+' joueurs · '+d.pos);
      } else {
        if(!x.boardTie10)x.metrics.unshift('Estimation sur 1 200 fins de coup jouées jusqu’à la river');
        if(crowd)x.low13=true;
      }
    }
    x.metrics.push(...detail);
    x.context=cardsStr(d.hole)+((window.PKi18n&&window.PKi18n.lang&&window.PKi18n.lang()==='en')?' in ':' en ')+d.pos+' · '+STREET_FR[d.street]+(d.street?' · '+cardsStr(d.board):'');
    explain(d,x);
    coach95(d,x);
    if(d.n===2&&x.label!=='neutre'){
      const button=d.pos==='SB';
      if(!d.street)x.lesson=button?'Au bouton, tu paies la petite blinde et tu joues en dernier après le flop.':'En grosse blinde, tu joues en premier après le flop.';
      if(!d.street&&!d.raiseCount&&!x.tags.includes('taille')){
        const plan=['bon','excellent'].includes(x.label)?a.type:x.plan95||(/coucher/i.test(x.better)?'fold':/payer|limper/i.test(x.better)?'call':/check/i.test(x.better)?'check':'raise');
        x.simple=button?(plan==='call'?'Compléter coûte seulement une demi-blinde. Tu joueras en dernier après le flop.':plan==='fold'?'Même au bouton, ces deux cartes ont peu de chances de bien se combiner.':'Un seul joueur à faire coucher. S’il paie, tu joueras en dernier après le flop.'):(plan==='check'?'Le bouton a juste complété. Tu peux voir le flop gratuitement.':'Le bouton a juste complété. Relance pour faire payer ses mains plus faibles.');
        x.why=x.simple;
      }else if(!d.street&&d.raiseCount===1&&d.currentBet<=3&&!x.tags.includes('taille')&&d.pos==='BB'&&x.eq==null){
        x.simple='Le bouton ouvre à '+fmt(d.currentBet)+' bb. Tu as déjà mis 1 bb, il te reste '+fmt(d.toCall)+' bb à payer. '+(/coucher/i.test(x.better)?'Cette main reste trop faible.':'En duel, le bouton ouvre souvent avec des mains moyennes.');
        x.why=x.simple;
      }else if(d.street&&d.street<3&&x.simple&&x.label!=='mixte'&&!d.toCall)x.simple+=' '+(button?'Tu es le dernier à parler.':'Le bouton joue après toi.');
    }
    refine10(d,x);
    shortWords13(d,x);
    knownWords13(d,x);
    theory139(d,x);
    if(d.street&&d.action.type==='check'&&x.plan95==='bet'&&['erreur','acceptable'].includes(x.label)&&/compte sur un abandon|relies on winning/.test(x.simple))x.simple=(d.street===3?(window.PKi18n?.lang?.()==='en'?'Your hand rarely wins at showdown. ':'Ta main gagne rarement si tu montres tes cartes. '):'')+(window.PKi18n?.lang?.()==='en'?'Here, a bet often makes them fold.':'Ici, une mise fait souvent coucher.');
    if(!d.street&&x.label==='mixte'&&/reste trop faible|peu de chances de bien/.test(x.simple))x.simple=pre139(d,x,fmt(d.toCall)+' bb');
    names139(d,x);
    close139(d,x);
    x.legalMoves=legalMoves;
    return x;
  }

  // Les tableaux distinguent mains standard et mains limites, sans fréquences solveur.
  function firstOpportunity(raws, results) {
    const d=raws[0];
    if (!d || d.street!==0 || results[0].label==='neutre' || !d.canRaise ||
        d.stack<20 || d.toCall>=.35*d.stack || d.raiseCount>1) return null;
    const spot=preSpot(d), cls=handClassName(d.hole);
    const weight=(r,c)=>r?.r.has(c)?1:r?.e.has(c) ? 0.5 : 0;
    const freq=c=>Math.max(weight(spot.raise,c),weight(spot.call,c));
    const all=new Set([spot.raise,spot.call].flatMap(r=>r?[...r.r,...r.e]:[]));
    const base=[...all].reduce((v,c)=>v+freq(c)*combosOf(c),0)/1326;
    const raised=+(d.action.type==='raise');
    const full=[...all].reduce((v,c)=>v+(freq(c)===1?combosOf(c):0),0)/1326;
    return {cls,pos:d.pos,kind:spot.kind,base,full, vp:[freq(cls),+(raised || d.action.type==='call')],
      pf:[weight(spot.raise,cls),raised],error:results[0].label==='erreur'};
  }

  function trend(rows,key,min=30) {
    const n=rows.length;
    if (!n) return {n,status:'donnees_insuffisantes'};
    const avg=fn=>rows.reduce((s,r)=>s+fn(r),0)/n;
    const expected=avg(r=>r[key][0]), actual=avg(r=>r[key][1]);
    const data=rows.map(r=>[Math.min(.98,Math.max(.02,r[key][0])),r[key][1]]);
    let theta=0,h;
    for(let i=0;i<12;i++){
      let g=-theta; h=1;
      for(const [f,a] of data){
        const p=f/(f+(1-f)*Math.exp(-theta));
        g+=a-p; h+=p*(1-p);
      }
      theta+=g/h;
    }
    const se=1/Math.sqrt(h);
    const pure=sign=>rows.filter(r=>r.error && (r[key][1]-r[key][0])*sign===1);
    const diff=actual-expected;
    const evidence=sign=>diff*sign>=.03 && (pure(sign).length>=2 || (se<=.6 && theta*sign/se>=1.282));
    const status=n<min?'donnees_insuffisantes':evidence(1)?'trop_large':evidence(-1)?'trop_serre':
      key==='vp' && Math.abs(expected-avg(r=>r.base))>=.05 && Math.abs(diff)<.03?'cartes_expliquent':
      se>.6?'donnees_insuffisantes':'conforme';
    return {n,status,actual:Math.round(actual*100),expected:Math.round(expected*100),
      examples:pure(Math.sign(diff)).slice(0,2).map(r=>r.cls+' en '+r.pos)};
  }

  // Calcul séparé après abattage, uniquement quand les deux mains sont publiques.
  // Équité en millièmes contre une main aléatoire, 40 000 tirages par classe.
  // Première paire a>b de chaque classe, graine mulberry32(2026+a*52+b).
  const START_EQUITY = {"22":504,"33":535,"44":565,"55":602,"66":633,"77":660,"88":694,"99":719,"32s":361,"32o":326,"42s":368,"42o":330,"43s":387,"43o":351,"52s":378,"52o":341,"53s":396,"53o":364,"54s":415,"54o":382,"62s":376,"62o":345,"63s":395,"63o":358,"64s":411,"64o":378,"65s":429,"65o":399,"72s":379,"72o":344,"73s":403,"73o":361,"74s":419,"74o":386,"75s":441,"75o":406,"76s":454,"76o":426,"82s":402,"82o":370,"83s":411,"83o":373,"84s":426,"84o":394,"85s":443,"85o":408,"86s":463,"86o":431,"87s":479,"87o":451,"92s":423,"92o":390,"93s":429,"93o":406,"94s":441,"94o":408,"95s":460,"95o":425,"96s":472,"96o":443,"97s":494,"97o":464,"98s":510,"98o":482,"T2s":451,"T2o":414,"T3s":458,"T3o":424,"T4s":464,"T4o":433,"T5s":471,"T5o":443,"T6s":492,"T6o":463,"T7s":505,"T7o":480,"T8s":522,"T8o":497,"T9s":539,"T9o":514,"TT":752,"J2s":474,"J2o":443,"J3s":482,"J3o":454,"J4s":487,"J4o":461,"J5s":502,"J5o":469,"J6s":503,"J6o":480,"J7s":525,"J7o":497,"J8s":541,"J8o":517,"J9s":555,"J9o":531,"JTs":571,"JTo":552,"JJ":776,"Q2s":504,"Q2o":475,"Q3s":514,"Q3o":480,"Q4s":513,"Q4o":491,"Q5s":530,"Q5o":497,"Q6s":538,"Q6o":513,"Q7s":543,"Q7o":516,"Q8s":558,"Q8o":540,"Q9s":579,"Q9o":554,"QTs":591,"QTo":572,"QJs":604,"QJo":582,"QQ":799,"K2s":531,"K2o":502,"K3s":539,"K3o":515,"K4s":550,"K4o":521,"K5s":560,"K5o":536,"K6s":562,"K6o":545,"K7s":578,"K7o":553,"K8s":581,"K8o":558,"K9s":599,"K9o":578,"KTs":619,"KTo":596,"KJs":631,"KJo":605,"KQs":634,"KQo":618,"KK":826,"A2s":571,"A2o":547,"A3s":582,"A3o":557,"A4s":588,"A4o":571,"A5s":600,"A5o":578,"A6s":599,"A6o":575,"A7s":608,"A7o":585,"A8s":619,"A8o":598,"A9s":628,"A9o":609,"ATs":647,"ATo":625,"AJs":654,"AJo":636,"AQs":664,"AQo":645,"AKs":672,"AKo":653,"AA":853};
  const equityPool=Object.entries(START_EQUITY).flatMap(([cls,v])=>Array(combosOf(cls)).fill(v));
  function cardQuality(deals) {
    const values=deals.filter(Number.isFinite), n=values.length;
    if (!n) return null;
    const observed=values.reduce((a,b)=>a+b,0), rng=mulberry32(20261215);
    let below=0;
    for(let i=0;i<10000;i++){
      let sum=0;
      for(let j=0;j<n;j++) sum+=equityPool[Math.floor(rng()*equityPool.length)];
      below+=sum<observed?1:sum===observed ? .5:0;
    }
    return {rank:Math.round(below/100),mean:observed/n/10,n};
  }

  const equityCache12=new WeakMap();
  function runoutLuck(g,seat) {
    const locked=g.lockedBoard;
    if(!locked || locked.length>=5 || g.board.length!==5 || g.players[seat].folded || !g.result?.nets)return null;
    if(equityCache12.has(g))return equityCache12.get(g)[seat]??null;
    const pots=buildPots(g.players).filter(p=>p.eligible.length>1);
    if(!pots.length)return null;
    const live=g.players.filter(p=>!p.folded);
    const known=new Set(locked.concat(live.flatMap(p=>p.hole)));
    const deck=Array.from({length:52},(_,i)=>i).filter(c=>!known.has(c));
    const totals=g.players.map(()=>0),sum=g.players.map(()=>0),actual=sum.slice(),scores=[];
    for(const p of pots)for(const i of p.eligible)totals[i]+=p.amount;
    function add(board,dest){
      for(const p of live)scores[p.seat]=evaluate(p.hole.concat(board));
      for(const p of pots){
        let top=-1,winners=0;
        for(const i of p.eligible){
          if(scores[i]>top){top=scores[i];winners=1}
          else if(scores[i]===top)winners++;
        }
        for(const i of p.eligible)if(scores[i]===top)dest[i]+=p.amount/winners;
      }
    }
    let n=0;
    if(locked.length>=3){
      for(let i=0;i<deck.length;i++){
        if(locked.length===4){add(locked.concat(deck[i]),sum);n++}
        else for(let j=0;j<i;j++){add(locked.concat(deck[i],deck[j]),sum);n++}
      }
    }else{
      const rng=mulberry32(12345);
      for(;n<5000;n++){
        for(let i=0;i<5;i++){
          const j=i+Math.floor(rng()*(deck.length-i));
          [deck[i],deck[j]]=[deck[j],deck[i]];
        }
        add(deck.slice(0,5),sum);
      }
    }
    add(g.board,actual);
    const values=totals.map((v,i)=>v?{eq:Math.min(1,sum[i]/n/v),delta:actual[i]-sum[i]/n}:null);
    equityCache12.set(g,values);
    return values[seat];
  }

  function analyzeHand(g, rng, seat) {
    rng = rng || Math.random;
    seat = seat || 0;
    const decisions = (g.decisions[seat] || []).map((d) => (d.street === 0 ? analyzePre(d) : analyzePost(d)));
    const me = g.players[seat];
    const net = me.folded ? -me.total : (g.result ? g.result.nets[seat] : 0);
    const counts = Object.fromEntries(Object.keys(GRADES).map(k=>[k,0]));
    decisions.forEach((x) => { counts[x.label]++; });
    const total = decisions.length - counts.neutre;
    const verdict = !total ? 'none' : counts.erreur ? 'bad' : counts.acceptable ? 'ok' : 'good';
    const title = decisions.length===1 ? GRADES[decisions[0].label] :
      { none: decisions.length ? 'Incertain' : 'Aucune décision à corriger',
        bad: 'Décisions à revoir', ok: 'À affiner', good: 'Bonnes décisions' }[verdict];
    let sub = !decisions.length ? 'Aucune action à prendre sur cette main.' :
      counts.erreur && net > 0 ? 'Tu as gagné cette main. Les erreurs signalées restent à revoir.' :
      verdict==='good' && net < 0 ? 'La perte ne remet pas en cause les décisions validées.' :
      '';
    if (counts.neutre) sub += ' Les situations incertaines sont exclues du score.';
    const luck = runoutLuck(g, seat);
    if (luck) sub += ' À tapis, face aux cartes révélées, ta part des pots disputés était estimée à ' + pct(luck.eq)
      + '. Effet du tirage final sur ton résultat ≈ ' + (luck.delta > 0 ? '+' : '') + fmt(luck.delta) + ' bb.';
    const good = decisions.filter(x=>validGrade(x.label)).slice(0,2).map(x=>x.context+' · '+x.did+'.');
    const work = decisions.filter(x=>x.label==='erreur'||x.label==='acceptable').slice(0,2).map(x=>x.context+' · '+x.better+'.');
    const correct = counts.bon + counts.excellent + counts.mixte;
    return { verdict, title, sub, decisions, good, work, net, counts, correct, total, luck,
      deal: START_EQUITY[handClassName(me.hole)], reference: firstOpportunity(g.decisions[seat] || [], decisions) };
  }

  // V13.3 · Coach en profondeur. Pour chaque choix possible, il tire des mains adverses cohérentes
  // avec les actions publiques, puis joue la suite du coup jusqu'à la river, mises comprises.
  // Le comportement de chaque type d'adversaire vient de tables mesurées sur le jeu réel des bots.
  // Aucune carte cachée n'est lue : seulement l'instantané public et les deux cartes du joueur.
  const EDGE13=[.18,.34,.48,.6,.7,.79,.87,.93,.97];
  const NB13=20;
  const buck13=(v,dr)=>{let k=0;while(k<9&&v>=EDGE13[k])k++;return 2*k+(dr?1:0)};
  const fz13=f=>f<=.42?0:f<=.72?1:f<=1.1?2:3;
  const bz13=f=>f<=.45?0:f<=.8?1:2;
  const keyOf13=(level,profile,n)=>level<=2?'n'+level:level===4?(n===2?'x2':'x'):profile==='humain'?'regulier':profile;
  // Situation préflop publique d'un joueur, en 13 cases.
  // V13.9 · Avec des tapis profonds : 13 = quatrième mise, 14 = cinquième ou plus, 15 = a payé une quatrième mise.
  function preCtx13(pre,line,pos,n,full){
    const p=(line||[]).filter(a=>a[0]===0),r=p.filter(a=>a[1]==='raise').length,last=p.length?p[p.length-1][2]:1;
    if(full>=45){
      const w=p.filter(a=>a[1]==='raise'),f=w[0],u=w[r-1],own=f&&(pos==='BB'?f[4]<1e-9:f[4]<=1);
      if(r>=(own?3:2))return 14;
      if(own?r===2:u&&u[4]>=5.5&&u[3]>=11)return 13;
      if(pre==='caller'&&last>14)return 15;
    }
    if(pre==='opener'&&r<2)return n===2?3:pos==='SB'?2:(pos==='BTN'||pos==='CO')?1:0;
    if(pre==='aggr'||pre==='opener')return r>=2||last>16?11:9;
    if(pre==='caller')return last>14?12:last>=6?10:pos==='BB'?(n===2?8:7):6;
    return pre==='limper'||p.some(a=>a[1]==='call')?4:5;
  }
  const CLASS13=(()=>{const id=new Uint8Array(2704);for(let i=0;i<52;i++)for(let j=0;j<52;j++)if(i!==j){
    const a=i>>2,b=j>>2,hi=Math.max(a,b),lo=Math.min(a,b);id[i*52+j]=(i&3)===(j&3)&&hi!==lo?hi*13+lo:lo*13+hi}return id})();
  const MIND={b:{},s:{},c:{},r:{},p:{},z:{}};
  // Tables compactes : une lettre par case, de 0 à 61.
  function load13(raw){
    const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',v={};
    for(let i=0;i<62;i++)v[A.charCodeAt(i)]=i/61;
    for(const t in raw)for(const k in raw[t]){const s=raw[t][k],o=new Float32Array(s.length);
      for(let i=0;i<s.length;i++)o[i]=v[s.charCodeAt(i)];MIND[t][k]=o}
  }
  // Équité à tapis de chaque main contre les x % meilleures mains, et tableaux d'équilibre des tapis courts (blindes 0,5 / 1).
  const SHORT={};
  const TOPS13=[.03,.06,.1,.16,.25,.4,.6,1];
  function eqTop13(x,c){let k=0;while(k<7&&TOPS13[k+1]<=x)k++;const a=SHORT.eq[k*169+c];if(k===7||x<=TOPS13[k])return a;
    const t=(x-TOPS13[k])/(TOPS13[k+1]-TOPS13[k]);return a+(SHORT.eq[(k+1)*169+c]-a)*t}
  function loadShort13(raw){const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    for(const k in raw){const m=k==='eq'||k==='rk'?1/61:.5;SHORT[k]=Float32Array.from(raw[k],c=>A.indexOf(c)*m)}}
  const pushMax13=(k,c)=>SHORT.push[(Math.max(1,Math.min(7,k))-1)*169+c];
  const callMax13=(k,c,bb)=>(bb||k<2?SHORT.bb:SHORT.sb)[(Math.max(1,Math.min(7,k))-1)*169+c];
  const pushShare13=(k,S)=>{let n=0;for(let c=0;c<169;c++)if(pushMax13(k,c)>=S)n+=(c%14===0?6:((c/13)|0)>c%13?4:12);return Math.max(.03,n/1326)};
  const behind13=(posIdx,n)=>n===2?(posIdx===0?1:0):posIdx===1?1:posIdx===2?0:posIdx===0?2:n-posIdx+2;
  const ib13=(st,ag,nm)=>((st-1)*4+ag*2+nm)*NB13;
  const ic13=(st,f,ra,nm)=>((st-1)*16+f*4+ra*2+nm)*NB13;
  // Poids de chaque main adverse possible, à partir de ses actions publiques.
  function range13(o,d,model){
    const key=model||keyOf13(d.level,o.profile,d.n),B=MIND.b[key],S=MIND.s[key],C=MIND.c[key],R=MIND.r[key],P=MIND.p[key];
    const board=d.board,seen=new Uint8Array(52);board.concat(d.hole).forEach(c=>{seen[c]=1});
    const ctx=preCtx13(o.pre,o.line,o.pos,d.n,o.stack+(o.total??o.bet))*169,ag=o.pre==='opener'||o.pre==='aggr'?1:0;
    const ev=[];let st0=0,own=0;
    for(const a of (o.line||[]))if(a[0]>0){
      if(a[0]!==st0){st0=a[0];own=0}
      const nm=(a[5]||d.opps.length)>1?1:0,view=boardView10(board.slice(0,a[0]+2)),fr=a[4]/Math.max(1,a[3]-a[4]);
      ev.push({k:a[1],view,b:ib13(a[0],ag,nm),c:ic13(a[0],fz13(fr),own,nm),s:(a[0]-1)*30+bz13(a[2]/Math.max(1,a[3])),facing:a[4]>0});
      if(a[1]==='bet'||a[1]==='raise')own=1;
    }
    const total=o.total??o.stack+o.bet,all=!o.stack&&!d.street&&total<=25&&(d.level>=3||model)&&total>1;
    const kb=behind13(o.posIdx??0,d.n),jamOpen=all&&o.pre==='opener',jamOver=all&&o.pre==='aggr';
    const hands=[],cdf=[],sty=o.st,flat=d.soft138?.16:.04;let sum=0;
    for(let i=0;i<51;i++)if(!seen[i])for(let j=i+1;j<52;j++)if(!seen[j]){
      let w=.0015+P[ctx+CLASS13[i*52+j]];w*=w; // racine carrée stockée
      if(sty){const m=o.pre==='aggr'?sty.three:o.pre==='opener'?sty.open:sty.play;w=m>1?w+(.03+.3*w)*Math.min(1.6,m-1):Math.pow(w,Math.min(2.2,1/m))}
      if(jamOpen)w=pushMax13(Math.max(1,kb),CLASS13[i*52+j])>=total?1:.03;
      else if(jamOver)w=pushMax13(3,CLASS13[i*52+j])>=total*1.25?1:.04;
      for(const e of ev){
        const q=i*52+j,k=buck13(e.view.idx[q],e.view.draw[q]);let p;
        if(e.k==='check')p=1-(sty?tiltUp138(B[e.b+k],sty.bet):B[e.b+k]);
        else if(e.k==='bet')p=(sty?tiltUp138(B[e.b+k],sty.bet):B[e.b+k])*(flat+(sty&&sty.bet>0?.4*sty.bet:0)+S[e.s+3*(k>>1)]);
        else if(e.k==='raise'){p=e.facing?R[e.c+k]:B[e.b+k];if(sty)p=tiltUp138(p,e.facing?.6*sty.raise:sty.bet)}
        else if(e.k==='call'){p=C[e.c+k]-R[e.c+k];if(sty)p=tiltGo138(Math.max(0,p),sty.fold)}
        else p=1;
        w*=Math.max(.006,p);
      }
      sum+=w;hands.push(i*52+j);cdf.push(sum);
    }
    return{hands,cdf,sum};
  }
  function draw13(r,used,rng){
    const cdf=r.cdf;
    for(let z=0;z<60;z++){
      const u=rng()*r.sum;let l=0,h=cdf.length-1;
      while(l<h){const m=(l+h)>>1;if(cdf[m]<u)l=m+1;else h=m}
      const q=r.hands[l],a=(q/52)|0,b=q%52;if(!used[a]&&!used[b])return q;
    }
    const h=pickHand(used,rng);return Math.min(h[0],h[1])*52+Math.max(h[0],h[1]);
  }
  const vals13=new Map();
  function rank13(board){ // rang des mains possibles, tableau trié
    const key=board.join('.');let v=vals13.get(key);if(v)return v;
    const used=new Uint8Array(52);board.forEach(c=>{used[c]=1});
    const h=[0,0].concat(board);v=new Int32Array((52-board.length)*(51-board.length)/2);let n=0;
    for(let a=0;a<51;a++)if(!used[a]){h[0]=a;for(let b=a+1;b<52;b++)if(!used[b]){h[1]=b;v[n++]=evaluate(h)}}
    v.sort();if(vals13.size>2000)vals13.clear();vals13.set(key,v);return v;
  }
  // Les couleurs n'ont pas de rang au poker : on range les cartes dans un ordre unique avant de calculer.
  // Deux situations identiques à la couleur près reçoivent donc toujours exactement le même avis.
  const SUITS13=(()=>{const o=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let e=0;e<4;e++)if(new Set([a,b,c,e]).size===4)o.push([a,b,c,e]);return o})();
  function canon13(d){
    let best='',out=null;
    for(const p of SUITS13){const m=c=>(c>>2)*4+p[c&3],h=d.hole.map(m).sort((a,b)=>b-a),f=d.board.slice(0,3).map(m).sort((a,b)=>b-a).concat(d.board.slice(3).map(m)),
      k=h.concat(f).map(x=>String.fromCharCode(48+x)).join('');if(!out||k<best){best=k;out={...d,hole:h,board:f}}}
    return out;
  }
  // Valeur moyenne, en grosses blindes, de chaque choix possible.
  function mindEval(d,cands,opt={}){
    const rng=opt.rng||mulberry32(spotSeed(d)^0x5133),n=d.opps.length,m=n+1,st=d.street,N=d.n;
    const heroKey=opt.heroKey||(MIND.b.h&&MIND.b.h2?(N===2?'h2':'h'):N===2?'x2':'x');
    // Joueur 0 = décideur, puis les autres dans l'ordre de parole.
    const mine=postflopRank(d.posIdx,N),ord=d.opps.map(o=>o).sort((a,b)=>((postflopRank(a.posIdx,N)-mine+N)%N)-((postflopRank(b.posIdx,N)-mine+N)%N));
    const seatRank=[mine].concat(ord.map(o=>postflopRank(o.posIdx,N)));
    const speak=seatRank.map((r,i)=>[r,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); // ordre des rues suivantes
    const keys=[heroKey].concat(ord.map(o=>opt.model||keyOf13(d.level,o.profile,N)));
    const Bt=keys.map(k=>MIND.b[k]),Ct=keys.map(k=>MIND.c[k]),Rt=keys.map(k=>MIND.r[k]),Zt=keys.map(k=>MIND.z[k]);
    const ag=[d.role==='opener'||d.role==='aggr'?1:0].concat(ord.map(o=>o.pre==='opener'||o.pre==='aggr'?1:0));
    const baseStack=[d.stack].concat(ord.map(o=>o.stack)),baseBet=[d.bet].concat(ord.map(o=>o.bet));
    // Ce que chacun a mis au total. Les anciennes décisions n'ont pas ce détail : on suppose des parts égales.
    const even=Math.max(0,d.pot-baseBet.reduce((a,b)=>a+b,0))/m;
    const baseTot=[d.total??even+d.bet].concat(ord.map(o=>o.total??even+o.bet));
    
    const elig=baseTot.reduce((s,t)=>s+Math.min(t,baseTot[0]+d.stack),0);
    const dead=Math.max(0,d.pot-elig);
    const acted=[0].concat(ord.map(o=>o.s?1:0)),raisedNow=[0].concat(ord.map(o=>o.s==='bet'||o.s==='raise'?1:0));
    if(d.bet>0&&st>0)raisedNow[0]=1;
    const R=ord.map(o=>range13(o,d,opt.model));
    // Tirages : mêmes cartes et mêmes hasards pour tous les choix, pour comparer à jeu égal.
    const want=opt.samples||900,S=[];
    const blocked=new Uint8Array(52);d.hole.concat(d.board).forEach(c=>{blocked[c]=1});
    const rest=[];for(let c=0;c<52;c++)if(!blocked[c])rest.push(c);shuffle(rest,rng);
    const runs=[];
    if(st===1){const T=opt.turns||47,Q=opt.turns?3:2;for(let t=0;t<T;t++){const tb=d.board.concat(rest[t]);
      for(let q=0;q<Q;q++){let c;do{c=rest[(rng()*rest.length)|0]}while(c===rest[t]);runs.push([rest[t],c,tb,tb.concat(c)])}}}
    else if(st===2)rest.slice(0,opt.rivers||44).forEach(c=>runs.push([c,-1,null,d.board.concat(c)]));
    else if(st===0){const T=opt.flops||44;for(let t=0;t<T;t++){for(let i=0;i<5;i++){const j=i+((rng()*(rest.length-i))|0),x=rest[i];rest[i]=rest[j];rest[j]=x}
      const b=rest.slice(0,5);runs.push([b[3],b[4],b.slice(0,4),b,b.slice(0,3)])}}
    else runs.push([-1,-1,null,d.board]);
    const nowView=st?boardView10(d.board):null,q0=Math.min(d.hole[0],d.hole[1])*52+Math.max(d.hole[0],d.hole[1]);
    const hand=new Array(7);
    const val=(q,b)=>{hand.length=b.length+2;hand[0]=(q/52)|0;hand[1]=q%52;for(let i=0;i<b.length;i++)hand[i+2]=b[i];return evaluate(hand)};
    const dr2=(q,b)=>fastDraw([(q/52)|0,q%52],b)?1:0;
    // Un seul adversaire à la river : toutes ses mains possibles sont passées en revue.
    const whole=st===3&&n===1;
    const total=whole?R[0].hands.length*2:want;
    const used=new Uint8Array(52);
    let handCache=new Map();
    const pct13=(q,b,vals)=>{const v=val(q,b);return hsIn(vals,v)};
    const heroB=new Map();
    for(let s=0;s<total;s++){
      const run=runs[s%runs.length];used.set(blocked);if(run[0]>=0)used[run[0]]=1;if(run[1]>=0)used[run[1]]=1;if(run[4])run[4].forEach(c=>{used[c]=1});
      const hs=[q0];let wt=1;
      if(whole){const i=s>>1;hs.push(R[0].hands[i]);wt=(R[0].cdf[i]-(i?R[0].cdf[i-1]:0))/R[0].sum;if(wt<1e-6)continue}
      else for(let k=0;k<n;k++){const q=draw13(R[k],used,rng);used[(q/52)|0]=1;used[q%52]=1;hs.push(q)}
      const bk=[],ix=[],end=new Array(m);
      for(let i=0;i<m;i++){
        const q=hs[i],a=[0,0,0],x=[0,0,0];
        const now=k=>{a[k]=buck13(nowView.idx[q],nowView.draw[q]);x[k]=nowView.idx[q]};
        const at=(k,b,mid)=>{a[k]=cached(q,b,mid);x[k]=lastIdx};
        if(st===0){at(0,run[4],true);at(1,run[2],true);at(2,run[3],false);end[i]=lastVal}
        else if(st===1){now(0);at(1,run[2],true);at(2,run[3],false);end[i]=lastVal}
        else if(st===2){now(1);at(2,run[3],false);end[i]=lastVal}
        else{a[2]=buck13(nowView.idx[q],0);x[2]=nowView.idx[q];end[i]=val(q,d.board)}
        bk.push(a);ix.push(x);
      }
      const u=new Float32Array(m*9);for(let i=0;i<u.length;i++)u[i]=rng();
      S.push({bk,ix,end,u,wt,hs});
    }
    var lastVal,lastIdx; // valeur finale de la dernière main lue
    function heroNow(){return nowView.idx[q0]}
    function heroDraw(){return nowView.draw[q0]}
    function cached(q,b,mid){
      const id=st===0?b.reduce((x,c)=>x*52+c,0)*3+b.length-3:b.length===4?b[3]:b[3]*52+b[4]+1000,k=st===0?q+':'+id:q*4000+id;
      const v=val(q,b);lastVal=v;
      let r=handCache.get(k);if(r===undefined){const x=hsIn(rank13(b),v);r=[buck13(x,mid?dr2(q,b):0),x];handCache.set(k,r)}lastIdx=r[1];return r[0];
    }
    // Adversaire équilibré : il compare sa main au reste de sa propre range, et défend juste assez pour ne pas être bluffé.
    const bal=opt.balanced;
    if(bal)for(let i=1;i<m;i++)for(let s=Math.max(1,st);s<=3;s++){
      const o=S.map((_,k)=>k).sort((a,b)=>S[a].ix[i][s-1]-S[b].ix[i][s-1]);let c=0,t=0;for(const z of S)t+=z.wt;
      for(let a=0;a<o.length;){let b=a,w=0;const v=S[o[a]].ix[i][s-1];while(b<o.length&&S[o[b]].ix[i][s-1]===v)w+=S[o[b++]].wt;
        for(let k=a;k<b;k++)S[o[k]].ix[i][s-1]=(c+w/2)/t;c+=w;a=b}
    }
    const betB=(r,dr,s,a,nm)=>r>.9?.8:r>.72?(nm?.45:.62):dr&&s<3?(nm?.2:.45):r<.22?(nm?.05:s===3?.34:a?.4:.16):a&&s===1&&!nm?.3:.06;
    const foldB=(f,nm,s)=>{const x=f/(1+f)*(s<3?.94:1);return nm?Math.sqrt(x):x};
    // Part du décideur à l'abattage, pots annexes compris.
    function settle(sm,tot,out){
      let win=0,prev=0;const mineT=tot[0],me=sm.end[0];
      for(;;){
        let lvl=1e9;for(let i=0;i<m;i++)if(!out[i]&&tot[i]>prev+1e-9&&tot[i]<lvl)lvl=tot[i];
        if(lvl>mineT+1e-9||lvl===1e9)break;
        let amt=prev===0?dead:0,best=-1,tie=0;
        for(let i=0;i<m;i++){amt+=Math.min(tot[i],lvl)-Math.min(tot[i],prev);
          if(!out[i]&&tot[i]>=lvl-1e-9){if(sm.end[i]>best){best=sm.end[i];tie=1}else if(sm.end[i]===best)tie++}}
        if(me===best)win+=amt/tie;prev=lvl;
      }
      return win;
    }
    const stack=new Float64Array(m),bet=new Float64Array(m),tot=new Float64Array(m),out=new Uint8Array(m),need=new Uint8Array(m),rz=new Uint8Array(m);
    let stat;
    function play(sm,c,hp){
      for(let i=0;i<m;i++){stack[i]=baseStack[i];bet[i]=baseBet[i];tot[i]=baseTot[i];out[i]=0;need[i]=0;rz[i]=raisedNow[i]}
      let cur=d.currentBet,pot=d.pot,last=Math.max(1,(d.minTo||cur+1)-cur),nr=raisedNow.some(Boolean)?1:0,live=m,s=st;
      const put=(i,x)=>{x=Math.min(x,stack[i]);stack[i]-=x;bet[i]+=x;tot[i]+=x;pot+=x;if(stack[i]<1e-9)stack[i]=0};
      const start=baseTot[0];
      if(c.id==='fold')return 0;
      if(c.id==='check'){for(let i=1;i<m;i++)need[i]=!acted[i]&&stack[i]>0?1:0}
      else if(c.id==='call'){put(0,cur-bet[0]);for(let i=1;i<m;i++)need[i]=stack[i]>0&&(bet[i]<cur-1e-9||!acted[i])?1:0}
      else{put(0,c.amt-bet[0]);rz[0]=1;nr++;last=Math.max(1,bet[0]-cur);cur=bet[0];for(let i=1;i<m;i++)need[i]=stack[i]>0?1:0}
      let first=true,at=0;
      for(;;){
        // Tour d'enchères
        for(;;){
          let i=-1;
          for(let k=1;k<=m;k++){const x=first?(at+k)%m:speak[(at+k)%m];if(need[x]&&!out[x]&&stack[x]>0){i=x;at=(at+k)%m;break}}
          if(i<0)break;
          need[i]=0;
          if(s===0){ // avant le flop : chacun compare sa main au prix demandé
            const c0=Math.min(cur-bet[i],stack[i]);if(c0<=1e-9||!i)continue;
            const jam=stack[0]<=1e-9||stack[i]<=c0+1e-9,q=sm.hs[i],e=eqTop13(opt.share||.2,CLASS13[q]);
            if(e>=c0/(pot+c0)+(jam?.015:acted[i]?.03:.11)+(sm.u[i*9]-.5)*.05)put(i,c0);else{out[i]=1;live--;if(live===1)break}
            continue;
          }
          const nm=live>2?1:0,k=sm.bk[i][s-1],call=Math.min(cur-bet[i],stack[i]),j=(i*3+s-1)*3,u=sm.u;
          let others=0;for(let x=0;x<m;x++)if(x!==i&&!out[x]&&stack[x]>0)others++;
          if(call<=1e-9){
            if(others&&u[j]<(bal&&i?betB(sm.ix[i][s-1],k&1,s,ag[i],nm):i&&ord[i-1].st?tiltUp138(Bt[i][ib13(s,ag[i],nm)+k],ord[i-1].st.bet):Bt[i][ib13(s,ag[i],nm)+k])){
              const z=bal&&i?(s===3?.8:.6):Zt[i][(s-1)*10+(k>>1)]*2;let to=Math.max(1,Math.round(z*pot*2)/2);if(stack[i]-to<.35*pot)to=stack[i];
              put(i,to);rz[i]=1;nr++;last=bet[i];cur=bet[i];for(let x=0;x<m;x++)need[x]=x!==i&&!out[x]&&stack[x]>0?1:0;
            }
          }else{
            const q=ic13(s,fz13(call/Math.max(1,pot-call)),rz[i],nm)+k,v=u[j+(rz[i]?2:1)];
            let pr=Rt[i][q],pc=Ct[i][q];if(i&&ord[i-1].st){const z=ord[i-1].st;pc=tiltGo138(pc,z.fold);pr=Math.min(pc,tiltUp138(pr,.5*z.raise))}
            if(hp&&!i){const x=sm.ix[0][s-1],f=call/Math.max(1,pot-call);pc=x>=hp+(f>1.1?.1:f<.42?-.1:0)||(k&1&&s<3&&f<.8)?1:0;pr=x>.93?pr:0}
            if(bal&&i){const r=sm.ix[i][s-1],cut=foldB(call/Math.max(1,pot-call),nm,s)-(k&1&&s<3?.22:0);pc=Math.max(0,Math.min(1,.5+(r-cut)/.14));pr=r>.93?.6:r>.86?.2:r<cut&&r>cut-.12?.09:k&1&&s<3?.12:0;if(pr>pc)pc=pr}
            if(v<pr&&others&&nr<4&&stack[i]>call){
              let to=cur+Math.max(last,.75*(pot+call));if(stack[i]+bet[i]-to<.4*pot)to=stack[i]+bet[i];
              put(i,to-bet[i]);if(bet[i]>cur){last=Math.max(last,bet[i]-cur);cur=bet[i]}rz[i]=1;nr++;
              for(let x=0;x<m;x++)need[x]=x!==i&&!out[x]&&stack[x]>0&&bet[x]<cur-1e-9?1:need[x]&&x!==i?1:0;
            }else if(v<pc)put(i,call);
            else{out[i]=1;live--;if(!i)return start-tot[0];if(live===1)break}
          }
        }
        if(first&&stat&&c.amt!=null){
          if(live===1)stat.fold+=sm.wt;else{let best=0,t=1;for(let i=1;i<m;i++)if(!out[i]&&sm.end[i]>best)best=sm.end[i];
            for(let i=1;i<m;i++)if(!out[i]&&sm.end[i]===sm.end[0])t++;stat.n+=sm.wt;stat.w+=sm.wt*(sm.end[0]>best?1:sm.end[0]===best?1/t:0)}
        }
        if(live===1)return pot-(tot[0]-start)-0;
        let can=0;for(let i=0;i<m;i++)if(!out[i]&&stack[i]>0)can++;
        if(s===3||can<2)return settle(sm,tot,out)-(tot[0]-start);
        s++;first=false;at=m-1;cur=0;last=1;nr=0;
        for(let i=0;i<m;i++){bet[i]=0;rz[i]=0;need[i]=!out[i]&&stack[i]>0?1:0}
      }
    }
    const opts=cands.map(c=>{
      stat={fold:0,n:0,w:0};let ev=0,w=0;const xs=new Float64Array(S.length);
      for(let i=0;i<S.length;i++){const x=play(S[i],c);xs[i]=x;ev+=x*S[i].wt;w+=S[i].wt}
      // Le joueur ne suit pas une habitude figée : on garde sa meilleure façon de défendre la suite du coup.
      if(opt.smart&&st&&c.id!=='fold')for(const hp of [.4,.58,.76]){
        const keep=stat;stat={fold:0,n:0,w:0};let e2=0;const x2=new Float64Array(S.length);
        for(let i=0;i<S.length;i++){const x=play(S[i],c,hp);x2[i]=x;e2+=x*S[i].wt}
        if(e2>ev+.02*w*d.pot){ev=e2;xs.set(x2)}else stat=keep;
      }
      // Plancher : après ce choix, on peut toujours arrêter de miser. La perte ne dépasse jamais ce qu'on vient d'ajouter.
      const floor=c.id==='call'?-Math.min(d.toCall,d.stack):c.amt!=null?-(c.amt-d.bet):0;
      return{...c,ev:Math.max(floor,ev/w),fold:c.amt!=null?stat.fold/w:undefined,eqC:c.amt!=null?(stat.n?stat.w/stat.n:0):undefined,xs};
    });
    let eq=0,w=0;
    for(const s of S){let best=0,t=1;for(let i=1;i<m;i++){if(s.end[i]>best)best=s.end[i]}
      for(let i=1;i<m;i++)if(s.end[i]===s.end[0])t++;eq+=s.wt*(s.end[0]>best?1:s.end[0]===best?1/t:0);w+=s.wt}
    // Bruit de mesure entre deux choix, pour ne jamais trancher trop finement.
    const noise=(a,b)=>{let m1=0,m2=0,w=0;for(let i=0;i<S.length;i++){const x=a.xs[i]-b.xs[i];m1+=x*S[i].wt;m2+=x*x*S[i].wt;w+=S[i].wt}
      m1/=w;return whole?0:Math.sqrt(Math.max(0,m2/w-m1*m1)/S.length)};
    return{opts,eq:eq/w,noise,S,ord,q0};
  }

  load13({"b":{"n1":"6G6D6G6JNURUadiijjvl0C0B0C1DLQQVYghhlesq6E4E7A6ACELMYajnlhss05070C0G8GLNUWfrhiss6H6I8FPUUcYbdjmnsttt0C0B1DFTQZTcegkpposw6I278LILMLXbaigptrse0F091D8FIOPVcehlqlum6295MFXTYWbZihqqrrss0235BFPTUWXZghpqsrss6374ICTOQSYVgflmstuu03246CIOVSSVdfomttuu","n2":"88798B8HHWPkeepooloZ00000002BCHJJQMbWeij9C98889IGQNdakporope010101028HFPNNOaVmli85899AGHOVYimkpqnlnk00001177EJIOMKTYddmq8B9688DILPWfhqqmplpq01011158GELLNaXdgnpk94A5FAQLWQhXnfljpooo04153ADLGQGXRffjjopoE8B6HCMJPNhZpkpopnrp18162CDJHNFZUkioknlp","gros":"4C5J5C69AFDJFCFFJ9F519191C2C2D4D578HEDJ5HoTtgvkupxqwvzxywurx7h7g6iBpPwTuWyjvrvtxFQDNALEOIQNTRaXfYfaY1O2V4T9X9cGXPjbiicoZJhLdJgSkZqhrrrtrsqns3g3d4a7jDkOhUueroqtsHBFBFDJHQOXWcdllnoqq1B1B4D8HGOOWgdkltorqGEGEIGUSbbpoqpuuvvvv3E2E5GBSXbcomppuuvwv","agressif":"0N0M0J3F9LFCHHLNJPLJ0D0B0E0D0F0A2H8LKPLL7sMsWvhxpuswvxwvvxpp5s3c6lAnIwHxRtoxnxtpDW8R7OCUGPOXRgVZaZai1f1f2V1N2b6XSmghhhiiFgGeDjOmYvlunvlrnlgN5e6j5b3g6nCrYrkrropRLGEBB9JFNMQQcbhheell3G1B294FFMNQUbghgeklIGLJHFTQigjhoommqrpo7G6J4FBQOgXhjopmsrio","regulier":"0B0C0A0A298OFTEOH9HJ06080415040F1I5G7AFH9bLqWoaqeqmrrqurtqks4U3Z3d6YAhGnLnTqapsr7C6A2D4G9NEUMROVXYSa1I1I2M1J2K2V8ZQWlfegDS7K5RAVPjbkgshpjmdf5J1U0L1P4R8aKpchkpklB88765CAECLKWWabghhh2817151A5CHKWWfbnhihCAA8A8KHYVcajjjjmmnn3A18283HFVNaijijjmln","loose":"0B070B3E6FAKFNHCKFIM06091C0B1D0C2E5LFBKL7pLkVqbvftmtrwstswkh2b3k1Y3VAcFnMkZwhvsj9I6H4I8OCNIULVTOWaRJ1F1N1I1P2G3VJbXheadXDU9P7UEZVngpgojnjjfh5N1P1T1g3c7mLmdplekgC99897DBKIPPVWaacdab1918073BBIPPbWbaidfbGCDA86NKYUfcggkjggmm2C1A166KDUQcdggjjgkm","serre":"04050203030749B1H0FD080301040205091120BD7fIebdYaZZWghnjjosnl4e8T8S9REZFVKeTdKqem06181709144AFMJMNONc0504151B0A192N8ORTYg044829185KKiVgcbfgcw132508472L6ZBXGVWgev7633113376A9IJQSXYVW261301132679MJYSYYaW66432198KIXUbchhjgjj362311487IJUfcghZgjj","passif":"070705092F8DGCFFHJG808070206070C1F2B7CG8BdNZWcUkZjetnrmsqmlP8c9Z5Y9T8eFkHhPpWmkS7C25152A5DCKKOPSTLQI1B190C0A0E1C7LHObUXL4D4D3B2PHYYedhdbcfYh3D193B1K4U7SIOQceiej98114386DBHHRRVWZbab280103162BGHRRbWfbdb876643JGTRXVhgZakjdd4726235GFRIVXghaYjdd","x":"7C98AF8B7492ADABA566666B2A686473CHBHA6C6jxltjwmtmupyxwxtzwzzcrYvVtStYqexmxyvzvzzNYOUGGCFCQHPOVTUXkZUKaMQCFEJBRGMPQWVbfdWksiwdqgmkrpuwvywvyyzitYvYsQnXqluprywxxxzrrcbTTHHJJJJLMVWZZbcnrVbWTMHPJKJSMYWcZdcyyyyppgfhhkjrrsswwvvyywyjpdfihijrrssvwvv","x2":"XbVUQWIKSiZxejajKJUYWaUWQUMORdZwdkZjQJSVjnomqyhzmpqqxxwwzzzzkloonxjzlorqwxwwyzzzPeRQNEOOTNcjgbfcopmpPcPSNHOLTRbgfdgcmpnojontokontusowxzzzzzzkmnsnlonsutpwwyzzzzzwwttcdJHUVNMUVkmjjgfvwptcdPHRVPMUVimjjgfzzyzrsXQcbnpebproIffzzxzrscQeblphbnroIff","m":"8D7D8E9FBKGSLRPSSTRL465555468DAGCMGVOMXYDeOeWhbldlipnrrrrroY5H6O8KCMFSKaRXWjbmmjDHCIAGCKHQMXTbXaccaV1617274B9MCPKOTZefilGUHRHUMYUfckgnjjjlil493F3H6KCNHQNZYdhikkICEADAHELJQOXWccghhi2C1A2A8EDJHOTWfckhliLGMHLHQNVScZigijmmmm2G2H3H9NESJZZgjjkmlm","m2":"JKHHFGCFGRJXOUQWUZUK020202045B6F9MDVNOYYCdNbVdZkblhqnursssmb1D1J1D3G8QEZLWSkYpojGJFJCFELJPOaTbYaddaT0406164B7KAPKOTaefjmGSIOEQHXSebjhqkmlkhk170D1C3H9KEOLZYeinojLEGBEAHENKSPZXcdghij0E0B2A8EDKHPSXedjhmjLFIEGCOLVSeakikkllnm1F0E1C9LESHaXiikjlim","h2":"zuzvzqzQxfiRJ450BBHFzuzuzqzZvcgSM590ABHHzzzzzyzpyntwpyqpllhizzzzzxzqyotvqxpqmliheytzyxzquSWD7797B270iyryxxyorUVFC796A380zzzzzzyuoYRKZTZiilPSzzzzzyxumaXLYSahdkTPvvuvaaMLQQGG88AADDMNvvrvcaQLOQHGA8AADDJNzzuummdcQQMMYZYYZZefxztunmdcSQPMWZYYZZcf","h":"xyywyjzbyRtLSGB7H5GMTvZvjsgpoiqYqNoDk5TMyzyzzxzuzksWgWefdbhdozpzrysvurufxeuetXegnwvyxxysvhfLIJD8DA6BBZCmHgTnfnmaeNZGOAJ9uywzyyyxvbcKMIMNNSTVguWyVudwjhoXkSePVLPVxqwpliYUONEGCHFKDMKLaqTpSiGUKNOGdHbKhMPLyvwspmebNMCGFKMQbgbfnvXsVmSbLMbGgKhQpgpf"},"s":{"n1":"TW0XS0XS0ZQ0bO0aP0cN0cN0cN0bO0bO0aP0ZQ0cN0dM0eL0cN0cN0eL0eL0VU0cN0dM0eL0fK0eL0fK0gJ0eL0fK0","n2":"7bH5fF7ZJ6cG9bFBaEAbEAbFBaEAaE5fF8cF8aH8cFAYHAcEBZFDZDAbEAcD5cJAZG9YIAYHDYEDaCEYCFZCEYDFaB","gros":"6Gc8GbBHXCIVCIU9HY7JZ6Fe4Di38o0Ob0Le1Hh0Fk1Gj0Fk1Dl2Bm19o28p2PY2Ke2Ei4Eh4Eh4Eh5Cj6Ak69j69j","agressif":"Fg4Hg2Kc3Ja6Gb8FYCCaDCWHBWHARO0kF1gI0eL0fK0dM1WS1UV1OZ3Je2Ej0Ob2QX3VR3YO2RV2PX3NZ5LZ3Jd4Jc","regulier":"QZ0Kf0Le0Le0Le0Gj0Fk0Cm1Dm0An23w02x06t08q04v02x12u22u31r72t40y11y03v11w12v22u33s44q63o83o8","loose":"Kd1PY2Ld1NZ3Id4Ge5Fb9FaADbBCYFAgADd9Ag99dC9bF8aI6aI7XL4YO3YO6bI8WL8bG7bHAWJ6aJ7YL4WP4VQ6YL","serre":"Kf0Mc0Md0Le0Le0Nc0Gj0Hh0Gj06r21x19p04v08q03w00y11y01w13u22u31x10y11x10y10x21v31w22v21v32t4","passif":"ZQ0TW0UV0WT0SX0WT0YR0WT0XS0SX0hI0nC0oB0lE0mD0hI0eL0WT0XS0Nc0dM0cN0lE0fK0cN0eL0UV0SX0QZ0QZ0","x":"JKMHLOIIPJMJJKLLOGDSK7VN5RT4PWUFGOIJNHLQJGQIGLNHCOP7OV5LZ4OXRP9RP9SMBXJ9c9EW8LL9V86kA4lAAf","x2":"5iD6dG7cHDWG8dE4gE3eI1aP2XQ1KdKQEKNIMLIMKJPNCNKIEMPGNNAIX6IcMQDSO9aH8WN6i89T6QJDUEBZG9bICV","m":"SP8RR7QS7OU7NU8MU9IWBDXFDWGAYGMU9PQANRBLTBJUCFWDCYFAXI8XJ6ZKHSGITFHTGEYDFWFEXEBXHAWJAVKBXH","m2":"Dh5Jb4OW5NV7Gb8Ga9EaBDYEFYCCYFQS7UO8NSAIWBGWDDYEBZGBYG9XJ7ZJISEITEGUFBZFEXFCZEBZGAXIAWJBYG","h2":"Ek1OZ2cL2aJ6IX9FSH8NU28o28p3Hfx11y10x10q62k77i99KAVABdA5kH4eWK9YI9bF9OPCWN6OQB5Ge58m86l89i","h":"n93o83o83mA3lA4g8BWDF7Gc3Ej3Kcv22t41u51r62mA3iA7aAFGDX9Fb5IbWEFVIBVFFSP7bCBXGCBGZ8Ag77l9Ag"},"c":{"n1":"LzKzOzQzkzqzwyxxywzxMzMzLzSzmyuyyyxvyvzyJzLzMyVwlyqzyzyzzzzzMzMzNzYzrzwyxxxwyvzwHyHyHyLygxrywyyzzzzzHzGyHzLzgzryxwyyxxzyGyIzFzOsgxrwwxyzyzzzHzHyIyNxgyrysxxytzyz1d1Y1b2WDbMoXvuzzzzz3Z2j2i3cGqHlYvuyyzzz0T0U0R2FFHPadWnzwyzz0N0U0H3C8EGESSkrvwyz0T0P0O1G8EEaOQhqrxyz0L0O0B1G5G7GDTTnpvyz00000080IGP0YYljstxz060Z060000208AMvksxz9z8zEzdyrxwyxxxxzzzz7z8zFzdyswwvxxxxzzzz8z9zQzpzwyvvxywyzzzz8zHzczsyuxwuwyxyzyzz7y6yCybyovvvwsyyzzzzAw8wCvcwovurwvxwyyzz7x8yGyYypvsuxvyyzzzz9wAwHvcvpvtttvywyyzz1Z1f3bEZOlRSgnvxwzzz2k2d3dNXSmUfgjywxyzz0N0R3RFSLWLQiiuwwzyz0R0M3KGFHSPUbfuttuyz0P0M3N7MEQLKXdovvzyz0T0J2I89FLFETRjrxzzzI000A0EVFVHXbqozyzzz0000000030DEOObZppvz22CCXYqquttsvwyyzzzz22CCaXqpttsswwyyzzzz82YEoavrxvuuwvzzzzzz63fDpbsqytxsvwzyzzzz12BBUVpptttswwyyzzzz22DCSXnprsqswwyyzzzz52JDcWnquuvtxwzyzzzz51GFWWmnsttswwyyzzzz1139JRemiqgqpuyyzzzz217AQQflboroquyyzzzz0062HKbejloksqwxyzzz2085MMaeibpstsquyzzz00105DAPGVPVRZqvyzzz1023BHHPGJWeUWltxzzz000030CERRYbbhrvyzzz00000070LONOLHUVozzz","n2":"IyRyeypzryuyyzzzzzzz8x6wBxFxNwPwjxyzzzzzPzUzgzozpztzyzzzzzzz8z7zBzFzLzXzjzvzzzzz9uGxSwbxjvmyyyzzzzzz4o2h4r4kAtHubvxzzzzzAwLxTxdyUxlyxzzzzzzz3l3j4n5lDoJtbvtyzzzz4p8tGuSyWxdyuyzzzzzz0d0c1g2f4q9tZtvyxzzz4sHtHvYyWxgyvzzzzzzz0a1Y1a2d4eBrVtrxxzyz5q7sGvUyTzfznzyzzzzz0a0R1W1c3iAqUrmxxzyzBzSiQ8kugzozwzzzzzzz0N0300000040LCgkszzIBuUwkxryuzvzzzzzzzzz2u2t5wKwOtivwyyyzzzzHzWzizpzvzyzvzzzzzzz2z3y7zHzUznzvzyzzzzz3XDgXrfvqxvyzzzzzzzz0M1O2T6kIbassvyzzzzzAaDlStbwqyyzzzzzzzzz0L1O2U7dKedqnvyyzzzz2C8ZLhXtfwsyyzzzzzzz081D2D2OBgKpiyzzzzzz3HBYLfQsdxszyzzzzzzz0608192G8WNnhwvzzzzz3FBVJbXrZxrzuzzzzzzz0607081D7THmbwvzzzzz00E0GIHqRzpsrsyzzzzz0000000000H0abpzzzzz001021G9dUohyxzzzzzz0000117CMOcfuwzzzzzz001132QFhdqoxyzzzyxy000021FBQPjfuvyzzzyy00001179SRghxxzzzzzz000011A7CNaevwzzzzzz00001178VTmhyxzzxzzz0000218AJFcdtwyzyyzz00000166KNffyxzzzzzz00000047AFXcrwzzzzzz00001055NLhgwyzzzyzz00000044D9ZZpswzzzzz00000025IJYesyzzzzzz00000023CAQVprwzzzzz00000040IIdcruxzzzzz00000020BAMNczzzzzzz","gros":"LzQzlzxzvzyzyzzzzzzz8v6w8xNxdypzvzzzzzzzMiSugwhyqztzwzzzzzzz5r4x9zLzaznppzyzzzzz9y9yUzrzwzxzyzzzzzzz3p5t7t7vRzgzpzzzzzzz7kAtSvUzizizwzzzzzzz1a4n8qBvOyZznzxzzzzz3s4x9ybznzvzyzzzyzzz1j1b6l5tNyfzlzyzwzzz3j3m6wRxYyczvzzzzzzz0V1R3h7wGzSzlzwzxwyz3r4wEuUvkypzszzzyzzz0T1C1I1a9wQzeetzwuyz0b0e4qImNwQzqzyzzzzz0I0000000030ZzzIzzzI4kFjSwiwpwuxuzzzzzzz1P2b2n8lNtlyszwzzzzz5UGaRoVgnqnvmyxwykzt0Z0q1q9XSrgzlzwzzzzz6N6dKsatovuvxzzzzxzx1D2J2i8kOrXwqywzzzzz4EATFjLnbpasryuyzszw030B2Y7eJjTskxsvxjzy1D4XAgTvevkvvzyzzzzz061G3S5fJnWroyqzyzzz1G7M8aFkWubugyryyszu1623163JEhSnevlmuzzz1C5RBcMrUwdwpyyzzzzz0001042FAcNlhvonuzzz2R7B3G7PJtTWYzknvzzz000000000000VIzzzzzI0032B6PFcOojvuyzzzzz001136AGJVcgiqxzzzzz1042AAYQZZommptuyzzz000040FGOKcifaptxzzz002265EGLOigvtyyzzzz0001156CJKUflsyzzzzz001245FENMchkrsxzzzz00001077JJUUghruxzzz001124HEIJXctsxyzzzz0001119EDHQTkrxyzzzz001131CHLITWepvvyzzz00002088FFKLXXrzzzzz0001118GEHPVjttwyzzz0000104599HJbfqvxzzz00002088GHNMYYpvyzzz000000000000KIzzzIII","agressif":"MzIznzwzwzyzzzzzzzzz4z8z8yOuVupzszzzzzzzLzSyjvqyozszxzyzzzzz3z4z9zKzSUkpsrxzzzzzAzDyVyszvywzyzzzzzzz4y5x8wAqMxfzwzzzzzzzAxCySvgzlzxzvzwzzzzz0z2y7tBoLuezszxxzzzz5w6mHxcynzuzvzzzzzzz2k4c7g7mFsJzkzyzzzzz4p7oKvLxdykzmzyzzzzz0c1Z2e3qBuJKZzvzzzzz3p4nBwLylxmzqzyzzzzz0K1Q3d4lFrCJdkqzzzzz0i3pAwHsXxgzmzwzzzzz090S05107D95Zzsrvzzz4kEndtpwsywzyzzzzzzz1R5O6XFhQrcxvzyzzzzz5pIYXZempqpyszyzzzzz00164TDsQzazqvyzzzzz2L9eNsfunvrywzyzzzzz1F4P4WAhJpjypxyyzzzz3RAREdXmeqqyqzyzzzzz0A0E2N7OJYdwnzwzzzzz262IAsNsespsvxxyzzzz181C3R6eHoPrjpxxzzzz153D9TOiYphunyxzzzzz0B040A4OCnLxZotuzzzz122J6kEoVrepqwyzyzzz09091J3VEoHmbdvqzzzz02183JDXQoZzizvzzzzz00000036CNEBXbtzzzzz0031C6UIgRqiuuyxzzzz0021478IMSahnpwzzzzz1042HCQUYcfonpmrxzzz00104465HJVSilkhszzz001156GKOQggutxwzzzz0000245CCKUciswyzzzz001045JGMNhghpotyyzz00002079DASYaYklwzzz001034KGMLWasqvxzyzz0000227GHJIQoruvyzzz001153GKLLbYcnrssxyz00001054CFJ7Zcgzqnwz000153AIHLUVjswvyzzz00002255CEJKglszzzzz00105589HGTVZZizqkwz0I00000050KFizzIIIII","regulier":"GxGybyxzxyyzzzzzzzzz7y4q8tPxWymzwzyzzzzzIzLzZznzpzszyzzzzzzz3E1i7wLzVzlpwxyzzzzz6wBxTyrxwyxzzzzzzzzz4u5uAp9uRyZzqzzzxzzz7wDyNyUydymzyzzzzzzz0z1u4p8tIxYzozxzyxyz3s3yGydynzuzxzzzzzzz2i3uAp7wGyWzhzuzvxyz2u5yCzOzZvmwuzzzzzzz0R0m1q4xCzTVfhswvvyz2v3yDzLzYwsxwzzzzzzz0X0f2h3vAzNbhjqztvxz0z1z7zFySilouuyzzzzz00060B06065AVhmkqrrI6YGkbukxtyuzyyzzzzzz3N5N4jDpSpbxorxyyzzzAUNebilpnyuzxzzzzzzz040R2a9VNSbullvwzzzz0G4dKudvpxszvzzzzzzz0E3L4p9uKrWxsxvyzzzz1F8YMidupyrzuzyzzzzz00173T6kGrVyjzvzxzzz1F2cAiOofujyvzzzzzzz0B2H2V6eCrSspyywzxzz1F5YBdNihtnyvzrzzzzz00020727BCVmlwszxzzz1G6U8bJmStnysyuxzyzz10131B3T9iMmfvvnyyzz20677NIaVmnzszlzwzzz0I00000020B9QTeVtrzz10A4GAUJjRplxvzyzzzz20475A8FZWhitrxzzzzz50BAEGTZkiqqnssxzzzz00000070Wdjknnpovzzz104499HJNSjhvtzzzzzz1023375DHLWfguyyzzzz204399QIROljlrxxzzzz00002099JGWbdVuzzzzz002366IFSNbcssyyzzzz1022255EDNOXsrtyyxzz103276IJVSbcgptyzzzz00001053GGQOeimnwzzz1012158GIQSZnryzzyzz000000338BHHiquurvyz000020E9MMUTbequyzzz000020BKCCA0VVozjffI","loose":"Rzdzuzxzxzzzzzzzzzzz9tCyGzSzXzrzyzzzzzzzXzhzqzvtxxyryxzzzzzz7sAwGxQwZxpzwzyzzzzzDxJzgztzwzxyyzzzzzzz5s7y9zEzQzezszzzzzzzIyTzczhzxyurxyzzzzzz5s8wAzGzRyfonwxzzzzz6u8vMzjztzwzxzzzzzzz2s3v6t6vHyPzqzpzzzzz6wFwSySzsyuvtyxzzzzz1z5w7r6sGvSRjorzxzzz2s4s9yVzmzrzxzzzzzzz0q1q3r5uDwJzczvzyzzz2t8tEyRzizrzuzxzzzzz000003153796QRrzzzzzHkSojykxuxvyxzzzzzzz4U3h4lDqXriwryyzzzzzLfUfkrhxmynvtyvzzzzz0T1i4qBuUrgxpzwxyzzz4VCqRviupvuywzzzzzzz1O2e3dClRwaulzxzzzzz6TDeSpcviwwtvyyzzzzz0F0S2bAgPucrnwvzzzzz1G6ZHnWvltpyxzzzzzzz0B2R3Z9lUvbxqzwzzzzz2E8QEqWuipmstyzzzzzz000F1c9kRobrnxwzyzzz1C4L7gHmavhyuzvzzzzz000A1H6bIoYyrzvzyzzz103E6gInXkhpmxwzyzzz000000028BUZlrwzzzzz0042D8WLfVnlxuzyzzzz101238BJFRcehrxxzzzz1054CCSVXdjkouyyywzz00001076JGYegdtzzzzz002278JJUUkhutyyzzzz0011266GCQSgjsvxzzzz002167IKUTdirsvyvyzz00001076FESRilsuutxz001166FGRRdestyyzzzz0011256CINUZpptxyzzz002166JFMRUbmrxxyyzz00002277GFQPjotvyzzz003136BENQRbtryyzzzz001111679HMPZptvyzzz103353CCIKROhpwzzzzz000000001078DFFIzIzz","serre":"4wHwXzuzxzyzzzzzzzzz5HBzAzCzTzczqswvzzzz9MMuVrlxrztzwwyzzzzz0A0J4zAzMzbcosxzzzzz3y6uPyqywzxzyzzzzzzz4vAvCxDxKxVzozszzzzz4wArKpZylzmzvzzzzzzz002J3k3w9zPPiosryzzz2y1wFsgvmxuzxzzzzzzz1z2xDtBlJvLzhqwwzzzz1z3sCfLucxmzpvyzzzzz0V0B0N0U0774Wctzzzzz1z3xFtTrixpzxwyyzzzz000A2g3X8lDGSznwzzzz0K084DAfLuehnzwzzzzzII0I0000000000A0vzzz0O5kUrkwqywzyzzzzzzz0d6bBeDgPriznzuzzzzz0iGxYzkzszxzzzyzvzxz0V3H5h5DNTjmqtuvxzzz0F2aHoatqwsywzyzzzzz0M4U6fFeKubzbzxzyzzz1K8cJnZtoxuzxzyzuzzz000G0V1T8iPzbzszvsxz0E2T8iQkbxrvuzzzzzzz0E2Q5Q9VGpUwnypzyzzz0F4UAYOjeupvwyyzyxzz0000001068NSkzppuzzz0E3R6iFjUukwsxvzzzzz000B0B1I7fJzbzonuzzz000I0S9eTXiztzwwyzzz000000000050KKpzzzzI0031K9aNkctrxxzzzzzz1041BEMSLXprsvwvyzzz1072ONdepotuvtxzzzzz0I0030ACGBfpsswzzzzz001178KMbZqnwuzyzzzz001146BHQWmptutxzzzz102187LKccqrnwxxyzzz00000030LFioliqrxzzz002155IHSUflruywzzzz002144AFKPXdhppvyzzz102175HIXSlgsqnvyzzz00000060NNeihkaOozzz101134BHJQfesrvyzzzz00001054DDUYglqpwzzz000010A7QMlntwpjszzz000III0I0000H0uzzzzI","passif":"9zHzgzwzyzzzzzzzzzzz3k7mAsJvcmlrwzyzxzzzDzOzfzrzuzyzzzzzzzzz0z0B4zGzaznnuzvuwxyz5v9wNypyvwxyzzzzzzzz3p5rAs6vImbxnzzzzzzz6yBvKvfymzxzzzzzzzzz0j1b4n7tGlYrmzrxzzzz3n5sGxezmzuzxzzzzzzz3b5n8s7wIqIllxyzzzzz3o6kJoOyczqzxzzzzzzz0h2U2c2sAzLMgnwxyzzz3m5rBsUzeyvoyxzzzzzz0O0b4e6wDwKjdnxzzzzz0t2aCdMqYzpsxzzzzzzz0I0000000040OMqzzzzz5UErjvoytyxwvyzzzzzz2K8RATGlVrjxnzuzzzzz6XSlmwrzvzvztzxzzzzz00042aBuWzjzmzquwzzz3I9iOuexsxxvxzyzzzzz2F5Q6ZHhIpeuqzyzzzzz4MFeTteyrywvpxyzzzzz001B3Q6aEpXxlzxzzzzz384VBsRvfuqxtyzzzzzz153O3OAcKhZwoztzzzzz276UDmPvgwrsryyzzzzz0000022AE6YVlnrtvzus275X8iPqbvbypzzzzzzz0308286CAGMhlzuzwzwv041H9ROhakdanuxzyzvu00000000209AazzzuzWV3162G9ULgVnjvwzyzzzz23445ABIOZehovyzzzzz6696HHYYkmqpwvxxzzzz00000010C9VSlovzzzzz012288JKTViiwuxxzzzz1011365FORbfvvyyzzzz103187QKfUojuwvxzzzz000020A7Vbefswwwyzzz002156IHQReepswxzzzz1012349FLOYcnpvvyzzz102285MJWTkgqqvwyzzz00001077QNfdprwzzzzz101255BHPQRclovvyzzz00102266EKMNdkouxzzz001054DCRRbZmouxyzzzII0I00409C5060WVvzzz","x":"FuMpeunyturuwvwyzzzzBuEjHuRyftoogvwzvyzzGoLlWsUxgwkxpzvzxzzz451060JJXchoczozplsz8rAjErbylwpsuuyyyzzzBp9fAqHycxhmktqxyzzz6j8c8pFwQyYukvvyxzzz7V4K4jAxIwTkduoprvxz4t5k6rOueuowtwwyzzzz4s4l8qHuTtmsoxvzyzzz3l3l3p7qKuUypzxzyzzz0D07134k8DLNkzvzwuyz4s5n8rJtUunxtzvzyzzz0I00080B09DzfbmqxzzI0Y0o134m9rQzlzrzzzzz00000E0KCzzzVzUVrzzz6LEZVlftmuszwzxzyzzz7NBdMlcqYuoywzyzzzzzAHKYQicpmvnyuzuzyzzz377pEzUhVPilvztrwzzz2G6RGgXqiytyszxzxzzz2H6OEcSpfxgztzwzxxzz2C7S9YNqixfzpzvzyyzz040G2NEaWqVSlruvxzzz2E5K6bStdviusyyzzzzz3D4K9aNnRuhtmxxzzzzz2C3P5cBmOudukxxzzzzz050P0B0322JccYvzzzzz3D4M8XMnavgtrxxzzzzz000000269GQhgXwzzzzz0B0U0O0b7EOzdzrzyzzz0z0C06000IB0WVhktzzIWNaNSMjgspstxxyyyvzzYdUaORWgksurwxyzzzzzGEFORQlluupqrwyzzzzz0060JHXalqnnolvzzIIILMHNKMefnrtpxxxxuxzzFHDDKJSbmnptwxwxusxz7CBCLJgespoqxwxxxuyz3087JHbbpvohvzzzzzzzIGACCDVUrmfmtvwxxvyzEV75D8TTkuicotvvxzzzC8EAGDVXmueaqvxwyzzzMVHHIFQSYzXVkzzzzIII8B8777HOinidstxwyzzz667865JGdikirtwzzzzz9B9C98JJbiYdrtxzzzzz00000060HVA0czzIIIII","x2":"IxNvVxgzjzszquyzzzzzbhbpbegigboznkuzzzzzMVFWLVRQbgpzrqwzzzzz0I000IIIIIIIIIIIIIII5tHrQvgypzqzvvzzzzzz9wItSxfzozrrvwyzzzzz8mDjKmPvkzppwwyzzzzz00000080XkqIzzzIzzzI5n6sNyizszozxxzzzzzz4n87Lzfzrwqoxzzzzzzz3a6WEnOxdqklxzzzzzzz000000000060tzzzzIzz4n8rLzfzrzqzxzzzzzzzIIIIIIIIIIIIIIIIIIII0000000000A0rzzzzIzzIIIIIIIIIIIIIIIIIIII1T5hdtcxqstiqpyzzzzz0VIZjtqrxzxzrowzzzzz0VGZYnehswqztvxzzzzzIIIIIIIIIIIIIIIIzIzz0R6bFoWumsnjtuyzzzzz1S6mGsUwhrnessyzzzzz1O5jBrQnepdjrrxzzzzzII0I050K0fNVvzzzzIzz1Q2QAnSvkskktswzzzzz0Q3MAfOWirpnuwvzzIzz0K2L7eMhbmUZmuuzzIzz000000FIJV40000IzIzz0Q3MAfOsirpzuzvzzzzzIIIIIIIIIIIIIIzIzzzI000000FIJV50FKVIzzzzIIIIIIIIIIzIzzzIIIIIaYQWG4cdopwsyzzzzzzzfkTVRIceoqyzzzzzzzzIRVCHF8ZequutvzrpvzzI0I000IIIIIzIzzzIzzzIUVTV67adnnqrxwxwyzzzXVObB0VcmpqoxzzzzzzzMMGO50UcqrnmwzsuxzzzIK5000IIuzkfpzhffIIILIJVF4SWcjmlrvyzzzzz00C0KKPVSKhknnuzzzzz9ABA99NViijinpmkuzzz60CF60VIzzzIIIIIIIII40JKCFKMXRhjootzzzzz80Zz90HHZfiinzzIzzzI70FK80JHenjinzzIzzzIIIIIIIIIIIIIIIIIIIII","m":"LzUxkytyvxwwxzyzzzzz6v5t9vGxPtWxhwuzzzzzKxPpavUscxfviyszvzzz6v6nEpKxJwTxkxmytzzzAwFwTwlxqwsyxyzzzzzz4o2g3r5mCrLudwwzyzzz7uEtDqNwSygvozxzwzzz3n3k5o6pIpJsawpyuzyz4r7rFvYxgynwtvyzyzzz1b0d1d2h5rAqZstyxzzz2rCpAqArPxZxlxuzyzzz1d1d2f2i6gCrVuryxzyz1s2s7sPycypxvxzyzzzz0a0R1Z1j6n7mTsmyxzzz2q5q9qEpPqcypzozyzzz0S0J0P0Z3G7JNQjzuxyzAoNtfwmysyuzyzzzzzzz2p1q4sFwNtdyrywzzzzzAbJdRnMwVxmypzxzzzzz1n2r5tCrPxeyqytzyzzz3SAiQsevpxuywzyzzzzz0J0L1R5hGdYtowxzzzzzCH5WDgQuewsxuzxzyzzz0I1M2W7cJjatfwwyyzzz1C5WFkTtfvoxwzzzzzzz070A1D1NAhLpixxzzzzz2F3JAXFnTnfsmzxzzzzz06091E3LAZQohwuyyzyz175H5ZIlUxeyqzwzzzzz0306061G6cGmdwwuyyzz163I5NFfQlWrixqzyzzz020501044TGaZcolwyqq2162B6SHhVqkxwzyzzzz0002156GJRZgsuzzzzzz2225BAXRfgkpswuyzyxz000032FALNhctsxxzzzy011256FHTUjiwwyyzzzz0001146CBOXfrvyyzzzz002156KGaUljsvwyxyzz0000219AKHYbqswxyyzz001144EDPRdfuvyyzzzz0001033CAKRartwyzzzz205174JFTQeeltvyxyzz10112166GERVlotvxyzz1021349EPPVcquyyzzzz000101368HGScqtxvzzz222334DBNQUYhnuxyyzz0000003388BBQUltttwz","m2":"NzUzjzuzuzwzyzzzzzzz7x6xAyHyQxYxoyzzzzzzSyGxQwbtmyqxyyyzzzzz7y7yBzGzNzfzozwzzzzzAvGxUymyqxszxzzzzzzz3o2i4r5mCsMvfwyzzzzz7xIuHpPycylvvzwzzzzz3o3l4o7qJqPtcwryzzzz5p6rHwZzhynzuzzzzzzz0a0b1c2h5sAubtuzxzzz2oBoEkEyXrfyqzyzwzzz0b1a2d3j7gFsWutyxzyz1r2r7vPzezqyuzzzzzzz0Z0Q1Y1j6n8oWtoyxzzz2o6nBnKqXokvlzxzxzyz0S0J0L0S3C7JQQmqvxyzAqMuiyoxtztzyzzzzzzz2s2q4vHxQuhxuxyzzzzzBfOYVifvlxkytzyzzzzz2n2s6vFsVymztyyzzzzz3TAjRtfwpxuxxzzzzzzz0J0L1S6iHcasqwyzzzzz8N6PGdYriwtxuzyzzzzz0I1M2W7cKibsgwxyzzzz2C5WFlTthvpywzzzzzzz070A1D1NBhMpjxyzzzzz1A3F8WLnasesozvzzzzz05071D3LBaQohvuyyzyz184I5ZJmVwfyrzwzzzzz0306062G6bHmewwuzyzz012A5SHgSndrlxrzyzzz000000045UHabfqlxxpq114295PFfUpjxwzyzzzz0001146FLQbgsvzzzzzz222358SOdenosvuxzyxz000021E9QOjeutxxzzzy001155EFSSihwvyyzzzz0001137BBOXesvyyzzzz310134HEYSlirvwyxzzz00002189JGYbqswxyyzz001144DDOPeeuuyyzzzz0001033BAJRartwyzzzz003144EEMPdfltwyxyzz00001054ECTUlotwyyzz0021348DKNScpuyyzzzz000001257DGQcqtxvyzz102243C9KKaWdmvyyyzz0000003387GHRSltttwz","h2":"HnMqExQtQvczrzxzyzzzMYNUMzTzTOhduwyzzzzzA8BtAnCsHQVRmrssxzzz0I0000000IIIIIIIIIIIIkIk6s7qWxWzgzuzyzzzJlHo8v9pSvazhgrvxzzzAmGm4g3kKoOvbehtusyz63EP49030V060070pzzzKd9e4d9oJpVvVzrvwtyzIM7X4U9IHLQXTSmtxzzz9E6Y3L3jDgFNLNekinwz000003289F4000FIOKmzIM7X4U9sHzQXTzmtxzzzIIIIIIIIIIIIIIIIIIII0000082W9F4000EIOKgzIIIIIIIIII0I000IIIII3Y1h9p6jSxXzuzyzzzzz382v8w8iMWVUpvyzzzzz2I3G8NETFMLziprqxzzzI000000I0E0KKzzzzIII3d2f8e7dQwkztzyzzzzz2c2f5kAnXxnztzxzzzzz2Q2H7HEfLxbzlzozxzzz0050E0QW40000070tzzz5fBf3d5cPwcztzwzzzzzAFIt6f4BIWfasuwzzzzz496J5N7KBKRQiqkkwzzz0002090750DF5000VzzzAzIt6f4PIpfzsuwzzzzzIIIIIIIIIIIIIIIIIIII00070N0770DF7000VzzzIIIIIIIIIIIIIIIIIIII103487DCOQrqyzzzzzzz003099CCPJotyzzzzzzz0020ABGHSJnqtsyzzzzz0I00000IzIzzzIzIzzzI00527ADDTRpsyyzzzzzz205576ECUTnpxzzzzzzz1023A7IEQMjosxzzzzzz0020GKmzkIdfhVwzzzzz1044DBFFXSutyzzzzzzz0070EFHCbbvzzzzzzzzz0030EGGFLOpvwuyzzzzz00000I0000HIzzzIzzzI0070JHOGfcwzzzzzzzzz00VItzifuzzzzzzzzzzI0030QzIOB6ezzzzzzzzI000IIIIIzIzzzIzzzIII","h":"HkSoVkMjRjTlcwqyyzzz4c5b6eAiJa9j9payyvzzBsHkKiEhDmGKKPczlkrz3S4PAZGfDZ7nBqVwpxyzEtLrJdDfJjJfbtsxyzyz5g8Z4e6fCb6k9udyszzz6BAj7WAX8dDuKzizftwz4g5X5Y6c7a2152RYhhpzDzUrEdDf9jAbGllwuzzzDqFo6j4j6g3O6fSsttxz9zHr9h4Y3g3UBbPqlmuz9L5z4r1a031148FChrxzHzPpJeMh7nAVQfkswzxzIz7w7q8u4445AqTSuzzz006M9k6T2255FLOMmswzIIII0I0000000070rzzI4g4n4oCrEwcwtyxzzzzz0Z0b5d3n2sAyRznzyzzz7R3Z2r3z6zVzfztzxzzz0a1Y3h2o2rBxMzgzwzzzBb2o9h6l8xWvlzvzzzzz2U1c2S1i2sAvPykzxzzzFR4g5h4g4mQvkymzxzzz4M1T0I0X2vBLLOXbpzzz6i4mCj5l6tWwlyxzzzzz0W2Y4V1f4xLzZzozxzzz7c4gBc4kBmKxczuzyzzz0V4BAb696830CAakuzzz2gBiBlAuDzTzkzuzyzzz509H5K6B3078NAjntzzz9zBbDVFOCC74MIltvzzzII0I000I0I000IIIIIII003124LBgZrlyxzzzzzz0001105AEPPfntyzzzzz0012A3QRbdjqxzuxzzzz0010455468G8glvvyzzz001154BGbbooyyzzzzzz00002344JOdfnuyzzzzz001057KCabnmwyyyzzzz0000309A88H0iivzzzzz002097LEaZnmyyzzzzzz002088FFLPjivwyzzzzz0020A8NQfcnlxzzzzzzz002068B0ROZfpzzzzIII0040B9PPbaklyzzzzzzz000020DFJHabwzzzzzzz002079PVklljtzzzzzzz0I00000I0I000IIIIIII"},"r":{"n1":"000000000000001030MD000000000000000041MC000000000000000066FK000000000000000040F0000000000000001042FK000000000000001030G9000000000000001030FF000000000000001042BB000000000000001040CD0000000000000000428E000000000000001065AD00000000000000103543000000000000001144BE0000000000000000248400000000000000206788000000000000000010690000000000010052I7LD0000000000110164HBIC0000002000342182D3E70000000010411176F8JC0000000000001053JAGD0000000000001043FAEE0000000000011182G7GC00000000001010C3B7KB0000000000102067G7GC0000000000401063A6AB0000000000402185J3FF00000000103030809AHF0000000000102157A5E000000000102020403000I000000010503090IPEB000000000000000020EO00000011221323BEEHEG00000011213333EDHHGG00002011329374DDBDEE00000011228474FEAGJG00000011113323FDJHIF00000001114323DEMIHH00003001316463EFEGDG00000011214554AEKIGH000000010163B39FHIEI00000000011433FDHLNH000011001167488A8B650000000000121069DFLO0000000010465BDA692000000000000120GKE9OV00000000102410483000000000000000207A4000","n2":"000000000000000138AS0000000000000000126U000000000000001040A000000000000000001046000000000000000019CW0000000000000000046Y00000000000000016ACJ00000000000000001358000000000000000037HD0000000000000000026B0000000000000000207G00000000000000001035000000000000000040DI00000000000000000046000000000000000000000000000000000000000I000000000000011499M300000000000000012ABO000000000000000159F50000000000000000239A0000000000000248D5N700000000000000025AIM0000000000000214D4L000000000000000016CGT0000000000000027G9N400000000000000127BJK0000000000000124G9J4000000000000001066EK0000000000000135AAK5000000000000001047EV0000000000000020CIC9000000000000000000000000000000000047FLDI0000000000000024EDNL00000000000000464C7E0000000000000022AADH0000000000000097NLKL0000000000000067DKRN00000000000000B9FLNJ0000000000001068CCQR0000000000001078UPOL0000000000000026MONP0000000000001178LSOO0000000000000030HMNN0000000000000167HVNO0000000000000021DKIJ0000000000000033BDHI00000000000000000000","gros":"2A1D070G0J0J1J7SDPaa0508050G0I0E0F1L4EPb1A18080C0F0D1C4HALNY0206050B0B000I0K31HK372A1A1A0A0J0J4bCPbk1414070G080G0G2W5Pbe29151808080G0I2U5SSe0502070C0707071L73Pb172A181A090B1N3Y9Zmj0304050B07080F1S8XYl181505080B090L1M7dQf000000030A0B0G0173LQ1819181909091M3YEpgs000000000000001085PY000000050I0O0N0740GI0I0000000000000I000I2132220A040A0CAXMeeQ0000000303090H3TGLaf203022080502112BAaLY000000000000041N68HF3123150207091JBYWeiT01010202030E0P4TQehb2122430906061C5QHefh00001105050C0F2FIafl00010304020B1G6YXeiT0000010202080J3TUalj0041070508081B3QKdYZ1022060505050C21IRXZ0001060403091D6UMcgJ0001040200030C21KXpz20761G0E0I0100108AEF0000000000000I00000I00000000210286CIOVFE00000000011077BDHQNN0000000011113645DKAF0000000000103510000000000000013266LJXWKM00000000001235HKYYWO000000000033456ELWOE0000000000223278KQgn00000000111276RMbaSN00000000011145FPaiga00000000011176BJTZNR0000000000103530IVVV00000000011156ISWeVT0000000000002244LKkn0000000000104664GQFC0000000000000I000III","agressif":"1G0D2E1L0J0R1W3cDmgg090505080K0I0K3SB9Tc0E1B1E1M0I0I1J3J87Wh0000000000000146AAMV3J1H2F1I0H0O1V6aBeej1H0E090A0K0O0U2Y59Sd2H1E1E3L0F0Q1V4S59Xf0F0C091C0H0H0I1230KX2E1A060B0D0O0P7UBYlj180402030B0I0G3B67bk1715050A0D0T0D2877bm000002050F030B1072Ti190A030B090G0N7J7Vbq040404070800011551Pf0204060A0H0e0J1563Nf00000000000000000000411425160A0G6QAbPSXk11020101060H1E3VFNUV31141815071A3G4HEJFP000000000000010H0300223226090B0E1U9iaXbj12120205090L0M4cPUda22221C080A0B1N4bMSWj00030604080H0H2THMWX21011705060A2Q7hWggo06010202040F1J7ZSpji1002040803071H5jJzPb0B01010405081A6VHPJH10010406030E4MBdOwfh08020102050G2990MSkq0000020808063B7cBI9900000000000000000000000000001174DEKPSYSV0000000011356BGJSQYc000000001135486AELOT00000000000000107C50000000011034GDTQaTWW000000000023CERVWbfa0000000011236CDNOUXV0000000000103477JFfp000000110143CDUUOSTV000000010023BCRXOJbd0000000100447AJQIIOS00000000002066DzKCVb0000000120448CHUHILP000000001122B9EKICVc000000001233556960FI0I0000000040JVVIIIII","regulier":"07091B1C170B0G2Z6mSa0106080503010K0d4TQZ070C1I1E1D090B1L42FR0000060D0601031754HM191C1F1G080F082S8gab170A0G07090A0D1a3gZc1A1D0M0G0G0G0A1P37RZ050H0M0H0D070A0Q31Od1D0A0K0G0I0E082N5lZd070C0F0B0K08071I32Vf1D0B0G0G0J0D081C43Na0000050F0T01000061OX0N0B0N0H0I08071N9bUe0E0A09060S00001R48Qh0W06080A070000128CMV0000000000000000000I2902140203090I5QUPPd0601010104090B2EMWRJ27121203090A1P4ED3GH000000000000042ADHNN03141414020A193RMSec02020302030B071DHNZg0213121407060J1FCGRX0000000208090F1579FH130703150403183SRZbb030202030409052HHXda1405030405030C2KDVNX00000000010D031085MQ140402050401092SXdYa00000103060D0427KSYd0000020503000339GMJI0I00000000000000000000000000204289BIJPRW0000000011224667FKQO00000000223346358CDK000000000000000020AC000000000112A8KHRRZX00000000001158AITTUY000000000011487FKQUW0000000000000010CKNO00000000312177LLXWZZ00000000121146FJTYVX00000000121236AHWVaa0000000000001076TfWV00000000233267ONWXXZ00000000111184JMPVRR00000000111132CFQZZa000000000030EFGK500I","loose":"181A081F07070J2J5FZW030505080406090C5UNP2E1C1D1I0E0F0I1C67JT000003060400001064KR261718070D16091E9GVS02040305060304092LHS6D1A1A0J090B080C3CMT1808080C090B03022GGI171704050B0C040B8GUU06040203070802023KNQ1807353A0A0E060F29MQ000012150400010V31JQ050506050C0B040D7AOV000104030703070I32NR0001161809060L0Z4VHM000000000000000030HV213306060408162QESIV000101020101051R5TI5212204050707142E4TBJ0000000000000000108B2213120617071D4IKRSY0101010304050A3NBOTP121211040909085C8TLg000000010505143E7QJM1101130101060G3CFZaX0001010101040F1FATTH0101010102050C1HBVNW0000000000040G1Q67FH010101010105095ACYVa00000000000208666LNO000000000002092G7bJO00000000000020BC90gz00000000001145ABCPDJ0000000000002336576700000000000013358D680000000000000000000000000000101165CBTONJ000000000011266BJSKM000000000011255AMQIK0000000000000010AIB800000000003255CBQRMO00000000001275ABIPOM000000000012248ACNNL000000000010346770MR000000000033258BNRUN0000000000112487KMZc0000000000121156EFQV000000000000000IzIzz","serre":"16070804050F070A3SSY000204060100000021HQ001224111000000052JR000005090600000020AH130A0717030E050A3SWW170A0606050C070B22LW170A3616470F080C43JU002020101000000020DK02050B07040A060964UX000408050300000043PX000307060400001044HQ000000000000000020CI00040B060300001086VZ000000000000000052Tl000000000000001063GKII0I00000000000040lz000102060404041FHGQe000001020308061E7JFG0000020703040E1S9OIJ000000000000000000000000030405061B1FFIMS0001020204090516AAEK0001020405051C2G9EJK00000000040F0K15492000010611021A0N3KAHQQ00020301020A0J1O8DKN00020402020C1S2WCBRR00000000000000107ALO00020802020G0T2UAQTS0004030103080310GEMN00060703010J0510EHci00000000000000A0vzzI00000000001165GEDDLX000000000011469EJENO000000000021459DA89B0I00000000000030QzIF00000000001154DCEDab000000000011658CGDYd000000000011446CBBQY000000000010463099NV000000001001347AHDid0000000001102344GFho0000000001001244GFfn000000000000000040gz0000000001004386GGSi000000000010334760IM000000000010335650CE000III0I00000000000I","passif":"0H0604081200041M8VPU000003040300010824CL000003050300071O54FL000000000000000010351L0707140200041J4SVR0E0705050200030H2JKR1G0805020100081M2VHT000002030200050220CI1D1B06150200030B3QKR1809060A0400000021HK170904040200030722DJ0000030B0400000020CJ1A0905030400000022IL0000050B0500000030DK000000000000000020CJ0I000000000000000000110208040804063GNKXB00010101020100138FH80001050304010025DMKM00000000000000003078300425060205165JFBVA110202030103143D7BO8211415040203183I9FLB000000000000102040EG201305010107092GDBT9110202010105061774U0211304020105082H97HP000000000000010232GK211307210106073FFER4000102010000031B59QZ000316221000182Z5H9B0000000000000000000000000000001266CCGNFL0000000000112479GIHD00000000223234578C9B000000000000001079CF00000000002265CBOLON000000000012358BOPKN000000004043245AFLKL0000001034221010AFDC00000000002244ABILTR0000000000122369FIPS0000000011731358BFNS000000002046100020AF00000000001213AAHIRU000000000000104797LN000000001035204764DIII0I0000000000000000","x":"6H5F5L242G0F2P7mInov3L3G2K1B1D0C1J5lNNjo5I4G3H271A0G2R5jCdSo0000000000000040DEUk3L2D291A191G2H6lKhur2N2C1A1E18191D8dPhiw2K1B1A36050F1I3cBXUo0V0A1B2A13000053BDHN2Q18161C2J1I1TBcIjst2P1A181I1J1H2Q8XJKit1J1907180F0O1X6SDVXi0000011F12051V38A7QV2O1A171C1H1M2W9VHjit0I00080A03000000000I00000010180W1g3Q97LS000000000000000000000318030205022NJPbgXz0505020104053LHLVfUX151B060705053L8FNYGO000000000000000000000114031711042CAWafez011202151203299STdcd0119080B1304189IOZQW040B0A0L03002077FIII212602111414098Yighg2414020114141ACYYofi251B03031414185KUgdc050G010000002085NSVV2315020113141A6ZUpci00000000000040AC7000080C030000000030HOTV000000000I000000000IVNTJE9A5123286MLTUdcVdMT9D69302288LOTTZbEEBK8D571022469GJGVd00000000000010699IIIKMDJ7A35213256JJSOYZFH8B6632222255GLSVUX6C9BB8231212348DBKUZ30779D200000000020BKIG8B2612012234EFMNOTEV350000001243DFJOFCC8DAA6721011326AA9GKMVHHFFCB600000000III8B8753000001229DAFKJ667845100000225860IO9B9C68331000114650IO000000000000000IIIII","x2":"1D1L1F0P0a1s1266QYvz060L030000000050LHkz040M070000000030FBcz0I000IIIIIIIIIIIIIII2H1C2E0C0O2l1379YTvz2C1B2I1Q0a292286Yfwz1A181E0P0a181275PXqv00000000000I000I000I2J1B09060N0h18ADXfuv2O120000010526AIVhuz1I1900000105156ELQbk00000000000000000I002O1F0000070Y2pAIVhuzIIIIIIIIIIIIIIIIIIII00000000000000000I00IIIIIIIIIIIIIIIIIIII0000000000033KSWebrt00000000000083ckuzzz00000000000031MXezQOIIIIIIIIIIIIIIII0I000301200000042WLWbgss00102000000334JPXVsz00101000000223FNVVciII0I0000000000000I000801200000074fFRWOtz0B12201000133A4zzIzz091210100012272NbIlk0000000I0000000IzIzz0B122010001N3r4zL0vzIIIIIIIIIIIIII0I000I0000000I0000000IE0vzIIIIIIIIII0I000IIIIIaYPW3057100065LShqjffkNV5045200020CATffIRVAH304510001065HVVI0I000IIIII0I000I000IUVSV2366121066QJlslkXVOb50582010A6VYozlfMMGO3048101075JPfpifIK50000I000000000IIILIJVC4456320BBRVqzqk00C0IKC0DK609CA0szzz9ABA897069307A60ezzz60CF600I000IIIIIIIII40JKAF406E30FHI0rzzz80Zz30000020KzzIzzzI70FK50000020KzzIzzzIIIIIIIIIIIIIIIIIIIII","m":"272C3B292A172F3SASYW00000001010103084AGV2B2A7C1B1B1A1D2I3LFH000000020101031434A018171618140A2B4J9QWX01010101020204071EDZ3F0C1C2F170C092C4JLS030303080303040529DS181404060809084A8LVV010101020502030209FN04032617060G191E3DLM000002040406050728CH0A061C170816294HCOQR01010202040102041CFH03141816070F1E1I6UEd0000000000000000108F131303120416276HIOOL00000000000101054BBN12120202040405164G8L0000000000000002247I111212040305185JJ9QQ01000000000501196DIL5105050406241A27BGKK01010101020304157CGJ110202010115194HJLTG01000000010403158HOH160446030103082LFJGE02010101010304187BGD012103130118154FLQQJ01000000010302439DKK051414140203072IATFG0000000000000020567921212120003265ACJQLO0001010100011358LISP11120201000204283F5J0000000000000024BEDJ00010101002254ECTPQQ000000000001146CFQTR002030001011046CDPNN0000000000001145BDRR00000000112144DDTSTR000000000101238BLPRT205030310121135BFOQS1011111100111155FHOR10101000112224ACKSRT0000000000016278CJOQ2222111101122257BFLQ0000000000104656309H","m2":"0538152B05061G4OAMWP000000010101040929DT1918191B1A0A1D2G5FF30000010201010405249026161617171A1A2G7QUT00010101020204070DDV3C590B1F080D091B4JKK020303080304040529CN16150403060B05295NSa010101010402020209FZ03031218240E050B3DIS000001030305030526BG090607060806091H6RQi01010102030103051CEH03020417170C0B1K5WEd0000000000000000108F211113010318144LHMPE00000000000101074DDL11111212040404174F9G0000000000000103258K111212040315085IJASL00000000000401197DLK0101343106040A17BGKH00000101020304157CHK111102020103283FINUE01000000000403148HRJ010105030122081NCKFB01000101010304196CHC010102040106144ELRTM01000000010302435EMT000104040213082MAUEB0000000000000020205910100000002144BDKQHM0000000000010228FHOM12000000000103393G5H000000000000001199AF00000000001144FCTQPO000000000001136CEPRP310000001011047DGPQN0000000000001045BDRR00000000112144CDUSRQ000000000101235AMQQR003000000121145BHQPR0000000000111144GIOQ00100010112234ACKTRR0000000001016277CKOQ0011000011122257BGLP000000000010575630AH","h2":"D2L6E1K2AE777LGTbcfaM0NML0N0B057AAJJajji80A09090704489HHWgWT0I0000000IIIIIIIIIIID1F96151IC854FCRVZZVD2D76263FF8564BCPZZY72C53122C964549CPWOS409C300000000040HV50I3793251689463FDKSTYIJ7B2644308995FHFFIV9C582210705664DFHKBF000000209C4000FIIK60I77B2640308980FHFFIVIIIIIIIIIIIIIIIIIIII000000209C4000EIIKA0IIIIIIIIII0I000IIIII20119741D1D74348FASB33248B5599BG5530DCQV203184C3757G5420BAKOI000000I000000000III14228763G1H342B8IANA00105080I0D05299MMP0001175D3C0B04279GII00050E0QW4000000000000BB33E34B0I0H2F896G046FB6G0470KHLKJK508A13555F6A60GFHIEF40560002090750DF500000004cFB6G0870K0LKJK508AIIIIIIIIIIIIIIIIIIII00070N0770DF70000000IIIIIIIIIIIIIIIIIIII00003149339AIDgfswpj00103333309AMHgjqusq000022233077HEWYdjqt0I00000I0I000I0I000I001013A855A8EDccuumo0000208C649AHCbdrznf0000106B5368CAQYfnnk000000000I0040ACI0vz001084BDA778EBWamook0050AACCBC85EEVVnqvz0020789A586499LKXdpz00000I00000I00CIKKKI00409AEDGF65ACPQbkrz000I60MKez400000000I0000509C66200050EFFI000IIIII0I000I000III","h":"DHNPRCK9LAE6GBGFO6YR1419141213121338CBLN9QERHJBIBL998ADVDHRf00001000000000308AGLCNJJG7DCF6A7LFNDR8OL142111121224376380FL6AAG697F777ABEM6IMNN040A14151300003444688NQ7B7AE85868CQDQ3BF47A2422624232A8FBF756PEE8D3B39367DCJJLA400364D14001034205820CNL8GHKF7896LBWFV7C400267I8A404380ECFJ80006E9S692054EHFBMRD0IIII0I0000000000000I4946266759B9B3728AFI04030102131421215F7A7837292C39A7B2A29QDI00000000000000003056B91A43545CA87965A67E27130011141524215040F83B38372AC6A6928066491802001068654420006C4CB64547MHIEE771400C28411034DKDHA963227I4FBJ3755DIEEJ893320V48AO46000020AF50002BBBB3A0A7KMGHB99330509B50673058304420009zBbDVCO303440DHC000II0I000I0I000IIIIIII0021006311C9GDHLcmgc0001001320498DNIhfii00121036309CEFCDQVaf00000000001064GIckgf0011123734AADDMKmhbg000000112178CBQOgohd000000123299BDLLYmcX00000000003099DCPOek001052C7B778BBLMemkg0020569A7A86BAPNadkm001034AD9C55A9JKXYjm000000000000A0bffIII003076BFDEA779FJbdnn00000020667C70NRbfvz0000002067442060Zfvz0I00000I0I000IIIIIII"},"p":{"n1":"a00000000000C0X0000000000D0EU000000000700VX00000000D00ETT0000000D000VPdA00000C0000MMWWB000D00000MPzSNA0G000008TZwZUTR000000VVZzXXT0000008WdczXX0C0C0HEUTczzzQYWXYWaVXzzzza00000000000WMn0000000000XRRTA00000000X0OTXZC000000U00YXZUV00000a009bUfWY0000a000agVaVXW00Y0000TfczbYVVQ00000UgYzcbZW00000UZigzWZZdZYUXaTadZzfZOZVXRZbYhbzzzbhZZZlfXazzzzX00000000000cYd0000000000aVYj900000000W0QbfcF000000Y00VVfZe00000W00FVeSba0000e000MMrfdXa00d0000VmQzdeVZV00000FQhzaecb00000bmeYzcbjVeVmVQQbQmzcXVbQYQbVbYevrzevVkbmrYkzzzzfKF7746466FMZbhIJ653640HMZegeVKB4554ELeIRPTZOF666FLb4IabibfI44FMc4CHlQebbIIGNZ64HMmbocXXKJa88DKYbjzYkQVjHFDIHQpavrVieKKKPNYWTjzaqfXLenRfgRzbzccZZcikQTZkdzzuthZPboajTzszztdgehddgdfjexqzbfhcffibdhvqvpegbcddfhcynvyudgacffgcvspyzscdedddcwurzyuuxddhgfwxwrquywxxddguwuuttvwcuyycvuvuqxzuxdvywzvwzzxqywwbuxyrqpuqzrzxyhwxrszxxvxxyyagfzzttvtxzzZgdatfrmsrqmqqsrshlxrnpmrrqolstuuwzqstrurvspjpvrttrzvuussmjrzqlsqxvpqvzhjosvqxqpuvsovxuzwxvuwsvznrvtpoZqplplnrhenwpjWurrvunszopsskbuwqkutjmknvtocqzyoweotozskWcarptvkrprwdZbWxbUWTQPTUTUgrmzhVRSVROVZhsiwxheTTQVQZgtcotyihVTRTUeoVgwxzhjbTWWfrfXpvzzrifVVgrYWYkrsyxpgehqUbVcqvznvprfsZZacopzvqvstumloknlvstmxzvmmjigltxzzfvvtormkrzzwurhlvrwsztwqqitocwedXeVPWUZakkgzlXSaOTZTXghnypfmYaSTVgnpZokwjjZXWTekvTpxpwnjeXWWlwXbnzyzsonXceuMTbewjtuwjhkrgbRXkqzzvvnfpgXZdnpzuztuwtrgtuhqtzwwpwopvwjlqpupuprxpvwkoljqzojmpzrlzqypulxunhzZZMZZZWdRddgdjRWRRWRR0ZZxdltqWWMRZRRjotddxZdRRMZjjq0RtzoqZZWRRtgR0RRdovWdRjjoR0RRttjjlgRld0R0RltloxtlWt00dRRzRlzlolvRtdddtzllxxgqllRddtdttldlqdllztzzllltWzldtzlRzRldzl0A0000000000000C000000000000090000000000000E000000000000QC000000000000TS00000000000ARa00000000000ARzA9000000000CSzBCAR000000B4RzBDc00000009DKzIu0000000FDNRzzVWYYA6JKXrzzzz00000000000N0r0000000000K0Vz000000000P00bv00000000S00FYz0000000P000hkvQ00000K0000hzpdM000M00000hzdjnK0Q00000FVzsmppi000000Yvxzrlr000000MtzzfutMMFFQF0hkVehoztkvezbmmkbrZ00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000N0000000000000z0000000000000zoNNNN0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xH0000000001125I1100000111258K211000012237BN211001123248IO32111132124AJR42211331135EJU44323422236EJf64445222348EKm777C334357ADKz77I4566659CKJz9Q6777999BHLOCyCCHI99ADMWmzC","n2":"o00000000000I0i0000000000K0Hn000000000I00jm00000000K00Ein0000000H000hcgG00000J0000iXnhH000L00000epzgfF0J00000Hhovkdfc000000gljzjim000000QcmkzjmNGJGKLQiilzzzpelkiiegjzzzzl00000000000lmr0000000000gmipI00000000l0hnoiK000000g00ktrml00000n00Nihwlk0000o000aoilohl00m0000irmyupinj00000ekyzmqqu00000psrrzqrqpimmpcerruzrrijoihjlptrwtzooptppmxzzzzzu00000000000imv0000000000gktpN00000000k0phoo0000000l00ktjmi00000s00FmkllZ0000d000btxpgjg00k0000mvkztqjki00000bkkzusrn00000epztwruvepebptmzrhzlskrhbhtvpxhpzzrvrvpzkhtzmzzd00000000000mvo0000000000X0mPP00000000X00bdPC000000Z00VMZXd00000b000mVZhb0000b000VbzoXbd00d0000hhhzhlhhb00000hVzzsbof000000MmVzmplvMVVbMhVhrzdpbmm0hVbrvhzzzbhbbhhbbbzvzziOOOOOJOROSQolgMNLKMUNNOStlukJKOOMSNPQrwigdJMMMMGPPruzplfDINMQONouqtlrimLQMPPujrylchdpmEPPtzzxzminGkhwGtwxzzrsgfGkfmmzzyqzjidiEjkhmviplhsqkhIkiqsquylpoblFGIhffjjfkhlFKCJkxonqqmsqnpiwhmwqupwqnmntshhooqnqupsrrnxXetonmuwpldsknhnwqsovomkvzsnxsmqwqzpnqhkeeqztqwpnpuXuxkxqqJmlqqmzkqsnaXqJpvrvzqhsnqnzkDywiXukzksunzh0lqznsuqnhznq00DshhksezuzGXGUzDFFFGEEDEDFwgyGGEGGEFIDFxWxzGEDCEBFFCtLfjyNEDHCEFIxLLptzXPDGFECxGKKnuzqXDDDCwHLNTjzxnqQGFwDJCIYvtsljtOuJILDJmxzpxhkoFLMLDShxzpyywTUTUOZsqvzVyxmqsrsukozzpPurzzvzxxvumunSyE99JEKJ9GGFnSxHJGOHIEJJBsdZvFEBDEGDGFrGUkzUOGFDHBEk9DgkyUR9GBIGrDGDgwzoS5DHHqG09StrzinPGDqGGGGcwuznofUnL0N0GZytxvljrJDJD9PjwpzwxpRSRPPNnxzucwzkmpprkrfszvSruyrzmnzzqrzsSpE4HFKGEAJJSkbtQ8KFGRBKORkHdzR8JRBJJLNgGjgvVIDFKOMToCHalzZNKGNLSlHAHpgrdWNQORhLANJzxqkWRYUnLJRPqzcnpjiahVNJLRktzpziogTMNdTWkvgouzpbsUTdfexhr8puotfylPdrxdj0rzgvYvrcqSzjy0A0000000000000C000000000000090000000000000E000000000000QC000000000000TS00000000000ARa00000000000ARzA9000000000CSzBCAR000000B4RzBDc00000009DKzIu0000000FDNRzzVWYYA6JKXrzzzz0000000000048y0000000000358s40000000307AHs00000003500ELr04000004000FKz53003340008JLz6554470005AImzA85490007ACNpzPEHK55857CHajzNSy578888EOtvjZo8D99CCCEmzzJsJKOWGQEOszznQ00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000N0000000000000z0000000000000zoNNNN0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xH0000000001125I1100000111258K211000012237BN211001123248IO32111132124AJR42211331135EJU44323422236EJf64445222348EKm777C334357ADKz77I4566659CKJz9Q6777999BHLOCyCCHI99ADMWmzC","gros":"u0000000000000w0000000000000w000000000000gy000000000000cv00000000000dvt00000000000bnqe0000000000xzxcb000000000xxqredj000000jynrxzz0000000vzxyyw0000000euxxyzzpxvzyzwzzzrzxZZSDAFDCNaUtuqYZPDBEBSYYzryrjZXEC9PWWyVszwhkVRBPZUvMPxwwtnUPQYYuRZlwoypvZYVUuRMNnsyyuugVWwXZUXxryttvunzXXYdUzzurwrvuXYWcYnyutvvwzkfffjjztxszuuuzyyzolurruxwsywtwxzwyzsxutYWBGEE80BPRnnzXREE8JBBYSlRhkWWa80BEXToJwnqTWTE0GVYrEVlhynXS88WTuJVRwrqwuVRaRy00OXhwppxQbOoJJRdtjXutnnTwdOaVVzpzprvsvVVVVaOhtzpzuyXVOhVaptduxzydrpzhfzpznukxtwupppupzuzpzyfVFE7D9DDUixwqadCA5D70YipdlweeN7AA9ShpbsqyhdUCCCUgw9arvumib97Vjr9OZfqwtnbaXlqD9ZjmuypykfeqGGRemtwpurimxZUPaZquqwomuveeepknzwvtszxjgeqthltwwzypopxszqxzzzzzvnqqotsryxtzxvmZVPE0000IfYmzhcRAIAAAKpfouzZNWREA0EhgduhwzjuVI0bhZjZZuuxttobgZbhZlllwZhiVqnciVlZzzlziipwbsIwuoozwwmzzmrrlVduruuhwzlilVZdZhhldjylshhPoZwlroZflnluPuzoluzdlZmZdwoorZhorzofuhoZdddrrVllVhzhVZVdZZhZZZhrorloZllIhoZ0r0zVrdoddhllhzhVoZdwodVPo0zhVVPdhluozdrhrhhrZdZdZlZ0Vhhrhh0duVuVVhVzrzVh0uuZwzVrh0rVr0ZrhVVz0zhhzhV00dPzzzhhrhrV0VhPVVhrVrVrzVVhPm00000000000D0t000000000AK0Cz000000000M009z00000057Q0009z0000077R00099z00007BV0000FCz5057Dg0000CFOkBC7Io000000SUWDJQz0900CC9ZjKPVz9F99FFQVimGfj0NHNRONSipzAabYchnkhyzqmVAz8HLFFKFKTbdnbzNQIKIKRPYVuWmpZSNPNQWZiqcyzxcSUTVWdhtZosyubdadgdovfWmzzpggfifouVhwszqonlgnltpmdopsnZookrzfqiquxsxPostuioviyxsvuKpsrmnrvvvxzxsIwdsvjszozwstv0YyzqwprzssmTH0x08J88DRJNabwRzFF88DMKSbhuXXwKFNKMNZfhpUtiuOKOTScfsnNXoczRNRVZdszXJXtidXcZgkoteJiZtzVaehqoreZNmZwtBlmwutZiZequkzOnruZtgiuUzwtiJuzbqzutugyzmzFyOomzkcmwczZU0DukuiuyUZRRU00K0000000000000Q0000000000000J0000000000000T000000000000WR000000000000Wa00000000000LZe00000000000MSzLK000000000QTzNPLZ000000O8SzNOe0000000JQQzNt0000000SPSMzzVTSQLETQZtzzzl0000000000037k0000000000247p3000000020F9Fz00000002400CRz09000003000DXy5200223000GQaz55533A00049LUzC753700069BemzGEIM44746BPYozGKoF67777NPzljJz7B88BIBImju0oGA7DSUIPozun000000000000000H0000000000000000000000000000000000000000JH000000000000TD00000000000LQe00000000000Tdz00000000000LSz000D000000LLQzC0U0000000La0zHq0000000L00LzzOMMRL00LRczzz00000000000000B0000000000000000000000000000000000000000NO000000000000YR00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBw0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000I0000000000000z0000000000000zoNOOO0000000uz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xS0000000101228T110000001127CV31100001225DJY32000113336CQZ32110242247HUd53222432357PUh65434343459PUt9656545367DPWyAAAG55557DIOVz99S579888GLWVzEa8BCBEFGJSWXCxFFKKEEFLYguzC","agressif":"u0000000000000o0000000000000w000000000000ez000000000000gu00000000000lsw00000000000jopf0000000000syndd000000000pwsxcda000000etzyuqw0000000ruuxxx0000000ZzwuzxnwtpunzzpzzyzsCEA6AD8CA8DyokEAEEDD8CCHrZowaEDE8IDDGwIjqrebD8EEAAsIAtpusa8CE60vAEYtsppoI8DDvAA0cwqwrteE0uAINEptsysspfxEEAIAjwzzuqvxAEIAIdstvkzuuYffghfqwzowwuqrxxrtzqzwqtwzuthzzsyouwyzy0C0C000N0HCrwiC0CCC0HCKKpKsy00CC0HHCCz0jfwHHCCC00CsT0ffll0CC0C0l0KKszisl00HCu000Kjzfop0CCzZ000jZoozpwCu00K00sswzrwpw00000TwwTzZszTTK000swzooomzjzoosZwZfwlzzzozjzoszjsorqtnBIBBIIBkuojeniIBBFB0ipjQWsjk000BFUrjtjbsqlgFIIbUt0btzejeeB0jeg00nWqqppbupqfQ0jtWWlgzpggs0I0tjqnoqjqjiwnbnqznfuckugbQtzzWznWYrzqjfbwtfjfwzqsbbtqbwjfzqwwwlbjfnwjwnjfnwUmZVPE0000IfYmzhcRAIAAAKpfouzZNWREA0EhgduhwzjuVI0bhZjZZuuxttobgZbhZlllwZhiVqnciVlZzzlziipwbsIwuoozwwmzzmrrlVduruuhwzlilVZdZhhldjylshhPoZwlroZflnluPuzoluzdlZmZdwoorZhorzofMMWgglWqojtjWdWoZjgltRdtgddRMoqjvgdvdZllzzMtddjgqRgxddllWqdRvWqZjRdztR0jqgZjglzdt00R0xvjglgRldld000MMogjRlRll00RWMRRRztzzz000R0MWWlzdRltd0dR0RRd0lltzdddd0MMR0RR0dRd00dR0q00000000006B0p0000000006C00z000000006I000z00000096G00B0z0000009K0000Bz000006Q0000BJz0006CZ00000JFz090Im0000F0BMc6FMz00B00FFYMQNYyF00BBBJQbnPdu0F0B0JVaaqy9gTOdWpdrrzznO9z0AE777CENNUiYxFMCEAFFETTnnmzOHPMEFRRXiVVczOVOPILXVsTdvhzYSNRVVgpOTaunzaSVXSdsVVTfrimXWXYlxYhkhmrnfcbfkuaYhcrosmWnnsvddkixzozqJptucrnmqvoqvuJzlicokioxrxuzAVhnrrzrzsukcL0a04A447EAIlXnEz88447BAYllsTTZA8CABChmcjbzluCACFVkikiCcgJzVURecbitHAjtNKcrUcmqikAlcivGcgnlinkjRYUzo6dipsqUwIdszYqUmjqRzlXzFkuzfAozRnriiiljzmq8nCngefJYzVzUF07ifiNopbIEEF000000000000000000000000000000000000000000000000000000000N0000000000000WP000000000000RX000000000000Xz000000000000Rz000S00000000Xz00a0000000000z0y000000000AAzzWcRc00NEZtzzzg0000000000037d0000000000247n300000002069Qz00000002900DJz03000003000DSzD2002230007YSz55533600049Ufz9E53B00069BgqzLCHT44746BFLmzFCp46G77GDQwvdNt7C88BBIJqpv0g8A7KFNJGlzzl00000000000000090000000000000000000000000000000000000000J9000000000000YD00000000000BJj00000000000GUz00000000000BMz0009000000BBQz60W0000000BJ0z9t0000000B00BzzUMXRB00BWczzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DZ0zBw0000000D00UzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000P0000000000000z0000000000000zoPOOO0000000uz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xI0100000001115K0000000000138M100000001117CQ200000002117NS21000111013BOV32110120014FOa44211200116FOo64434000227GPu777G211026BFOz76N355556ACMMzAT6788AA9BKOPDxEEHI99AGQaszD","regulier":"w0000000000000z0000000000000w0000000000000w000000000000Yv000000000000fv00000000000Okz00000000000htwfa000000000mtvpdhk000000hzsyuxz0000000vwztzz0000000gtzwwzyvywxztqzyzwusD8D8ACD6D6Cujq6DG6AA88DGujhwDACA8DA6AwAhqobCAE8DEAu0AlrqXZD6G8ErAK0jwtpc6C66sEAEftnmpwbCAq0EAAZwprqrtdx0EAAEzzzuuwnxE0IA0folwsvrtVbVbWZutrvsusqswzwmgsztywxwoyprsrzwzzvzXC0CC00HC00Cu0l00C000CCC0o0zf0KH00C000z00Zr0CKCC0HCzK0wwiCC000K0j000fwlrCC00HmT000fwfotCHCu00000ZKzoulCl00000fZwwpspu000K00wfftufg000K00zzwzososwjzwozTsZswlzzszwzzsjsfjyqj0GJ0G00B0gupqgtBB0BB00noplqgh0GG0BBkoRzlqjh0GGBJpo0wtXzkxrB0Bwk00dtdonhe0Bok00Jpplleklukn000zwtlgnlglqJ00JldptqpdjllpdthtztzxxvvlhtwwdlztpvughlXllwtzzpzoqddtlllhpwtzzljXUSA0000DgPZpqeS7D777FgklsodHVSA70AcbZzVhzXoUD0RcniQQzfqvjlRVQjVQYYYhdhmMmZjiMYQisYrcqbgRnDhsaakhxZrzjvrYMTscsfVpojiYMQTiVVzTiyjnyVIaQhzrpipnkYsIzvanszTYQwQkzaacQmprzpUMoodgjqlZjgdjlMdddRodWljdlR0WjjjoZWxlddldzMWodlZvddgltzzMloxgtZzZldz0R0ZtjZgqtdtRRRR0oWdgtWddtdRRd0ZttgqRlztldRdWWZtZ0dtdddttdWMWWl000dzlRd00MRzllztdlRRd0Wd0R000RRdR0lR0N00000000000G0j0000000000E00y000000000000Bz00000000F00B0z0000006G000B0z000069M0000BBz00609O0000B00z0669l0000B0BImCEHy0000000LUUJPz00BB0BB0eQFUzB0BBBIFQZezChFOQYflqzvzvQ9x777A00AAFLUjOz7H7A7CFFILjRczAICAEFOEXiYRtzIIFH7HSRoHHhjzOEOCORZmHOHnsyTOSVPbtOHampnsSQSWZtRLYjkqecZbajraTaYWanvZcksyOYRTehevzMkssWeYfjejnfsMuhcmkakjxkzzx0gknsmzzzqxseREv04A447FADakuFz88447CBFkmyIezB8DBCDSjmhGsZyDBDGFgjphDIwgpFDFMZvrzIAesigOQcmdesMAZfzzRcUfxqngWDQmzl6plslqmZWgkyahDeruOxoiyeumeZAszdrzyzyNtvjnNvTqjzvgjytnWG0GsvsoetGWTFG000000000000000000000000000000000000000000000000000000000T0000000000000hV000000000000Vb000000000000Zy000000000000Tz000Q00000000Xz00i0000000000z0z000000000BJzzPZbR00BMcozzzl0000000000048l0000000000348p40000000306AGv00000003400DTy04000004000Laz53003340008IPv6554470004ARgz9B54C0006ACMgzFDIY44846CGUjzKIs468888DGuzbHz8C99CCCDgzz0o9B8LFTDHkgzc00000000000000090000000000000000000000000000000000000000J9000000000000YD00000000000BQj00000000000FUz00000000000BSz0009000000BBJz60V0000000BJ0z9x0000000B00BzzUXMeB00BWczzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBw0000000D00DzzTQQWD00Dgjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000Q0000000000000z0000000000000zpOPPO0000000wz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000y90000000000001A0000000000003F0000000000024J000000001003FL000000000003GN110000000025GR111000000015Ef111110000026Fm222900111146Cz22F01221136CBz4J223233449EHCu89DD445AHRkzC","loose":"q00000000000d0v0000000000h0et000000000d00Wz00000000i00Zrs0000000c000ivuY00000f0000wxzdi000e00000xvlqyh0g00000Wsmqztsu000000wrxzvyz000000ixtswswaecgcjcowzzmwtzuxzqtuzvvtpuB6696CCB6CWpmkfF9GBB6B9exurmRW9C9BC6WuIwztmaCCCEIarBSosuuz9B9CbrBBXzvssvf0CcyF0BxlpxvqxdZvB00BvyzqtvuvsBB00cqxtpzypwcZUZevxxszzpvjzmzzuxqtwsuzxmvpurtuyuuvwpgzzvztzpuxpzgJ00BB00B0BGpRxB000GGB000otdqB0BJ00J0BoJpdZdGB00B0Bg00hzqdjB0B00q000wddeoB000o000zptorlv0BtJJ0Jlppqqrugp0000JhtdjtdqqJ0000ptzzxvuuhldhXhltzwqodlzlXlhXpttzothtdhzpphtwlzxtheGB0B00GegkldbbBB0B00vllXdttjn0BB0ngZlzlvnoh00Blpt0X0wgXghB0hpuJldhpokeekgkj00tdpwvghkpjdXRw0ltpjpuTjldddpJhwhorunzztXhptzplvouwhhXplhdlplgootllzzlhzwplvnzdhlppXzpdhhlZfcWK0000PZWmzZhZEPEEETchhhzTKcZKE0KcWfZhhzPhcP0PcKhZPhhowZhETTcm00hhPfchWcfcoZh0zhZjmhmhczPZZzZzhwswsqmhZZPhPPZfqqmfZhZoZhZhZfmcuZhPzhuhzhZ0hjuz0uhzhozPZfqPhZoozZhhzohfourllhhlZllrlzZhrlrhllhhhhzrPulZozduZdzz0VPuldIrZwowVr0rzhhorrhrlhhrhrPldohldVzzVzVVPlruooZVhzrrVVhdPrdrzrVr0Vh00llPdrzrV0rVVVPPhdz0hzVrVVrzhZI0VrVhzrV0VVPlVhz0VVV0VVV0Pv0000000007CRFw5C005000BFVFHz5000050AEUFLOz9B70009EZ9CONzC9B57BGW0F9QZyGC97EJg900FQZzGCCFKn0C9OOSbmMKKUwJHLHJWaqaTTYwHJLCLOSkqNWhvJNOV9OViyzKorNVFbWXYfkxz0eXgfoszxzzpgdAwPTaRTRSUVhcmxpWYSSVVabgcoizxaiSbZZbfhqkvsnfajZffikpmpuzsfjbjfjknrmvwmpljkffpqXtnuzjjnnmpkyTmnnnktWpkoqxcrippvroWususioimysvosKxrsprzijvzvzs9qftszrkzynmow0YmtvtzmznvecJ9j0GdGGRtdjjgotoWWGGRjgjZqttdogWlgjlqotodzRxogoxllqtZdttdtjZljqjlvt0RzzjgqqxoZotdzdtRWgjgloqlddzRll0ljjtqd0lRdtlz0Zqldt0ztdzdlt0qqZtdtRtdzldl0q00ttdtlddl0l00zdzddz0d00R000000000000000000000000000000000000000000000000000000000X0000000000000SL000000000000Qi000000000000Wz000000000000Xz000R00000000Uz00a0000000000z0z000000000ILzzQcWQ00FLZnqzzz00000000000CQl00000000009FQsC000000090FYpo00000009900kzv0900000C000kezC90099C000MppzKIICCM000FYhzzVKICP000MYemzzlhpnFFQFMepzxVbcm0MMQQMektrPduQhVVbYbbzmz0hQbQkhreprzpp00000000000000090000000000000000000000000000000000000000P9000000000000eI00000000000BPf00000000000FOz00000000000BLz000D000000BBPz60W0000000BI0z9w0000000B00BzzbLLdB00BVtzzz00000000000000N0000000000000000000000000000000000000000LN000000000000WP00000000000CLd00000000000HRz00000000000COzF00A000000CCLz70T0000000CX0zAs0000000C0PCzzROOUC00CUgzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000P0000000000000z0000000000000zpMMMM0000001uz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000yT1110011112469X31110012236AGY33111112465DLa63111124839GVa65122366339IVf8543379335CMVh88666A3355CMVuD998E4355AFMXzFFGL7798AEHLXzFGRABCDDCHJWTzJfEEFFGGGJPXWDtOQSSJJLOahrxD","serre":"00000000000000000000000000000000000000000000000000000000e0000000000000z0000000000000z0000000000000x000000000000jy00000000000kvz00f00000000hzubw00000000qwzsz00000000erzzzpCE9AA06AA69AApACCAC090C09F0tCC09669ACFAA0t9996ECFCGAQAXrE06969CA0A00gv9EAC9CAAAA0Qxx0966EFF0A0FfzvafF66AFAAAFrzzwabf0AAAFAazwyzwwFA0FAIAnvtvss00FAFFAXszztvrztzlwqwvzzmzoJEGHC3C537EOHg974446H4A8NCKw99F40469IO6JKzAFECC4LJP78KMuGCI3CE7N588OOzMI87F8O506GRwrRMHGAR8L7ASJdeTNMPNA6A8BOnszrPMOL88LBGLosqzppCCAGCEOzzwvuzLOMOMKNTvvwwxhzwwzwovtzpsulG0J0BB0BGB0qzlBB0B0B000BdJllB0B0BB0G0q0lzo000B00BGqJ0wlgp00000Bp000RtxodBJ0Bt0J00htzryBBBk000Jhlzlhod0v00000zlzvZhjo0RJ000dtzzlqnJ00000hlplodgllztwpppdzzvqdzXhhXhlplwpvmZVPE0000IfYmzhcRAIAAAKpfouzZNWREA0EhgduhwzjuVI0bhZjZZuuxttobgZbhZlllwZhiVqnciVlZzzlziipwbsIwuoozwwmzzmrrlVduruuhwzlilVZdZhhldjylshhPoZwlroZflnluPuzoluzdlZmZdwoorZhorzofkkSknxqhehheezqehhkkeeXnkneuXxXehnknehzuzeNahqXkkXnkuSueNqeXhhsxznSueeXhkhknxh0nSSeuXhSXsxsnS0enezXuskNuzuSSeeznNkasqe0nee0enSNkxkeSS0nnSe0S0aNSue0unSnnSeXXeSenzuezeSeSXG0000000000000N0000000000000o0000000000000t0000000000000z0000000000000z0000008000000z00008I0000000z0008I000000E0z008f000000000Z00y00000000EWVGz000000E0Oeb0z0EEKK0Ogzzzt0s000000000DDWDz000000808FY0Dz00000008DSDDTz0080008FY00QYz0B00D8OY00DDNz8BB88On0DDIQdrDDDDQl000DIWfeILNVtDDD0DIqlbPcXnD0I0NTTqoOWltI00WYITbjtOnpTWdYfWbhvtz0hlnoqzzzvznlb0h04A447FADKKoFi88447CBFKNnIIzB8DBCDJMNyGUObDBDGFLNdpDIRLzFDFHJLnvIAIUOgILJNPepMAOJUgHKMOZgfMJDQJsl6QUsrvJOJMSezzDpfvWUNOVGtsrZAvxZSzexlNfuizMoPjazaLpzXzJU0MlaluxtUWFTd000000000000000000000000000000000000000000000000000000000K0000000000000WQ000000000000UY000000000000Mz000000000000Zz000O00000000Oz00a0000000000z0s000000000KHzzQHWQ00EEUuzzzb000000000005Ab000000000036Ag50000000308DLo00000003600HQz05000005000IPz7300335000AOQz7775590006DMWzC975A0008DFTczJHKP66A68FLSbzGHn68AAAAHLgfmIzAGBBFFFHcfn0zBEAJKOHMepzy000000000000000A0000000000000000000000000000000000000000YA000000000000WL00000000000CLf00000000000HRz00000000000COz000A000000CCLz70a0000000CL0zAw0000000C00CzzRVOUC00CZvzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000N0000000000000z0000000000000zoEEFE0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000y20000000000000200000000000003000000000000070000000000002D0000000000003I0000000000004L0000000000002P0000000000003W0002000000013z1090000000243z0F00000000258Fn10230001AHZzE","passif":"d0000000000000i0000000000000d0000000000000e0000000000000t0000000000000u0000000000000w000000000000hz000000000000fz00000000000bzy00g00000000cxzgz00000000bzzsz00000000kszzzwAC880A0AA680Ap8A8866C088000r806A68A8CD00en88060A668000ax86A00AA6I00anz66A0C60A00AfxpY0CG800A0AApfvaZ86C000000zwxragX0A0AA0Tnvzwxt0A00000wozvzt0I0AAA0bznztsznzvwuoyzyztvmA84643C53DEMQo974CCD6CJEKCKYE9A404698O6JLsAFE534EAN78KMnGGE3C97Q58LOozOM87A8R506GJtkSPHHFR877ASiqnQSPFNA6A8BOacqsMMO9889BQTszvxkxCCAQCFOtllzrtLOMOMLNLpvhppzytpztpztzzzzqBG000B0G00BqztBB000B000BnltzB0000B000g0dRvXBJ00000o00wzleh00GBBZ0J0Xpqqe0BG0k000hlztoll00k0000Xtzlqthqo000J0JwXlphgg0000JlttdgddrhhXJttXllwzzrRXpXhdlztlRlnhhddppplppzwzwWMD800009LSpwhXE59555BVYqTifTRE8508NeaTNyvWdM90JNWiJJlTznrUJMOWkJPPpeSkcRVUPWGPftzizfcjeWk9edQjgeqdkzirSPGLTzszmmvifPGWLWovanrcrrYNTQWsacwWulqisdlzQiyunvZdfXzqwcfhqczwlWlRljjdvjZoZqzjMoZvZjjzgqlRRWqgojgZZWxdtlRjRzldgjgWjddRtdgjglZojlztlldjjlWZdqZd0dRdlMldxotvldtlzRl0ojdgjddd0ddldddlqdlld0lRzdRWtdgdzldddzzdlWZZtRzdRdld0dRWRtdlzddd00ldldL0000000000000h0000000000600w0000000009000z00000000E0000z0000000H0000Bz00000BL0000F0z00006I00000BIz0606V000000BLr0EIq0000000QOeFPz00000BBBYWPOy000B0BIIcZo0pFLOWWbnzzzzq9y0070000A0AIbIzAA00000DIQbMPzA7DA77FGOXDIezD7D0DFPSf0DVVvAADFLFXh0IIcazGDGLPVlD0DSppuMQJPRuM0DMSpqmQXYixSSIPSggpYXbjzSYPMYSnszPmnvPVMcccmyzzIvqapSgvktiqyz0kkvittqznwpqY0z04A447EACJYnEo88447BAEJXeHHfA8CABCIPejFbrrDADFEJWznCHQdmECEGIKvsHAHbXSHKRWdtvLANUuzGJZfrloLICYIpz6kguqgINIkyTYwNimpUbWfcFvpofAhrOhwzuzrzlgz8vRZsrYVgcJkUF07zfzfzqSIbiS000000000000000000000000000000000000000000000000000000000K0000000000000NV000000000000Gh000000000000Qz000000000000Kz000Q00000000Qz00Z0000000000z0u000000000CGzzXSQS00CGKzwzzi0000000000048b0000000000358p40000000307BIl00000003500FMz04000004000FLz63003340008KMz6664470005BJSzB86490007BDOizHEHL55857DIOazEEp578888FIZvcGz8EAADDDFenp0xAC8GHLFJjzzx00000000000000090000000000000000000000000000000000000000K9000000000000eD00000000000BKd00000000000GPz00000000000BYz0009000000BBKz70T0000000BK0z9x0000000B00BzzPTYSB00Bclzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000N0000000000000z0000000000000zpDDDD0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000x500000000000006000000000000090000000000000D0000000000007H0000000000008K0000000000019N0000000000036Z1000000000017f0115000000127z10D0000000188z1H000011116ACCq23551035EKdzC","x":"Y0000000000000q0000000000000s0000000000000w000000000000Nx000000000000bn00000000000Nbz00000500000NrxRL00N000000kytiSmv000000Qzzzosx000000Nzzzpxw00009Llvsrrttvuiuvszpzswzzt00000000000kPt0000000000rPjs000000000e0eopT0000000n00owuPJ00000j00XftycT000Mq00NTptpolXOep000Nhyvtwokkx000Njnrovtsux000RYoyztzxztFYfYjkpzywtxxsjpsrpztzyvvzlzvwuzooztuqte00000000000j0z0000000000b0Qz000000000u0Izl00000000r00jnj0000000y000wnwY00000z000bftyqY0Zcr0000fbqeqtitp0000bttjlpkit0000WwWnfeufz00IjfjzzwqlzzqwfqwttnbwtoqnwzwwtnqwtznwyfVFE7D9DDUixwqadCA5D70YipdlweeN7AA9ShpbsqyhdUCCCUgw9arvumib97Vjr9OZfqwtnbaXlqD9ZjmuypykfeqGGRemtwpurimxZUPaZquqwomuveeepknzwvtszxjgeqthltwwzypopxszqxzzzzzvnqqotsryxtzxvmZVPE0000IfYmzhcRAIAAAKpfouzZNWREA0EhgduhwzjuVI0bhZjZZuuxttobgZbhZlllwZhiVqnciVlZzzlziipwbsIwuoozwwmzzmrrlVduruuhwzlilVZdZhhldjylshhPoZwlroZflnluPuzoluzdlZmZdwoorZhorzofkbfznlbfnmqmnkmYnfnhgYjihhXYhmiiporzfzwvxcjseZlapmhlYueekogikZaqjecjrpLgjnhixnzuXpTsdlsvosmpXucfzsHanjfjazVauXVzLWXxfzahYaptXMLdXTeeprsgbVpoHQLfYiabkZqOQKPQRmrVoXzVQMUQKp00000000036G7u2600200058J7Az200002057J7ACz45300068M46CBz6452369M074DVz76438CS4007GJz8668DZ064BDHYzBCAIj98A8BFNefFINt8AA6BEFWpeNUxBCCG9FKRnpKauBIBLKLOTckz7gbTzbhilvzuna8r00000000000jmy0000000000gqyr660000000jizsrP000000bcilmqylYP000YevsuoipZeNWTchtqzqqwrfhjgiejvzjtozrjkdikjtxrfmnemssztwrjosvqrvhxqoiqlwvszuwm0qavfuzrwzznmi00ejqTtomqqei00x08J88DRJNabwRzFF88DMKSbhuXXwKFNKMNZfhpUtiuOKOTScfsnNXoczRNRVZdszXJXtidXcZgkoteJiZtzVaehqoreZNmZwtBlmwutZiZequkzOnruZtgiuUzwtiJuzbqzutugyzmzFyOomzkcmwczZU0DukuiuyUZRRU000000000000000000000000000000000000000000000000000000000B00000000000000M0000000000000I0000000000000i000000000000Qy000E00000000Jz0Ki00000000Fizgw0000000JFezzzidwz000Jbrzzzg0000000000048f0000000000348i40000000306AGy00000003A00DKz04000004000ETz53003340008IUz6554470004ANezD75480006ACZezKGIT44846CGRmzDGu468888DNmdfJt8D99JJCKkuu0w9B8FMJDSzzzs000000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000L0000000000000z0000000000000zoPOPO0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000x500000000000005000000000000160000000000003A0000000000005C0000000000036F0000000000045I0000000000146O0000000000148Y1112000001148n11800000013AAz2F011111237BJAz33GG1112BPgzA","x2":"n00000000000F0r0000000000G0Fq000000000F00Ru00000000G00DZu0000000E000UjwD00000F0000ZhySG000F00000iswZaG0I00000Cktwmaeh000000duyzopw000000JpvzxvzEFEGFJNeuzzxzponoqosowzzzzwKKG99CAAEJLnhrOKGCAA9FJOpfkuTNIC9BFIMpJirtaVHGBHLLnEKmrwhdHEGJNmGLWnsxiiPIINoHDGepvwondOQoIKILkuwvqrmgrIJINRpzyxxrrtMNMQRhswwyzxxYdbeffpwxwyxwnnqrqkmqzwyxyxvzwxzuzyzzvzqMJADA8AB6GJmbyKFAAADCAMIjRitJJMA0ACJJrDgkuNMKB8AKMpFHjnuaQJ69KGpBJJrrwmfIFMHsB0DahzronSRMsJFFNihktrpmYqMDMHOsruwvonsKHHKOalvvvzszRRNaRWrzwxxzxlrmrmkolutxsyxzzxzyvvzzyvzzI000000000nv0fDD0000000df00QDd000000lj000j0000000lf0000fd00000fo00000jjlj00wj00000Nqds00bh0000000bo00lz000000NWjNDzy0NdtNojjdWTshWWWtoNdjjNzvltWyjWWzzojzwvdjzddyoyyyyWzRGDB600008eTRzQHC484449tMXxzGAEC6406iaPxgoWruD80hiRUYfjzeUpnknbGJkzmUzGQTMtqRTQmYkzhfQQgzRO8zxcnlzaXrxOWsrQlxisdQnrRWrDRSGJJUHKxRUTgBcGkLNMGIRSLPBXZVUXgSUGLRHYVMdGJVNfMIZqibWzyobeuWvzaosiffWzqgfbdoXajnYcZxoqohsqNmoiUmkemhQgrhOXfcdaWhchqkeNGegfpjpfUgddnfFziwcmQdogzrLfCsXkeYfUdfzoOOGOPXPspzoRcRPHGOPMzznofsSONMCJGhezySkfPIJFJJLJeOMPMOJHNJFi00000000036H7p2600200059K7Az200002057K7ADz45300068O46DCz6452369O074EJz86438CU4007HYz8678Eb064CEIOwCCBJm98A8CGOhiGKPx8AB6CFGYcTOWzCDDH9GMTjtLcuCKCNLNQVfnz8jegaeklpzzyrd9zCFJEEFFHMSVlezJMFGGIMLSSndozPPKMKLQRYlbmrzTPQNOPXboYforzZXTTVVgodbispzbaYZXhsYelnvqseecfhvchjimqthhhhnydjhjkpssbnquxgjigssqxySstvglmoqqvwxwIwkoopptszuwxz4bpvtszvztynhP6z04A447FADKKzFz88447CBFKOqVVhB8DBCDJMOZUeihDBDGFLNgjTIwgxFDFHJMinecIxibcLJNnmjgAiJeuoagcfbnYWDwfWlMlssjlWzmYkyauWjpjfeoZyUzzeZcsufrzVeeYnzjn8zPzQoiXjfLgtU07eaeOegUmTFU0090000000000000B000000000000080000000000000D000000000000VC000000000000YQ000000000009PX00000000000APz99000000000BQzAB9P000000A3PzACb00000008CIzOu0000000ECLczzSTch96HIUvzzzk000000000006Cg000000000047Cm6000000040AGQu00000004700LWz06000006000MVz8400446000CTWz98866B0007GRezFC86D000AGJZmzOLPV77C7AJQZkzKLr7ACCCCLRqpcNyCKEEJJJLlpu0pEHCOPULRozzz000000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz00000000000000B0000000000000000000000000000000000000000NB000000000000YF00000000000DNf00000000000ITz00000000000DQz000B000000DDNz80V0000000DN0zBu0000000D00DzzTQQWD00DWjzzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000n0000000000000z0000000000000ziKNMM0000000nz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000y0000000000000z0000000000000000000000000000000000000000000000000000000500000000000005000000000000000000000000000080000000000000K0000000000000o0000000000000z00000000000044z0075000006Wz2","m":"l00000000000H0o0000000000I0Hq000000000H00Vt00000000J00Ebu0000000G000XgtF00000I0000bfxVI000I00000esybbH2K00000Fivxkagi000000cswzmnu000000MotwztyIGHHHLSjrwzzzpomnqmpmtzzzzu9876687786DldtG99987768GkdguJD796987ElAfqsaM888AAEl8Dksveb7687Em9ASkrxgdG68Gn96BeqstmkdIPo699Bgvtxqpkhq796BQjvzzvrruEEEHOjrvxzywvZdehjfmvwxzxwljnopkprzwyxzwswxvxszzzzxzr9568507A089hZt60668797A8eWjuE78807947s7bkqVAA66498oC0jpnYT84680t07DpqrfV6067nA00YqxqhfVGGqE907hppzrrmjp0070Fjmpxuqps9009CinzvvxtxTYSffjqzxpysujqnnoqoqpwtwzxzzxyzpsvzuzztdVDD6C9CCTcuyrZbBA5C70XencoufaN7AA9RclapnvidUBBBTat7Zqtsklb97Ufn9NYkptslWZWenC7YlnywmtneapFFQdpvwtstlnqYTPZYrttysnsrdcajiizvrztyxpfemrhlpvyzuqkqtlyoozzwzzwmnlntpotsxzzzmSQPONJORPUSrqjQPLLMUNORWvnwlLNQPMRORTswjnjLRPMLHRRtuzsnjPORMRQRqtptprkoQSPRSwjrxpijjroMTSxzzyznooRnlzOvxxzystijNnjpozzyrzllgkNlnlovirmlutnjOnlswqxzorrhmNLQihkmmjlkoQTNPmwquuxtwsvvpxzottuxvunvusvnnjsvtvvmyrwvzmpossquxvnnvnuqvwutrzrrwwzrxwrhtzvuuvstviklvjwwvuzxjyztxnrLoqxquzvqrrcfnQntuszxrqytsvlLwuhrslxpuxmtqIfhzkuyvxrwkkHLRqjlmpowtnOcQSuABBBCAA9AACiVwCDACCABDBCjOhzCA99A9BCBgHVYzHBAC9ACEkFGcfzOIACBBBkBGFbjzcOAABDlDGHMZnzacKDEnAF9GRhjyZYeMrGFHCHbkspiZcuDHJGDNYotjlozNONQISggsySqzaeegfichsyzJqhnpovtwzzvvkMzDDGFEFGFIMOlbzHKFIGHIJONnekzJLGJHILMQmVfpzRNMJJLPUmSZnozZUMNNPXoWXbprzgXRTRarUWbjttwfgZZauSYdbjvxriigitXZbZcivrlrptwZaYYhjoxwhvvvagghijsxzwPxqmmporsxrwzzGfqvtsyuzwwpoaGr97KCFGQIOZcqYxMFFCGQKSbgrTayPFOPLOYdfnQuiyUMNSSbennIVhfzXQRUZclwQ0VrijZeZfdhqYIcYzzafbenkqaVRcgzpVokrppZVQakqnzasotapYeoUppwjVuzglxsmsiuzkxDuektvrherlzVa0azlygxyXeRjZc00000000000000000000000000000000000000000000000000000000N0000000000000SP000000000000NZ000000000000Rz000000000000Sz000O00000000Sz08e000000006MzLz000000086OczzYZfe00EIauzzzu000000000006Dn000000000048Dr60000000408HRw00000004800NXy04000006000QTz9400446000BTWzA9966B0008HSozGC96E000BHKXrzSNQW88D8BKPdozNPw0BDDDDKSsweUxDLFFKJKLpzzBsGLJUNVLUtzzpF0000000000000000000000000000000000000000000000000000000K0000000000000cE000000000000Kf000000000000Kz000000000000Pz000800000000Kz00U0000000000zDw00000000000zzaRTd0000Ymzzz00000000000000c0000000000000000000000000000000000000000Dc000000000000Qd000000000000ES000000000000Eu000000000000HzR00600000000Ez00K00000000z0z7z000000000llzzOIKQ0000qVkzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000O0000000000000z0000000000000zpLLML0000000vz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xC0000000000123D1000000011236F1100000112258I210000113136EK210111221137FO321112311249FR332223111249Fb433341112359Gi555A22323579Fz55F34444468FEz7M55556667CGJCuAAEE778AIRizC","m2":"r00000000000J0q0000000000L0Jr000000000J00Zt00000000L00Hft0000000J000chrH00000K0000ggvaK000L00000jsxffJ0K00000Hjqwoege000000hquznnt000000OkqtzrwKJJJKMMfqvzzzononommmszzzzsA9877A8897FnjqIAAA99779JmiitNF9A7BA7GpBisrfP999BBGl9Dkrukh97A8HnABOoqwljJ69HpA67eqprpmiJFn6AAAivqxsqljo7A69HjxzzusruHGGGIkrsvzwuufifkkeluvwzwvmlqpmlmqzuxwzxpxuwwrzyzzyzq9558508C09Bmgt70779898C9jdqpH89908B57p8idqbCC77588mE0jsmfZ85790n08Fmpolb7078jC00bnynklb99qG808golzsqmZl00808flnzuoop80080brztysswYeWXaepzvqypqnrljkonltmtvzxzqwuzqquyqzzuVO9A49798MlthpRT974960QlqTquWVH6777LpjSjlvYUN899fkq0RjqvoaS76bkr7IbqgvrnifhpnA0QnjovlrnjjqCCKjlquvvolryQNJZgstozrpvwUdgumtzuqyuxznhknskkwywzystlrkqmyzyvzxyonrwvsqwuzzzzhPONLLHLOMdRlueNNJJKRKMcTqsugJLNMJOLgSnzghfegMKJcSQovzomgNbebdQOlysqiqfjPPSUQqsuzmjgfmjNWQqzzzxljnPijvMqzyzupphgLkhkjzvsmtgfdfLkigjremhionieLignpkrvjmmehMJNedghhfgfjNSLMmxpsutrwsqvoxynttvtvssrpxstnmursuuoztuuzmtisvorxusovqxnvnztsxsqwwyvxxtcqwrxorrusnmmsfyyurvofsxvzmpJppwrmzprookchPhnmlzzwttlqodKnmemzormzxiqfHdfzoxyozkndjDJPnihegbsjlMaOQvABBBCABABADjWwDDBCCBBDBDlPjzCAA9B9BCBiHWZzICAD9BDFmGGegzPJBDCBClCGFdjzePBACDnDGHNanzceKEFpAFAHSjjwbZgNtGFICIclrokadwDIJHDOZpsinqzOPORJTiisxSrzcgfhhjejtxyKripqqxvxzzvvkMzFFIHGHIHKPRmazKNHLIKKMRQpeizMOJLKLOPUoUanzTRQMMOTUoQUmnzWTNQQTYqRTWorzhVSSSZsPSUfvpvfgXXYwPVYahtsojjhhuWVYWbjutkqnqwVYXXghoxvhuvuaggdehrwyxSxslopnqqxlvzzIkpwtwxszwwpqeJz76G9CDLFJSVsRzHCC9DLGNUYqQhuKCJKHJRWXiOrszOHJMNUWnlJPuhwTOMOSVquRIizsglZVbkjpXFiezytqlnqnsWSMmnzkcsttopVcUokxqzXwttehZkobtyroVyzlruohpqqzsx8yZqtvsoeqjzdV0SzlpUprkfdaTV00000000000000000000000000000000000000000000000000000000Q0000000000000VP000000000000Ob000000000000Uz000000000000Qz000P00000000Tz00a0000000000z5x000000000CMzzRXVY00FIVqzzzu000000000007Eo000000000058Es70000000508IUt00000005700Pax05000007000QUz9500557000CWVzB9977C0008IUmzGD97F000CIMXszTNSX88E8CMRemzPRt0CEEEEMTszcVvENGGKIMMpwzCnHMKWNXNTpzzoG0000000000000000000000000000000000000000000000000000000G0000000000000dD000000000000Lg000000000000Lz000000000000Qz000900000000Lz00T0000000000z6w00000000000zzYQUb0000Xizzz00000000000000c0000000000000000000000000000000000000000Dc000000000000Qd000000000000ES000000000000Eu000000000000HzR00600000000Ez00K00000000z0z7z000000000llzzOIKQ0000qVkzz000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000U0000000000000z0000000000000zoLMMM0000000tz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z0000000000000xE0000000001124F1100000111246I1100000112269L211001123137HM221111221138HP32111231125AHS33222411225AHe54335112236BIl666B3333468AHz66H44555579GFz8N66667779EIJCuBCEE889CKSjzC","h2":"00000000000000g0000000000000g0000000000000s0000000000000z000000000000ku000000D00000cx000000000000tw0008D000000czx80fy0000000uozlox0000000ztuzzz000000gzryzywmwimzquoqrzzzz00000000000h0z0000000000b0Wt000000000e0Uqv00000000k00ixt0000000k00gWty000000b000ntuybc00jw0000Uturadfdx0000eklzqzors0000bdoqzuutt00dbiirqutvztibWnzgytxvtvuuolzrovzvzzxzq0000000000000d0000000000000q000000000u00pd00000000q00hdg0000000z000ppg000000p0000zll00000k0000hwtzlqkyz00000lRpgkxrx00000phzzdzvt000wtthwlRvno0dwwptlzJzhtzzpzpwpdplzwzxl0000000000nl0j000000000pr0vv00000000xc0drr000000rok00dpws0000jlr00dxXwomomsrl000pgXrijopop000pilvwvkmqz000Xpztiypsrv0dixpxtprywrzggnailgzztxvrzdigdixzntrmvnnnzvlntpvztwGAACCBBAACrBAqE9ABDAB9BmBAqC99ABAA7BzBBz9N7zzABCzAC8tw8F9Dpwvt9EByj9LC59BCAAA9zqvBH75BBABC9zwzC9IA09BCA8znv6898406776tEA9CC8780980BB999CC44A000C97C9A98700009A677A0900000ojgvxWdjojlqjtodjqoljjWWzgztoqZlojjoolozlt0lqdjtovtgzzRl0zjooqjzvRlltz0ZgjqMdgztttdR0ovdjj0dRdtltl0gqql0zll00td000000tztllRd000000Rzl0dzt000000ttdlRt0000000dl00000000000t00000000000E0p0000000000H09o000000000D0FNg00000008F0ILLzE900008I00DNmzIF9B7EF00DMGyzGEEECI000DGSmzEDEFE0007DBNzuMLNK0070BBGdzqNMW77GGFIGPqz0bjGDBDINLMZzx00XNH7ZVYgznf00z00000000000a0u0000000000i0Oz000000000X0byx0000000Jd0lrruaO0000Jk00XwwzjdORHad00XtfztgZZaVl000XfzzzZXZea000HXTwfjurxq00H0TTftwdxtvHHffblfzzr0qdfXTXlwrttrl00yyiHttlrolT00w00000000000f0s0000000000c0oo000000000c0hzz0000000hZ00zZfKK0000wm00zzzTwKKPhch00hoohzzsuqsm000houPjouojm000zZuzh0xssc00oPhozhu0zfmohhZhzZhzz0sEhuuouZuhzP000zhP0ZZzPo000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a0000000000000z0000000000000z00T000000000Ozbw000000000OxzzgOmz0000Uuzzzp0000000000000V0000000000000b0000000000000X0000000000000e00000000000STy000000000000kz000000000000tw000000000000zz0G000000000Zvz00d00000000ez0Qz00000000Yzz0GF000JFJbwzz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000Y0000000000000v0000000000000z00e000000000Wzaz000000000WzzzaWws0000fwzzz00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000o0000000000000o0000000000000o0000000000000zoZ00000000000zzz00z00000zzzz00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000R0000000000000R0000000000000R0000000000000zRJ00000000000zhX00X00000XXwz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z00000000000000000000000000000000000000000z","h":"00000000000000g0000000000000g0000000000000s0000000000000z000000000000ku000000D00000cx000000000000tw0008D000000czx80fy0000000uozlox0000000ztuzzz000000gzryzywmwimzquoqrzzzz00000000000h0z0000000000b0Wt000000000e0Uqv00000000k00ixt0000000k00gWty000000b000ntuybc00jw0000Uturadfdx0000eklzqzors0000bdoqzuutt00dbiirqutvztibWnzgytxvtvuuolzrovzvzzxzq0000000000000d0000000000000q000000000u00pd00000000q00hdg0000000z000ppg000000p0000zll00000k0000hwtzlqkyz00000lRpgkxrx00000phzzdzvt000wtthwlRvno0dwwptlzJzhtzzpzpwpdplzwzxl0000000000nl0j000000000pr0vv00000000xc0drr000000rok00dpws0000jlr00dxXwomomsrl000pgXrijopop000pilvwvkmqz000Xpztiypsrv0dixpxtprywrzggnailgzztxvrzdigdixzntrmvnnnzvlntpvztwcGGKJIIGHKqIHrUEGILGIFImIHrKFEHIHGCIzIIzFzBzyGIKzHKEswEYFMpvusFNIwiFsJ8FIJHGHFzruIiC8IIGIJEzvzKFjH0FIKGCznuAEFE70ABBAsOHFKJECE0FD0IIFFFJJ77H000KFCKFHFEC0000FHACCH0F00000jfhsjwwhhzmmmzjchjzfocxqWoouTKsqffEjfqohZZfjcjqsmWqWZuhhshfhqhcxhZZZhhTjuucsqfozZhZZTjhjowqozouZhh0fjufjouhZoPZP0cffchzZZzzZho0sm0zPZuhPoPPz000uPPzoZuoh0000hhZhhz0u00000r00000000000A0o0000000000C06n00000000090AGe00000005A0CEEzA600005C009FlzCA674AA009FBxzB99A8C0009BJkz999AA000498FzvFEFE004088BbzrGFS44BBACBHnz0ZkB989CFEFXzy00TGC4XSWezog00z00000000000a0u0000000000i0Oz000000000X0byx0000000Jd0lrruaO0000Jk00XwwzjdORHad00XtfztgZZaVl000XfzzzZXZea000HXTwfjurxq00H0TTftwdxtvHHffblfzzr0qdfXTXlwrttrl00yyiHttlrolT00w00000000000f0s0000000000c0oo000000000c0hzz0000000hZ00zZfKK0000wm00zzzTwKKPhch00hoohzzsuqsm000houPjouojm000zZuzh0xssc00oPhozhu0zfmohhZhzZhzz0sEhuuouZuhzP000zhP0ZZzPo000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000d0000000000000o0000000000000z00e000000000Wzev000000000WzzzhWtq0000ezzzzq0000000000000T0000000000000b0000000000000X0000000000000b00000000000URz000000000000jz000000000000wr000000000000zz0I000000000bvz00g00000000fw0Qy00000000Zzz0IE000IEIcszz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000c0000000000000w0000000000000z00c000000000Vzey000000000VzzzhVtw0000dzzzz00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000o0000000000000o0000000000000t0000000000000zoZ00000000000zzz00z00000zzzz00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000R0000000000000R0000000000000R0000000000000zRJ00000000000zhX00X00000XXwz0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000z00000000000000000000000000000000000000000z"},"z":{"n1":"EDDDDDDDDDDDDDDDDDDCEDCCCCCCCC","n2":"LLLLKKKKJKLKLKKKKJKKMLKKJJJJJJ","gros":"SRQPOQPRRSRSTUTTSSSTPRTSRRRRQQ","agressif":"HGGHIJJKKMNNNNNOPPPRPONNOPPPPP","regulier":"EEFFFGGHHIIIHHIJJJKKJJIIJJKKLK","loose":"FFFFHHIIJKJJJKKLLMNNLLKLLLLNNM","serre":"FEFEEFGGGJHHGGIIJJJLJJJJJJKKKK","passif":"FEEEEEEDEEDDDDCCDEEEDDCDDDEEEE","x":"LLLKLJLNOPIJKJJKNPQQHIIGINSbca","x2":"LLLKKLMOORJJJJIJMLQRJHFFFOUXZU","m":"HGGGHHIKKKHHIIIJKLLMLKKJKKLMMM","m2":"IHGHIIJJJKHGHIJKKKLLKKJKJKLLLL","h2":"HFDFJLPTTSBAACEFNRTSIHHJGJYbbf","h":"DDDDDFIQSRBBBCDEHOQRKJKHHHSUbY"}});
  loadShort13({"eq":"JDEEDCCCCBDCFGKFFEDCCCCDCFGHKGFEEDDCDCFGHIKGFEDDCDDGGGHIKGFEDCDDEFGHHIKGFEDDDFFFGGHIKFEDEDFFFFGGHHKFEECFFEFFGGHHKEFEFEEFFFFGGGNFDFFFGGGGGHIHTFGFFFFGFFFHHHcOHHIIHHHHIIJPnMFFGEEEEFEFGGHMGGFFEEFEFGGHJNHGFFFFFGGGIJKNHGFFFFGHHHIJJNHGGGFGHGGHIJJNHGGFFHGGGHIJJOHHGGHGHHHIIJJRJHHIGHHHIIIJLUJJJHHHHHIIJJKYIIKHIIIIIJKLKcJQIJJJJJJKMLLgWIJJJIIIJKMSXqNFGGFFFFGGHHHINHHGGFFGGHHHIJNHHHHGGHHIHIJKPIHHGHHHIIIJJKQIIHHHIJHHIJKLSJIIIIJIIIJJLLUJJJJJIIIIJKLMWKJJJJIIIJKLLMZLLLNJJJJKLLLNcLLRJJKKKKLLNNfMUKKKKLLLLNNOhYJJKKKKKLPSWZqPGHHHGHHHIIIKJPIIHHHHHIIIKJKRJJIIIIIIJKKKLSKJJIIJJJLJKLMUKKJJJJJLIJKLMVKKKJIJMJJKLMMXLLKKJNJJKLLMNZMLLKQKKKKLMNObMMMTKKLLLMMNOdMMVKKLLLLMNOOgOYKLLLMLMMOOQjbMMNNNOPRUXZcrRHIIIHIIIIJJNKSJJIIIIIIJJOKLUKKJJIIJJKOLLMVLKKJJJKKPKLMNXLLLKJKLPKKLMNYMLLKKLRKKLMNOZMMLLLSKKLMMNObNMMMUKKLLMNNOcNNOXKLLLMMNOPfOQZLLLMMMNOPQhSbMMMNNNNOQSTkdQQQRRSUVYacerSIJJIIIIJKLNRKUKKJJJJKKMNSLMVLKKKJKLMOSLMNWLLLKKLNOTLMNNYMLLLMNPTKLMNOZNMMMNQULLMNOOaNNNOQWLLLMNOPdOPQSXMMMMNOPQfQSUZMNNNOPPRShTVaNOOPPPQSUUjWcPQQQRRSUWXYmdTUUVVWXZacdeqTJJKJJKLLNOQULVKLKKKLMNPRULMWLLLLLMOPRVMNOXMMMMNOQSWLMNOZNNNOPQTWLMNOPbOOPQRUXMMNOPQdPQRSUYNNNOPQRfRSTWZOOOPQRSThUVXbPPQQRSTUWjWYbQRRSSTUVXXlZcSTTUUVWXZaaneWWXXYZaacddfqVKKLLLNOPRTVXMXLMMMNOQSTVYMOZNNNOPQSUWYNOPbOPPQRTVWZNOPQdQQRSTVXZNOQRSfSSTUVYaPPQRSThTUVXYaQQRSTUViWXYZbRSSTUVWXkYZacTTUUVWXYZmabdVVWWXXYZabncdWXXYYZabccdoeZZaaabccdeefq","rk":"ByvswyxxvspfFj9nmqtwutqlbEgV7cjlprrnkYEaUM6ZehmokgVDhXPL5UYchieSCjbTMK4QWZadP9gfWQKI3RRTWL7idbTOKI3NNOH6daXVOLJG2JHC5aXUSQLIGE1FA4WUROMLKGDB182NLKJIHGD97701BBA9976543210","push":"y000000448EMo0y00000468EOy0Ky444446AEQy4Oey44468CISy4EUoyKCAACISy44QeyyUKKGKUy44KUyyyeYSQYy6ACSeyyyyoeeyCEKOeyyyyyyyyGKQSYyyyyyyyyOQUeooyyyyyyyYeeoyyyyyyyyyyyyyyyyyyyyyyo00000004448O0y0000004468Q00y00004446AS004y0444446AU004Ey444446CU0444My44466CY4444OUy6668EY44444QoyOACGe44446MYyyYoyy46666Keoyyoyy668AEEUyyyyyyCEEIQUoyyyyyyeeoyoyyyyyyyyU00000004446E0Y0000004446G04e000044446I044o44444446K0444o4444468I04444y444468M44444Gy44668O444446Uy668AS444446OeyOSYe444466QYeyUey666666Ceoyyey888ACESeyyyyyOQSeUYeoyyyyyM00000004446A0Q0000004446C04U000044446C444Y44444446E0444e4444446E04444e444446G444446o44468I444446Ky6668K4444466Sy8IIY4444466OYyKOo4666668QYeyYy66688AAUeoyyyGIKOMQUYoyyyyE0000000444680I0000004446804M000044446A444Q44444446A0444U4444446A04444Y444446C444446e44466E4444466e6668G4444466Ky68AS4444466GQy8IY4466666ISUyQo6666888KYeeyyCCEIGIMSeoyyyA0000000444480E0000004446804G0000444468444K44444446A0444O4444446A04444S444446A444446Y44466C4444446e6666E44444668y668K44444666Ky8AQ44666668MOyKe66666688SUYyyAACECEGMYeyyyA0000000444480C0000004446804E0000444468444I4444444680444K4444446804444O444446A444446U44466A4444446Y4666C44444666o668I44444666Cy88M44466666IKyEe66666668MOSyy8AACACEIUYoyy","bb":"S444444668AGU6e66644668AGU66y6666668CIY688y66668ACKe6688y8888AEKe6688Ay8AACGOo6688ACyACEIQy6888ACGyGKMUy88AACEIMyQUeyAACCEGKQYyYoyEEGIKKQUeoyyyKMOQSUYeyyyyyeooyyyyyyyyyyO46664666668G6U666666666AI68Y66666668AK888e8666668AM688Ao886668AO6688Ay88888CS6688AAy888ACY66688ACyAACGe68888ACEyEGMo88888ACEKyKSy88AAAAEGOSyeyCCCEGGIMYeoyyOQSUUYeeoyyyyI46644466668E6M6666466668E68Q666666668G688U66666668G688AY8666668G6688Ae88868AK6688AAo8888AM66688ACo88ACQ66888AACyACGU88888AACGyEKe888AAACCIMySoAAACCCEGOSUyyIKMOOOQUYeyyyG46644466668C6I6666466668C68K666666668C688O66666668C688AS8666668E6688AU886668E6688AAY88888G66688ACe888AK66688AACyAACO688888ACEyCEU888888ACEGyKe8AAAAACCIKOyyEEGIIIKMSYeyyE46644466666A6E6666466666A68G666666668A688K66666668C6688M8666668C6688AQ886668C6688AAU88888E66688AAY8888G66688AACoAAAK668888AACyACO888888ACCEyGY8888AAACEGKyyCCEEEEGIMSYyyC46644466666A6E6666466666A68E666666666A688G66666668A6688K8666668A6688AM886668A6688AAQ88888C66688AAU8888E66688AAAeAAAG668888AACyACM888888AACCyES8888AAAAEEIyyACCCCEEGIOYyyC4664446666686C6666466666A68E666666666A688G66666668A6688I8666668A66888K886668A66888AO88888C666888AU8888C666888AAeAAAE668888AACyAAI688888AACCyCQ8888AAAACEGyyAACCCCEEIMUyy","sb":"0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000I44444444468E4Q4444444468G46Y444444468G666e64444668I4668o6646668K44668y66666AQ446688y6668CU4466688y888EY6666688AyACIe6666688CGyGOy668888AEKOyeyAAACCCEIUeoyyMOQSSUeeoyyyyG44444444466C4K4444444466C46O444444466C466S44444466E4666Y6444468E44668e666668I446668e66668K4446688o668AO6666668Ay8ACU6666668ACyCGY6666688AEIyQo8888AAAEKOUyyGGIKKMQSYeyyyE44444444446A4G4444444466A46I444444466A466M44444466C4666Q6444466C44668U666666E446668Y66668G4446688e6668I46666688y88AM66666688AyACS66666688CEyIe688888AAEIMyyCCEEEGIKQYeyyC4444444444684E4444444466846G444444466A466I44444466A4666M6444466A44668Q666666A446668U66666C4446688Y6668E46666688o88AI66666688Ay8AO66666688ACyEU6688888ACEIyyAACCCCEGMQYyyA4444444444684C4444444466846E4444444668466G44444466A4666I6444466A44668M666666A446668Q66666A4446688U6668C46666688e888G66666688Ay8AK66666688AAyCS66688888CCGyyAAAAACCEIMUyyA4444444444684A4444444446846C4444444668466E4444446684666G6444466844668I666666A446668O66666A4446688S6668C46666688e888E66666688Ay8AI66666688AAyAO66688888ACEyyAAAAAACEGKSyy"});
  function cands13(d){
    const P=d.pot,cap=Math.min(d.maxTo,Math.max(d.minTo||0,...d.opps.map(o=>o.stack+o.bet))),out=[];
    if(!d.toCall){
      out.push({id:'check',name:'Checker'});
      if(d.canRaise){
        const add=(b,f)=>{if(b>=Math.min(d.minTo,cap)-1e-9&&!out.some(o=>o.amt===b))out.push({id:'bet',amt:b,frac:f,
          name:'Miser '+(b===cap?'à tapis':f===1?'le pot':f>1?'1,5 fois le pot':f<.5?'1/3 du pot':'2/3 du pot')+' ('+fmt(b)+' bb)'})};
        for(const f of [1/3,2/3,1,...(d.street===3?[1.5]:[])]){const b=Math.min(cap,roundHalf(Math.max(d.minTo,P*f)));if(cap-b>.25*P||b===cap)add(b,f)}
        if(cap<=2.2*P)add(cap,cap/P);
      }
    }else{
      out.push({id:'fold',name:'Se coucher'},{id:'call',name:'Payer'});
      if(d.canRaise&&cap>d.currentBet){
        const c=d.toCall,add=t=>{if(!out.some(o=>o.amt===t))out.push({id:'raise',amt:t,name:'Relancer à '+fmt(t)+' bb'})};
        for(const f of [.6,1]){const t=Math.min(cap,Math.max(d.minTo,roundHalf(d.currentBet+f*(P+c))));if(cap-t>.3*(P+c)||t===cap)add(t)}
        if(cap<=d.currentBet+2.2*(P+c))add(Math.max(d.minTo,cap));
      }
    }
    return out;
  }
  // Deux lectures de l'adversaire : son style mesuré à cette table, puis un joueur solide moyen.
  // Le conseil retient la moyenne, pour rester bon même si l'adversaire change de style.
  // V13.4 · Le défaut est démasqué : le coach en tient compte, comme le ferait un bon joueur.
  // Il ne lit toujours aucune carte cachée. Il corrige seulement les mains probables et les abandons de ce joueur.
  function known13(d, opts, E) {
    const k = d.exp13, o = k && d.street && d.opps.find((x) => x.seat === k.seat);
    if (!o) return null;
    const s = LEAKS13[k.id][(d.level || 3) - 1], n = d.opps.length, P = d.pot, Pc = P + d.toCall;
    const c = classify(d.hole, d.board, catOf(evaluate(d.board)), boardTopRanks(d.board)), cls = fastDraw(d.hole, d.board) && d.street < 3 && c !== 'strong' && c !== 'top' ? 'draw' : c;
    const WEAK = { strong: .95, top: .88, mid: .74, draw: .5, ahigh: .5, air: .24 }, GOOD = { strong: .78, top: .42, mid: .15, draw: .28, ahigh: .07, air: .05 }, BEST = { strong: .62, top: .22, mid: .12, draw: .27, ahigh: .05, air: .04 };
    const add = (x, v) => { x.ev += v; x.evs = x.evs.map((e) => e + v); };
    if (d.toCall) {
      if (!(o.s === 'bet' || o.s === 'raise') || o.bet < d.currentBet - 1e-9) return null;
      const lead = o.s === 'bet', frac = o.bet / Math.max(1, P - o.bet - d.bet);
      let a = 0, t = null;
      if (k.id === 'bluff' && lead) { a = .62 * s / (n > 1 ? 1.6 : 1); t = WEAK; }
      if (k.id === 'abandon' && lead && d.street === 1) { a = .42 * s; t = WEAK; }
      if (k.id === 'timide') { a = .85 * s; t = BEST; }
      if (k.id === 'taille' && lead) { if (frac > .85) { a = .85 * s; t = GOOD; } else if (frac < .45) { a = .8 * s; t = WEAK; } }
      if (k.id === 'serre') { a = .2 * s; t = GOOD; }
      if (!t) return null;
      const E2 = (1 - a) * E + a * (t[cls] ?? .2), w = t === WEAK, move = E2 - E;
      opts.forEach((x) => {
        if (x.id === 'call') add(x, move * Pc * (d.street < 3 ? .85 : 1));
        if (x.id === 'raise') add(x, w ? .45 * a * Pc + Math.max(0, move) * .5 * Pc : move * (Pc + (x.amt || 0)));
      });
      // La parade enseignée reste un choix valable tant que la main s'y prête.
      const good = (x) => (k.id === 'bluff' && x.id === 'call' && (c === 'mid' || c === 'top' || c === 'strong') && d.toCall <= .8 * P) || (k.id === 'abandon' && w && x.id === 'call' && (c === 'mid' || c === 'top' || c === 'strong' || cls === 'draw') && d.toCall <= .5 * P)
        || ((k.id === 'timide' || k.id === 'taille' && !w) && x.id === 'fold' && c !== 'strong' && c !== 'top' && cls !== 'draw');
      return { E: E2, id: k.id, weak: w, good };
    }
    let hit = false;
    opts.forEach((x) => {
      if (x.id !== 'bet' || x.fold == null) return;
      const f = x.fold, X = f > .995 ? 0 : (x.ev - f * P) / (1 - f), all = P + 2 * x.amt; let g = f, Y = X;
      if (k.id === 'peur') { g = f + (1 - f) * .7 * s * (n > 1 ? .4 : 1); Y = X - .12 * s * all; }
      if (k.id === 'station') { const q = x.amt >= .6 * d.stack ? .35 : 1; g = f * (1 - .5 * s * q / n); if (E > .5) Y = X + .16 * s * all / n; if (E >= .6) Y += 1.5 * s * P * Math.max(0, Math.min(1, x.amt / P) - 1 / 3) / n; }
      if (k.id === 'abandon' && d.street > 1 && o.s === 'check' && (o.line || []).some((a) => a[0] === 1 && a[1] === 'bet')) g = f + (1 - f) * .45 * s * (n > 1 ? .5 : 1);
      if (g === f && Y === X) return;
      hit = true; add(x, g * P + (1 - g) * Y - x.ev); x.fold = g;
    });
    const good = (x) => x.id === 'bet' && x.amt <= 1.2 * P && (k.id === 'station' ? E >= .6 : k.id === 'peur' ? n === 1 : k.id === 'abandon' && n === 1);
    return hit ? { E, id: k.id, bet: true, good } : null;
  }
  // Contre ce défaut, ces mises rapportent autant ou plus en vrai, même si le modèle hésite.
  known13.free13 = (d, k, o) => o.id === 'bet' && (k.id === 'station' ? o.amt >= .5 * d.pot : k.id === 'peur' && (d.level || 3) < 4);
  // Il ne reste que le joueur qui attend les très bonnes mains : relancer pour prendre les blindes devient rentable.
  function steal13(d) {
    const k = d.exp13, h = d.street ? null : handScores(d.hole);
    return !!(k && h && k.id === 'serre' && d.n > 2 && !d.raiseCount && !d.limpers && d.opps.length === 1 && d.opps[0].seat === k.seat && d.canRaise && d.stack >= 25 && (h.pair || h.hi >= 7 || h.play >= 1.5));
  }
  // Une phrase courte qui relie le choix au défaut trouvé.
  // V13.9 · Nom du coup, lu dans la suite publique des mises.
  function move139(d,id){
    if(!d.street||id!=='bet'&&id!=='raise')return '';
    const L=d.line||[],at=(l,s)=>(l||[]).filter(a=>a[0]===s),up=(l,s)=>at(l,s).some(a=>a[1]==='bet'||a[1]==='raise'),st=d.street;
    const ag=d.role==='opener'||d.role==='aggr',foe=d.opps.find(o=>o.pre==='opener'||o.pre==='aggr'),quiet=s=>!up(L,s)&&!d.opps.some(o=>up(o.line,s));
    if(id==='raise')return at(L,st).some(a=>a[1]==='check')?'checkraise':'';
    if(st===1)return ag?'cbet':'';
    if(st===2)return up(L,1)?'second':!quiet(1)?'':ag?'late':foe?'probe':'';
    return up(L,1)&&up(L,2)?'third':'';
  }
  const MOVE139={
    cbet:['Mise de continuation. ','Continuation bet. ','Mise de continuation (c-bet)\u00a0: tu as relancé avant le flop, puis tu gardes l’attaque au flop.','Continuation bet (c-bet): you raised before the flop, then you keep attacking on the flop.'],
    second:['Deuxième mise. ','Second bet. ','Tu as misé au flop et tu continues au tournant\u00a0: ton adversaire doit payer une deuxième fois.','You bet the flop and keep going on the turn, so your opponent has to pay a second time.'],
    third:['Troisième mise. ','Third bet in a row. ','Miser au flop, au tournant et à la river raconte une main très forte. Ton adversaire le sait aussi.','Betting the flop, turn and river tells a story of a very strong hand. Your opponent knows it too.'],
    late:['Mise de continuation retardée. ','Delayed continuation bet. ','Tu avais relancé avant le flop et personne n’a misé au flop. Tu reprends l’attaque au tournant.','You raised before the flop and nobody bet the flop. You attack again on the turn.'],
    probe:['Personne n’a misé au flop. ','Nobody bet the flop. ','Le joueur qui avait relancé n’a pas misé au flop\u00a0: il a souvent une main moyenne.','The player who raised before the flop did not bet it, so they often have a medium hand.'],
    checkraise:['Check-raise. ','Check-raise. ','Check-raise\u00a0: tu checkes, puis tu relances quand l’autre mise.','Check-raise: you check, then raise when the other player bets.']
  };
  // Choix correct contre un très bon joueur, mais un autre gagne plus contre ces adversaires.
  function theory139(d,x){
    const k=x.th139;if(!k||x.label!=='mixte'&&x.label!=='acceptable')return;
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,e=x.eq||0,set=(a,b,c,z)=>{x.simple=T(a,b);x.lesson=T(c,z)};
    if(k==='eq'){
      const a=x.act139,b=x.plan95,ok=x.label==="mixte";
      if(a==='fold')set(ok?'À ce prix, te coucher est un bon choix avec cette main.':'Te coucher se défend. Continuer rapporterait un peu plus ici.',ok?'At this price, folding this hand is a good choice.':'Folding is fine. Continuing would earn a little more here.','À la dernière carte, garde tes meilleures mains pour payer.','On the last card, keep your best hands to call with.');
      else if(a==='call')set(b==='raise'?'Payer est solide ici. Relancer gagne parfois plus.':'Payer se défend\u00a0: ta main bat ses bluffs.',b==='raise'?'Calling is solid here. Raising sometimes wins more.':'Calling is fine: your hand beats their bluffs.','Payer de temps en temps évite de te faire voler le pot.','Calling now and then stops others from stealing the pot.');
      else if(a==='check')set(d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n))?'Checker est un bon choix\u00a0: tu vois les cartes sans rien payer.':(x.eq||0)<.35?'Checker est un bon choix\u00a0: inutile de bluffer à chaque fois.':'Checker est un bon choix\u00a0: tu peux encore payer s’il mise.',d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n))?'Checking is a good choice: you see the cards for free.':(x.eq||0)<.35?'Checking is a good choice: no need to bluff every time.':'Checking is a good choice: you can still call if they bet.','À la dernière carte, mise surtout tes très bonnes mains et quelques bluffs.','On the last card, bet mostly your very good hands and a few bluffs.');
      else set((x.mval139?'Des mains moins fortes peuvent payer. ':'Ici, tu comptes surtout sur un abandon. ')+(b==='check'?'Checker se défend aussi.':b==='fold'?'Te coucher se défend aussi.':b==='call'?'Payer se défend aussi.':''),(x.mval139?'Weaker hands can call. ':'Here you mostly rely on a fold. ')+(b==='check'?'Checking is fine too.':b==='fold'?'Folding is fine too.':b==='call'?'Calling is fine too.':''),x.mval139?'Mise quand des mains moins fortes peuvent payer.':'Un bluff est rentable s’il fait coucher assez souvent de meilleures mains.',x.mval139?'Bet when weaker hands can call.':'A bluff pays off when it makes better hands fold often enough.');
    }
    else if(k==='donk')set('Miser avant le joueur qui a l’attaque est rare. Checker le laisse souvent miser à ta place.','Betting before the player with the lead is rare. Checking often lets them bet for you.','Checke, puis réponds à sa mise : suis, relance ou couche-toi.','Check, then respond to their bet: call, raise or fold.');
    else if(k==='check')e>=.6?set('Checker se défend et cache ta force. Miser ferait payer des mains moins fortes.','Checking is fine and hides your strength. Betting would make weaker hands pay.','Avec une bonne main, miser gagne souvent plus contre des joueurs qui suivent.','With a good hand, betting often wins more against players who call.'):
      set('Checker est un bon choix en général. Ici, une mise gagnerait souvent le pot tout de suite.','Checking is a good play in general. Here, a bet would often win the pot right away.','Quand les autres se couchent souvent, une petite mise rapporte plus.','When others fold often, a small bet earns more.');
    else if(k==='bet')set('Cette mise se défend. Ici, checker garde mieux tes jetons.','This bet is fine. Here, checking keeps your chips safer.','Avant de miser, demande-toi quelles mains moins fortes vont payer.','Before you bet, ask which weaker hands will call.');
    else if(k==='call')x.plan95==='raise'?set('Payer se défend. Relancer gagnerait un peu plus ici.','Calling is fine. Raising would earn a little more here.','Une relance peut gagner le pot tout de suite.','A raise can win the pot right away.'):
      set('Payer se défend contre quelqu’un qui bluffe. Ici, ces joueurs misent surtout avec de bonnes mains.','Calling is fine against someone who bluffs. Here, these players mostly bet good hands.','Plus ton adversaire bluffe, plus tu peux payer.','The more your opponent bluffs, the more you can call.');
    else if(k==='fold')set('Te coucher se défend avec cette main. Continuer rapporterait un peu plus ici.','Folding this hand is fine. Continuing would earn a little more here.','Compare tes chances au prix à payer.','Compare your chances with the price you pay.');
    else if(k==='raise')set('Cette relance se défend. '+(x.plan95==='fold'?'Ici, te coucher coûte moins cher.':'Ici, payer rapporte un peu plus.'),'This raise is fine. '+(x.plan95==='fold'?'Here, folding costs less.':'Here, calling earns a little more.'),'Relance surtout les mains très fortes et quelques bluffs avec de bonnes cartes à venir.','Raise mostly very strong hands, plus a few bluffs that can still improve.');
  }
  // Après la vraie raison, l'autre choix possible ; puis ce que ce joueur-là permet en plus, à part du conseil de base.
  function close139(d,x){
    if(!d.street||x.boardTie10||x.huge13||x.known13)return;
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr;
    const W={fold:['Te coucher se défend aussi.','Folding is fine too.'],call:['Payer se défend aussi.','Calling is fine too.'],check:['Checker se défend aussi.','Checking is fine too.'],bet:['Miser se défend aussi.','Betting is fine too.'],raise:['Relancer se défend aussi.','Raising is fine too.']};
    const plan=x.plan95!==x.act139?x.plan95:x.altId139;
    if(plan==='bet'&&x.label==='mixte'||x.read139==='bet')x.simple=x.simple.replace(/ (Miser risque surtout de faire coucher|Miser ne ferait pas coucher)[^.]*\./,'').replace(' No tested bet has a clear advantage.','');
    if(d.street<3)W.fold=['Te coucher se défend aussi\u00a0: d’autres mises peuvent suivre.','Folding is fine too: more bets may follow.'];
    if(x.label==='mixte'&&!x.th139&&!x.soft13&&W[plan]&&!(plan==='raise'&&d.street===3)&&plan!==x.act139&&plan!==x.read139&&x.fine139?.includes(plan)&&!(x.act139==='fold'&&plan==='call'&&/trop cher|trop justes|too expensive|too low/.test(x.simple))&&!/se défend|bon aussi|is fine|good too/.test(x.simple))x.simple+=' '+T(...W[plan]);
    const r=x.read139;if(!r||d.opps.length!==1||r===(['erreur','acceptable'].includes(x.label)?x.plan95:x.act139)||/^(Suspect|Innocent|Démasqué)$/.test(d.opps[0].label||''))return;
    const n=d.opps[0].name,R={call:['payer marche bien aussi\u00a0: il y a souvent un bluff en face.','calling also works well: they often bluff here.'],fold:['te coucher marche bien aussi\u00a0: ses grosses mises sont rarement des bluffs.','folding also works well: their bets are rarely bluffs.'],check:['checker marche bien aussi\u00a0: une mise se fait rarement payer par moins bien.','checking also works well: weaker hands rarely call.'],
      raise:x.readVal139?['relancer rapporte plus\u00a0: les mains moins fortes paient souvent.','raising earns more: weaker hands often call.']:['relancer marche bien aussi\u00a0: cette relance fait souvent coucher.','raising also works well: it often gets a fold.'],bet:x.readVal139?['miser rapporte plus\u00a0: les mains moins fortes paient souvent.','betting earns more: weaker hands often call.']:['miser marche bien aussi\u00a0: une mise fait souvent coucher.','betting also works well: it often gets a fold.']}[r];
    x.lesson=T('Contre '+n+', '+R[0],'Against '+n+', '+R[1]);
  }
  function pre139(d,x,price){
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,a=d.action.type;
    const good=t=>{
      if(d.probe139||t===a)return false;
      if(t==='raise'&&!d.canRaise||t!=='raise'&&!d.toCall)return false;
      const to=t==='fold'?null:t==='call'?d.currentBet:Math.min(d.maxTo,Math.max(d.minTo,roundHalf(d.currentBet*(d.raiseCount?3:2.5))));
      const y=judge({...d,probe139:1,action:{type:t,to,delta:t==='fold'?0:t==='call'?Math.min(d.toCall,d.stack):to-d.bet,allIn:t==='raise'?to>=d.maxTo-1e-9:t==='call'&&d.toCall>=d.stack}});
      return ['mixte','bon','excellent'].includes(y.label);
    };
    const fold=good('fold'),call=good('call'),raise=good('raise');
    if(a==='fold')return call||raise?T('Cette main est à la limite. Te coucher évite un coup difficile, '+(call?'payer':'relancer')+' se défend aussi.','This hand sits on the line. Folding avoids a hard spot, and '+(call?'calling':'raising')+' is fine too.'):T('Cette main est à la limite. Te coucher évite un coup difficile.','This hand sits on the line. Folding avoids a hard spot.');
    if(a==='call')return fold?T('Cette main est à la limite. Payer '+price+' se défend, te coucher aussi.','This hand sits on the line. Calling '+price+' is fine, and so is folding.'):raise?T('Payer '+price+' se défend et cache ta force. Relancer marche bien aussi.','Calling '+price+' is fine and hides your strength. Raising also works well.'):T('Payer '+price+' se défend avec cette main.','Calling '+price+' is fine with this hand.');
    if(a==='raise')return fold?T('Cette main est à la limite. Relancer peut gagner le pot tout de suite, te coucher se défend aussi.','This hand sits on the line. Raising can win the pot right away, and folding is fine too.'):call?T('Relancer peut gagner le pot tout de suite. Payer se défend aussi.','Raising can win the pot right away. Calling is fine too.'):T('Relancer se défend avec cette main\u00a0: tu peux gagner le pot tout de suite.','Raising is fine with this hand: you can win the pot right away.');
    return T('Checker se défend\u00a0: tu vois le flop sans rien payer.','Checking is fine: you see the flop for free.');
  }
  function names139(d,x){
    if(!d.street||x.th139||x.label==='neutre'||x.boardTie10||x.huge13||x.known13&&/défaut|flaw/.test(x.lesson||''))return;
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,bad=x.label==='erreur'||x.label==='acceptable',act=d.action.type==='raise'?(d.toCall?'raise':'bet'):d.action.type;
    const id=bad?x.plan95:act,k=move139(d,id),mine=evaluate(d.hole.concat(d.board)),made=catOf(mine)>0&&(catOf(mine)>catOf(evaluate(d.board))||catOf(mine)>=4),soft=x.label==='mixte'||bad&&act===id;
    x.move139=k;
    // Une carte qui empêche l'autre d'avoir la meilleure main.
    if((id==='bet'||id==='raise')&&d.street>1&&!made&&(x.eq||0)<.42){
      const s=[0,1,2,3].find(s=>d.board.filter(c=>(c&3)===s).length>=3),ace=d.hole.find(c=>(c>>2)===12&&(c&3)===s);
      if(s!=null&&ace!=null&&d.hole.filter(c=>(c&3)===s).length===1&&!soft){x.simple=T('Ton '+cardStr(ace)+' empêche ton adversaire d’avoir la meilleure couleur. C’est une bonne carte pour bluffer.','Your '+cardStr(ace)+' means your opponent cannot have the best flush. It is a good card to bluff with.');if(k)x.lesson=T(MOVE139[k][2],MOVE139[k][3]);return}
    }
    if(!k)return;
    const w=MOVE139[k];
    if(k==='cbet'&&!soft&&!made&&d.opps.length===1&&(x.eq||0)<.62)x.simple=T('Ton adversaire a souvent raté ce flop. Ta mise peut gagner le pot tout de suite.','Your opponent has often missed this flop. Your bet can win the pot right away.');
    if((!soft||x.label==='mixte'&&act===id)&&!x.simple.startsWith(T(w[0],w[1])))x.simple=T(w[0],w[1])+x.simple;
    if(!bad||act!==id&&k!=='second'&&k!=='late'&&k!=='third')x.lesson=T(w[2],w[3]);
  }
  function knownWords13(d, x) {
    if (x.steal13) {
      const en = window.PKi18n?.lang?.() === 'en', up = d.action.type === 'raise' && !x.huge13;
      x.simple = en ? 'Only one player is left, and they wait for very good hands. Raise to win the blinds.' : 'Il ne reste que ce joueur, et il attend les très bonnes mains. Relance pour gagner les blindes.';
      if (x.huge13) return;
      x.lesson = en ? 'If they fight back, fold your weak hands.' : 'En cas de résistance, couche tes mains faibles.';
      return;
    }
    const k = x.known13, b = x.plan95, bad = x.label === 'erreur' || x.label === 'acceptable';
    if (!k || x.huge13) return;
    const T = (fr, en) => (window.PKi18n?.lang?.() === 'en' ? en : fr), W = {
      bluff: { call: ['Ce joueur mise trop souvent sans rien. Ta main suffit pour le suivre.', 'They bet too often with nothing. Your hand is good enough to call.'] },
      timide: { fold: ['Ce joueur ne mise qu’avec une très bonne main. Mieux vaut te coucher.', 'They only bet with a very good hand. Folding is better.'] },
      peur: { bet: ['Ce joueur abandonne trop vite face à une mise. Ta mise peut gagner le pot tout de suite.', 'They give up too fast when facing a bet. Your bet can win the pot right away.'], check: ['Ce joueur abandonne trop vite. Avec une bonne main, checker peut le garder dans le coup.', 'They give up too fast. With a good hand, checking can keep them in.'] },
      station: { bet: ['Ce joueur paie trop souvent. Mise pour faire grossir le pot.', 'They call too often. Bet to grow the pot.'], check: ['Ce joueur paie trop souvent. Miser avec une main fragile marche mal.', 'They call too often. Betting a weak hand rarely works.'] },
      abandon: { call: ['Ce joueur mise souvent au flop, puis abandonne. Suis pour voir la prochaine carte.', 'They often bet the flop, then give up. Call to see the next card.'], bet: ['Ce joueur a misé au flop, puis s’est arrêté. Ta mise peut gagner le pot.', 'They bet the flop, then stopped. Your bet can win the pot.'] },
      taille: { fold: ['Ses grosses mises annoncent une bonne main. Mieux vaut te coucher.', 'Their big bets mean a good hand. Folding is better.'], call: ['Sa petite mise annonce une main faible. Tu peux continuer.', 'Their small bet means a weak hand. You can continue.'], raise: ['Sa petite mise annonce une main faible. Attaque-la.', 'Their small bet means a weak hand. Attack it.'] }
    };
    const w = W[k.id]?.[b];
    if (!w || k.id === 'taille' && (b === 'fold') === k.weak) return;
    if (k.id === 'peur' && b === 'check' && (x.eq || 0) < .6) return;
    if (b === 'bet' && bad && d.action.type === 'raise' && d.action.to > (x.amount95 || 0)) return;
    if (k.id === 'station' && ((b === 'bet') !== ((x.eq || 0) >= .5) || b === 'check' && ['strong', 'top'].includes(classify(d.hole, d.board, catOf(evaluate(d.board)), boardTopRanks(d.board))))) return;
    if (!bad && x.label !== 'mixte' && b !== (d.action.type === 'raise' ? (d.toCall ? 'raise' : 'bet') : d.action.type)) return;
    x.simple = T(w[0], w[1]);
    x.lesson = T('Tu connais son défaut. Le coach en tient compte.', 'You know their flaw. The coach takes it into account.');
  }
  // V13.9 · Recalé sur des dizaines de milliers de vraies fins de coup contre les bots actuels (validé sur des mains mises de côté).
  // Chances de gagner (5 repères), puis les mêmes selon la taille, puis : plusieurs adversaires, dernier à parler, tirage, départs, valeur du calcul,
  // puis les repères selon le niveau des bots, les pots surrelancés et une simple paire.
  const CAL139={"av_bet":[0.065,0.104,0.078,-0.045,-0.021,0.046,-0.056,-0.1,-0.206,-0.325,0.02,-0.023,-0.004,0.417,-0.529,0.182,0.087,0.155,0.023,0.148,0.064,0.037,0.012,0.013,0.067,-0.114,-0.042,-0.069,-0.095,-0.113,-0.0,-0.268,-0.013,0.045,-0.105,0.127],"av_raise":[0.129,0.148,0.026,0.286,-0.001,-0.148,-0.185,-0.245,-0.262,-0.213,0.076,0.042,0.083,1.202,-0.281,0.202,0.135,0.23,-0.154,-0.149,0.088,0.043,-0.051,-0.104,0.48,-0.292,-0.283,0.083,0.165,-0.033,0.007,-0.056,-0.028,0.008,-0.078,-0.171],"av_call":[0.013,0.007,-0.117,0.044,0.061,-0.026,0.001,0.035,-0.007,0.04,0.071,-0.089,0.012,0.021,-0.017,-0.05,-0.077,0.108,-0.003,-0.042,0.158,0.095,-0.023,-0.007,-0.033,-0.022,-0.0,-0.01,0.009],"fin_bet":[0.033,-0.031,-0.022,-0.052,-0.026,-0.033,-0.145,-0.131,-0.246,-0.117,0.208,-0.088,0.0,0.312,0.041,-0.02,0.085,-0.03,-0.042,0.065,-0.039,0.049,0.063,0.059,-0.012,-0.003,-0.026,-0.107,0.104,-0.121,-0.028,0.131,-0.051,-0.162,-0.053,0.074],"fin_raise":[0.044,-0.024,-0.024,-0.045,-0.192,-0.086,-0.074,-0.109,-0.245,-0.114,0.07,0.089,0.0,0.727,0.058,0.074,0.143,0.1,0.16,0.077,0.129,0.13,0.109,-0.02,-0.052,-0.001,0.094,0.024,-0.019,-0.031,-0.018,0.068,0.075,-0.027,-0.043,-0.018],"fin_call":[-0.072,-0.061,0.047,0.075,0.025,-0.008,-0.016,0.0,0.021,0.065,0.123,0.137,0.054,-0.009,0.007,0.011,-0.026,-0.042,-0.01,0.035,0.018,-0.03,-0.02,0.003,0.058,-0.033,-0.019,0.008,-0.007]};
  // Une simple paire faite avec une carte du joueur (et rien de mieux)
  function pair139(d){return catOf(evaluate(d.hole.concat(d.board)))===1&&catOf(evaluate(d.board))===0}
  function cal139(d,opts,E){
    const P=d.pot,Pc=P+d.toCall,base=opts[0].ev,t=Math.min(3.999,Math.max(0,(Math.min(.9,Math.max(.1,E))-.1)/.2)),i=Math.floor(t),h=[0,0,0,0,0];h[i]=1-t+i;h[i+1]=t-i;
    const mu=d.opps.length>1?1:0,ip=d.opps.every(o=>postflopRank(d.posIdx,d.n)>postflopRank(o.posIdx,d.n))?1:0,dr=d.street<3&&fastDraw(d.hole,d.board)?1:0,st=d.street===3?'fin_':'av_',x4=(d.level||3)>=4?1:0,t3=d.role==='aggr'||d.opps.some(o=>o.pre==='aggr')?1:0,op=pair139(d)?1:0,e5=E-.5;
    opts.forEach((o,k)=>{
      if(!k||o.ev==null)return;
      const c=CAL139[st+o.id];if(!c)return;
      let x=h;
      if(o.id!=='call'){const z=Math.min(2.5,o.id==='bet'?(o.amt-d.bet)/P:(o.amt-d.bet-d.toCall)/Pc)-.6;x=h.concat(h.map(v=>v*z),mu,ip,dr,(o.fold||0)-.4,Math.max(-1.5,Math.min(1.5,(o.ev-base)/Pc)))}
      else x=h.concat(mu,ip,dr);
      x=x.concat(h.map(v=>x4*v),h.map(v=>t3*v),h.map(v=>t3*x4*v),[1,e5,t3,t3*x4,x4,t3*e5].map(v=>op*v));
      const y=Pc*x.reduce((a,v,j)=>a+v*c[j],0);o.ev+=y;o.evs=o.evs.map(e=>e+y);
    });
  }
  function pick139(d,opts){
    let b=opts.reduce((x,y)=>y.safe>x.safe?y:x);const c=opts.find(o=>o.id==='check');
    // Rivière équilibrée : quand plusieurs choix se valent, on conseille celui que l'équilibre joue le plus souvent.
    if(d.street===3&&d.opps.length===1&&(d.level||3)>=3&&opts.every(o=>o.freq!=null)){
      const near=opts.filter(o=>b.safe-o.safe<=.05*d.pot),F=o=>opts.reduce((s,z)=>s+(z.id===o.id?z.freq:0),0),top=Math.max(...near.map(F));
      b=near.filter(o=>F(o)>=top-1e-9).reduce((x,y)=>y.safe>x.safe?y:x);
    }
    // Relance-bluff qui ne gagne presque rien : se coucher reste le conseil, relancer est noté « les deux se valent ».
    const f=opts.find(o=>o.id==='fold'),k=opts.find(o=>o.id==='call');
    if(b.id==='raise'&&f&&d.street<3&&(!k||k.ev<f.ev)&&b.ev-f.ev<=.12*d.pot)return f;
    // Simple paire face à une mise : à valeur proche, payer garde le pot raisonnable.
    if(b.id==='raise'&&k&&d.street<3&&d.opps.length===1&&!fastDraw(d.hole,d.board)&&pair139(d)&&b.ev-k.ev<=(d.role!=='aggr'&&d.opps[0].pre==='aggr'?.4:.12)*d.pot)return k;
    return b.id==='bet'&&c&&d.street<3&&lead139(d)&&b.ev-c.ev<=.4*d.pot?c:b;
  }
  function deep13(raw,cs,opt={}){
    const d=canon13(raw),th=opt.fast?null:river13(d,cs),eq139=!!(th&&th.every(Boolean)),w=eq139?((d.level||3)>=4?.9:(d.level||3)>=3?.6:.5):d.street===3&&(d.level||3)>=4?.7:.5,a=mindEval(d,cs,{samples:1880,smart:1,...opt}),b=mindEval(d,cs,{samples:1316,smart:1,...opt,model:d.n===2?'m2':'m',balanced:true});
    const mix=(x,y)=>x==null?x:(1-w)*x+w*y;
    if(eq139)b.opts.forEach((o,i)=>{o.ev=th[i].ev;o.freq=th[i].freq});
    const opts=a.opts.map((o,i)=>({...o,ev:mix(o.ev,b.opts[i].ev),fold:mix(o.fold,b.opts[i].fold),eqC:mix(o.eqC,b.opts[i].eqC),evs:[o.ev,b.opts[i].ev],freq:b.opts[i].freq}));
    const E13=mix(a.eq,b.eq),c13=d.toCall,Pc=d.pot+c13;
    if(d.street){const v=opts.map(o=>o.ev);cal139(d,opts,E13);if(w>.5)opts.forEach((o,i)=>{if(o.ev!=null){const k=(o.ev-v[i])*(1-2*(1-w));o.ev-=k;o.evs=o.evs.map(e=>e-k)}})}
    const kn=known13(d,opts,E13);
    // Un choix qui coûte cher face à un adversaire équilibré, ou qui risque beaucoup trop de jetons, perd de sa valeur.
    const topB=Math.max(...opts.map(o=>o.evs[1]));
    opts.forEach(o=>{o.risk=topB-o.evs[1];o.over13=d.street&&o.amt!=null?Math.max(0,o.amt-d.currentBet-2.3*Pc):0;
      o.ev-=(d.street?.1:.5)*Math.max(0,o.risk-.08*d.pot)+.08*o.over13;o.safe=o.ev});
    const noise=(i,j)=>i===j?0:Math.hypot((1-w)*a.noise(a.opts[i],a.opts[j]),w*b.noise(b.opts[i],b.opts[j]));
    // Classes de mains de l'adversaire principal, pour l'explication.
    const seen=fi=>{const id=a.ord.indexOf(d.opps[fi])+1,bc=catOf(evaluate(d.board)),tops=boardTopRanks(d.board),t={};let n=0;
      for(const [r,z] of [[a,1-w],[b,w]]){let k=0,tot=0;const u={};for(const s of r.S){if(k++>260&&d.street<3)break;const q=s.hs[id],c=classify([(q/52)|0,q%52],d.board,bc,tops);u[c]=(u[c]||0)+s.wt;tot+=s.wt}
        for(const c in u)t[c]=(t[c]||0)+z*u[c]/tot;n+=z}
      return t};
    return{opts,eq:kn?kn.E:mix(a.eq,b.eq),noise,seen,known:kn,th:eq139?th:null};
  }
  // Chances exactes d'une main contre une autre avant le flop (169 x 169), pour des conseils sans hasard à tapis court.
  const EQM13=(()=>{const s=atob('pqWipamnqKemp6ikmzGCg4KEh4SFhoaHhp59MICAgISGg4WEhoOafHgufn6AgoSEhIWEnX97eC55fX+Bg4OFhp+AeHd2LHp8fYCDg4Odfn56eHQueXx/goOFnH9+e3l2cy57fX+ChJ5+f318d3ZzLnh9foGff359fXd5dHMufX6Bn39+fn56enp3eC2Cg56BgH59fHx5eXd6LYSZgHx+fn18fnx9e3wtdWVdVlFNSkhFRT92G3FiWlBPS0dFQ0E9bmwfZF5ZWldVVVVTUl9dXx9bWFdXVlNUVVFYV1lYIlVWVFRWVVZXU05WU1MkUFZVVlZVUk1MVVNRTiRSVFRXVFRLR1VRUlFRJFNUVVZWRURTUlJQT1AjUVNTVENBU1BTUE5QTyRTVFRDQFJQUFBRT09RJFVWQkBRUVFTU1FPTk8kVDw6T01RUVJRUFBTUSBkXFhRTktJRkRBfkl0bmdnYmFgYGFeXHhuG19YUE5LRkZFQT1gZlwgW1dXVlZVV1ZRWmNWViNWWFVVVVdUV1RfTVRUJFRUVVRXVlVOYExTUk8kVFVWV1dVSVlIUVFQUCVSVFNVV0dbRFNSUVBOJVNUVVZFW0JSVFFSTk8mVFZVRFlBU1NUUlFQTyZWVkJbP1NSUVJRUFJSJlY/WDpPU1RSUlFQUFEhXldUTktJR0ZCjE17dGlkZGFgYWBgXY50SHFnYWFiYF9gXl12bWsbV1BPS0hGREM9WWNgVCNVVVZXVlhXVlVfXE1TJFVUV1VXVlZOX1xLUVEkU1VWV1ZWSlxdSFJQUCZSVVZXVkdcWkRSUk9OJVVUVlVIW1pEVFFRUlAmVlZXRFtaP1NSUlNQUSZXVkVbW0FSUlNUUlRSJ1g/WFc8UVJSUVJTUFMiVE9KSEZFQ0OWTIKAdF9gXV1dXF1ZlXpJfnFeXl5bXF1aWZN8eUZpXFpbXFldW1h3bmpmFUpLREJBQD49Ul1bWEggT09RUVNSUEpbWVRHTCBNUVJTU1JHWVhXRExMIVBRUVNURllYWUBNS00hUFFTUUJXV1Y/UE9NTCBRUVRCWFdXP01MT05NIVJUQFdYVjxRUFFOUE8gUT9YVlU8UE9QT09QUCJLRkVCQT89mE2IhoZyXVpZWlpZWJh+S4OGcFpcW1pZW1iZf3pGgGpWWVlXWFlYm4F/fEVfVVZYWVdXWXdsa2VaEUNCQD08OzpHWlVTUEMbS0xOUlBRRFhXU1E/Rx1NTE9QUUJYVVZUPUdIHU5OT08/VlRTVTxKSUkeTVJQPVZUVlQ5S0xKSRxQTzxXVFZUOkxMS0xLIE87VFNSUzdKTUxNTE0fREVCQUFAoE6Mi46Odl1cWltcWp+FTIWLi3NcWVtbW1meg35JhIlqWVpaWVlYo4SBfkiEYVdYWFlYXKWGg4B+RFhUVlhaWVp3b21kXVMRQD89PDw6Q1haVFNQPxxJS05QUEJXVldTUDxIHUxPTlA/VVZWVlQ7SUgeTlBSPlhWVVRVO0tLSh9PUD5XVlRUVDpNS01LHlI7VFVTV1Y3T01NTU0fQ0NCPz6jT42Mj4+UdVxbW1tYooZMi4yNk3RbWVpbWKCFg0yHiY1sW1haWlmlh4WASYaKYlZbWVtaqYmFgX5GhFdWV1tZWKqLiIWBfkRRVFVXXFh3bm1mXVNMED88PDw6P1dVVlRRTjwcSUpOTz9WWFhVUlE6Rh1LT1A/V1dWVVdTOkhIHlBPPlZWV1VVVzhLS0wfUTtWVVVVVFQ5SkxOSx1BP0A/p0+NjY+Tl5N2WlxaWaeGTImNjpGWdVpbW1qmhYBMioyPkGxaWlxZqYeDhEuFi45kW1laW6qIhYJ/SYeKWFdaWVytjIiFg35GiE9UWFxbrYyMioWDgEVHUlVXWndubmdeVUxGETs7Ojo+VlVUVlNQTTgcSUxNPVVXV1NWUVI5SB5LTz1WVlVXVVdSOElJHU87VFRUV1VWVzdLS0weP0A+qE6PjpGRlZSWdVlZWKmITYmNj5OUlXRaWlenhYFLi4qLkJRuWVpXqoiGgUuHjI+RZVpcXK2IhYOASYiJjVlZWVevjYqGg4BHiYtQVlparoyNiIWDf0eHSVVXWq+MiYuHh4SBRURSVFZ3b25oYVZNRUAOOzs4PVVVU1VVUlFOOBxMTT5VVlZVVVZVUDlKHk86VVVSVlVWVVI2SksdPjysTY+OkZKVlJWUdFpZqYlNioyOkJOTlnRaVqmGg0yJjI+SlJNtWlasiIOBSomKjpGWY1lZr4qHhH9JiIeOkVpYWq2NiYaEgEiHjI1RWlmujI6IhYN/RYiKSVhbsI2Mi4mEgX9Fh0RTVrGNi4qKh4eEfkRCU1d3b25nYFZORT49Djs5OlRTVVVUVVJPUDYcTztTU1JWVlNVUVM3Shw7rUyPi5GRlZWWlph2VqqGS4qNjpKTk5OUc1WphYRLiIyQkZWTk25XrIeFg0iHjIyQlpJkWbCGhIR+R4eKjZCVWVexjIqHhIFHiYqOkVNar4uLh4WCgEaJi49KWrCMioyJhIKBQoiKRFSwjYqKjIeEgoBDiUBWsY2Mi4qLiIWEg0I/VXdubWdfVU9HQD46DTc5UlJTU1RVVFFQUTUbr06Rj5OVl5mYmJmadrCIS46RkpSWlpmZmnSviYNJjY2Rk5iVmJVtrIqHhEuHiY6RkpOWaLCMh4iAS4iLjo+Tk1ywj4qHg4BLiouPk5VVsY2QjYaDgkuKjI+TT7GOj4yJhYKBSIiMj0ezj4+PiomHhIBHjo9FtJCPjouLioaDhEiQQrORjoyLioyLh4aGSEF3b3BnYlpRS0VBPz4RJ3pqZFtYVVNPT05IdnMpa2ZjYmJfX19eW2hnZClkYGFfX15hXltiXl9fLF9fYF9fXl5fXVddWlgtW11dXV9gXlhXXVtZVi5eX1xeX15UUVpaWlhXLVxcXV5hUk9bWVlXV1YvXF1eXk5MWFhYWFhYVy5eXl9MS1lZWFdXWVhXLl5eTEhYWFhWV1lZWFctXEZFVlVZV1lZWFdZWSqkoqOmqampqaqppqWbL4OChISJh4iIiYelm3svgIOBhYWGiYiGpJt8ey59f4CDiYaFhaabfXx5L3t/f4SGhYajoIB7eHQse32AgoaFpJyBgH16di96foCDhaKegIB9eHZ1Lnp6f4KinoGBgH16eXYvgIGDo59/f399e3l3dy2BhKKggoGAf358eXx6L4WknH+AgoF/gHyAfX8sZV5YVlJOTEpJRX93HmJbVk9PSkhHRkF5YF4gXlxZWltbV1hVclpXWSRaWVpZWVlZWW1VU1ZWJ1dWWFpaWlloU0tVVlMpVVZWWlpYaE1MVlZTUShWWVhXWWZLR1ZVU1JSKlZXWFhmSEZWVlRVU1IpWFpZZkdGU1VVU1RTUylZWWZGQ1ZXVlVTVVVWKVtkQT9SV1VUVVVVVVYnXVhXUVBPS0xEhY1Mc2hlY2ZiY2JkX393bx9YVE5PTEpIR0FyWmVVJVlZWllbWltab1RiUlQoV1daXFtbWWpSX0tWVChYWFpaXFloT2FLVVRSKlhaW1lbZktfSVVUU1IrV1lZWmhJXkdXVFVVUitYWlpmSF1FVVZWVVJXK1taZ0VcRVZZVlhVVlUqW2NCXD1XVVZVVVZXWCZUVExMSEdGR4mTS4JyYGJhYF5gYF2JlXpJa19eXmBfX15bgHZuZxpQSkhHR0RDQmxRXVlLIlRUVVVXVlVpT15YR08jUlNUVlhXaEpdWEZPUCVTVVVXV2VIWlpEUk5PJVRVVFRjRVtZQlFRT1AlVFVXZEVaXEFSUlJRUSZXVmREW1pAU1JSUlRSJlhjQ1hYP1JSUlJSU1QmT0pHRkVGQo6aSoeIc15eXV1cXlqLl31LhmpcW1xbW11YkJuAf0dhWFhaXFtcXH93bWVeFURHQ0JBQD1lTFlVVEMgUE5RVFRSZEZaVlVDSiFPUFJRVGREV1lWQUxLIVFQU1NiQ1hYWD5OTUsiUVRUY0RXWlY/UE5OTiFVVGRAWVhXPVBPTk5PIlZhP1VVVzxQTlBQT1EhRUREQkA+jJxMiIuMc1xaWVtaWIyaf0uGimpaWVhZWVaTnIJ/R4VgVVhZWVlbk6OEgn5FWVNVWFpYWnt3bGVcUxFCQD0+PjthRFdTU1BAHUtOTVJRXkJVVVJRPkceSk9PUWA/VVNXUj1ISR1PUVFiP1dUVlY7TEpLHlFQYD1UU1RUOk5LS00eU2A+UlVVVjlMS0xOTh5CQ0JAPpCgToqOjpJ1WVtcW1mOn4JMiYyNbFlbWltYk6SGg0qJh2RYWVtbW5aniIJ/R4ZZVlhcXFqTqoiGgn1FUFRVWFxafXdwZ11USxFAPz08OmBAVlVUUlA9HEtNUE9gP1hXVVRSPEgfTlBRXz9VVVZWVDxISR9RUWI+VlVXVlU6TExNH1FdO1ZUVlZUOkxMTUweQUFBPpCjS46OkZKXdlxcXFiSooZOi5COkm9ZWltak6aGhEyLi45lWFpcWZaniIWBSIeLWVpaW1qXq4uEg4BIhlBVV1palayPi4eEf0RJUldZXX12bmdeVU1FET08OjpfPlZXV1RRUDoeS05QXz1WVlVWUlM7SB1PUF88VlZVWFdVOElLH1FeO1RWV1dWVThMTE4fP0A+k6NPi4+Sk5WWdVpaWZGjhUuKi46TlW1ZWVaWqIWCS4uMjpNlWltblquIg4JKiI2NXFtZW5WuioWDf0iHiVBYW1iWro2KiIJ/RYtIVllal66Oi4uHgYFCRFFVVn53b2lhV0xHQxA7OjlePFRWV1dVUU85HU1OYDxYVldWVVRQOkoeUlw7VFRXVlVVUzdMTB4+P5KkTouNkJKXlZd1WVaSpYRMiY2Ok5aUbVpWk6mIhEqKio6SlmZaW5eriISCSYmKjpJcWFqWromChIBGiImMUVhZla6NioaGf0eJjEtYW5avjI2JhoOBQ4dEVlaWsI2Oi4qGg4JGQVRVfndwaF9XTUdCPg87OV87VFVVVVhWUk86HU9bOlNTV1ZVVFFUN0sdPZGnS4yNj5GVlJWYdFeSpYRKi4+OkpWWlm5YlKiGhEmKio6SlZRkWJeriYSBSoeKjpGUWlqTsYqGg4FIh4uMkFNZlrCMiIaDgUaHjI1NW5awjYyKhYN/RoeLRVWWsI6Mi4iGhIBGi0JXlbGOjoyMiYWDhERAV313bmhfV09KQkA7DzlcOlNRVlNVVVJTUzcclq1LjpORlJiWl5qadZWriEyNj5KWl5eXmG2XqouGS4qMj5KVlJRpmK6MhoJLh4yOkpaUX5eyi4iCgEuJjI+SlFeWsI+Mh4WBSYiMj5RQl7KNj4qFhIJLiIyOSpmxj42LiYaEgUmMjkeZs5COi42IhoSFSJBEmbSQkY6OjouHh4dGRH53cGljWVJMRUM/PhJ0J2ljW1hVUVFPTEdpb2UpY2BiYF9fXl5bYGteXS1hXmBfX19hX19lVl1aLV9eXmBhYV5YZlVaW1YuW15dYGFgU2JTWllYVzFdXV1gYFJiTlxZWVpWMF1eXF5PYEtaWFdYWVcvXl1gT2FLWltYWVlYWTFfX0tjS1lbWltbWllaLWBGX0RWV1pZWFlaWlkqLGxkXllZVVRSUUx/aGcqZmZiYmVhYmJfeGFiYS5jZGNiZGNhZXVdW15bL2FhYmJjY2NwWlZdXVsyXWFhYWFhblZVXVxbWDJgYWBiY25WUl5eXlpbNF5hYWFsUlBcXV5bWVk0X2BhbVFPXF5eW1xbXDJiYW1PT1xbXFxaXFxcMmVqSktYXl1bXFpeXFwwnqGkpqqoqqesp6illS+Eg4WHioiLiouopJl+LYKDgYeJiIiLqKecf3svgICDhIqIi6ennX99eS99f4GFhoikpZ5/fXl3L3x/gIWIpKKeg397d3YwfH6ChKWln4OCfn15djCAg4WkpaCBgoF/fHh4MIKJpaahhISBgn16fHwvhqemnoOEgICAfn9/gTBeWFdVUlBQTUiBf3cjW1dUT09PTExFdnJaVyVdWVxeX1xdXnJvVVVYKFxbXl1eXl5tbFNQWFgsWV1cXl5damdRTFhWVS5YXFpdXWpqTk5YV1ZTLllcXFxraUxLWlhXV1YvX11damhKS1lZWldWVi9fXGlpSklYWFhYWFlaL19pZkZCWVpYWVdYWVoqVFJSUE1NSkeNi5JMbmJhYmFhYmJfgYB3aB5SUEpMSkhIRW9rUl9NJFZXW1pbWVprak5eTFAoVVdYW1pbaWdOXEdSUipWV1hYWWhoSl5JVVNSKVVZWllmZkpbRlVUU1IpWVlZZ2hJXURWVVNTVCpaW2dlSF1FVFZWVFVYKVtlZEZZRFVVV1hVVVgqT01LSUhHRY+Ml0uJbl5dYV5eX16TkZyBSWJbXV1gX19fgX93Zl4aSUdHRkVFQWtqS1hXRyRSVFRWWFZlZkpbWENNJVJVVVdWZ2NIXFpFUVEmU1RXVmhkRlpbQ1BRTiZVVlZlZERaWkRRUlFRJVZWaGVDW1lCUlVQU1MoV2JiQ1hZQFJUUlJUUydJRkVEQ0KRj5pLio5tXVxdXFtalJGdgUqKYlhbXl5dXJaTooSCSVpYWFxeXFuAgHdnXlYVQ0VBQkA/ZWNHVVdUPyJNUFJVU2RiRFZXVUNLIU1SU1NiY0NZWldBS0siT1RTZGRCWFhZPlBNTyNVV2JjQVdXWD5PUE9RI1RfYD9WWFY8UE9QUlAjQ0JBQT2Oj5tMio6ObVlZWllYk5CghEmIjGJXWlpbWpaUoYOBSYhYVVdbWVmTlKeGhH9HUFRWWFtafn12Z11TThI/PTw+PGBfQVRUUk88HUtMUFFhYD9WVlNRPEgfTlBQYWA9VlVWUzlJSh9PUmJiP1VVVVY6TEtMIFBeXDtUVFVXOkxOTk4fQkJBQZGPnk2Nj5GScFpcXFqWkaGGS4uOkGRdW1xcl5OlhoVLiolZWF5bW5eVp4mFgUiHUFhYXFqWlqyKhoKARUpTV1hbf353aV9VTUUSPz08PF9fPldYVVNNPR5NT1BhXj5WV1dWUTxJH09RYWA/V1dXV1Q7S0sgUl5ePFVWWFlYOEtNTiA/Pz6RjqFNjo+Qk5ZvWllXlpOlhEyKjo6VZlpaW5iUpIeES4mMj1tbXFuVlqmIhoJIioxTWlpblJetioeEf0aISldYWpaXr42Kh4N/RkVRVlh/fndoYlVOR0MRPj07X18+VFZWVlJROx5OUWBgPVdXWFlUUjpMH1FeXTxTVlZXV1Q5Tk0gPz6Sj6FLjY+QkpeXb1xXlJKmhUqNjY6SlGRbXJiTqIiDTIqLj5JcW1qXl6uHhINIiI2QU1xcmJWuiIeEgEeJi0taXJeVro2KhoOAR4dFVVmYl6+OjYqGg39GQ1VZfX13al9YTkdCPxE9OWBgO1ZWWFdTU1I7HVFdWztVV1dXVVNUOU0eO5OOpEyLjo+Sl5SWb1WVkaWES4uOjpKVlGVZmJOpg4RKioqOk5dbWZiWrYeDg0qKjI+TVluVlbGIh4GARoiJkExalZWujIqHg4FFh4tFV5iVsI2Mi4aDgEaKRVqYlLKNjI2Kh4KER0FWfn12aGBYUEhEPz4POlxbOlRVVVVWVFNUOB2WkadLkI+UlZeYmZpumJSmhUuLjI+Sl5SVapuXqYmES4yNj5OVl2GWma6LhYJNioyPkZVXmJixjYiEgkuJjpCTUpiVr4+Kh4SBS4eNjkqYl7GOjYqJg4JKjI9HmZqyjoyOi4eDhUmRRZqYspKPjY6KiImISkN+fndoY1tTTkdFQkETdXInX1tYVVFRTk1JYmtnXi1eX2FgYWBeX11mZVZYL19dXl9gX19ZZWJUWVcvX19fXmBgVWVlUllXWDBdX2BfX1BiYE9ZWldXL1xeX2BRY2BNWlpZV1YvX2BfT2NhTFpaWlpXVy9hYUxjY0pZWVtZV1daL2FKXmBFWVpaW1tZWVssdSpiX1lYV1RTUkt4YWpgLmNjY2VjZGNidVxlXF8wYGJgZGRjYnFcZlZcWjNgYWNjY2RwV2dVX11aNGBkYWNkblRmUl1cW1ozYmNiYW9UZlBeXFxcWTRiZWNtUWROXFxfXVtcNGNjblBkTl1dXV5dXFw0ZGpMYUhdW1xcXl5eXzEwZGBeV1pZVlVQfHhjYC9mZmZmZmZmaHh1XltfM2RkZWdqZmdzc1xaXl01Y2VmaGdncXFaVGFeWzVhZGZlZ29wVlZhYF1cOGRlZWZvb1VVYWFfXl43Z2dkcm5VUmBhYGBdXzhmaG9wVVFfYl9hYF9hOGhubk9OYl9gYWBgX2A1nqOkqKqrqqypqqimly+GhoeGi4mLjqqop5p/L4ODgoqJi4unp6ibgXwvgICEhouKpqalnoJ+ezB8g4SIiaSmoqKBfXt4MXyAg4elpqWghIJ/engwgoSGp6amoYWEgX97eDCGiKampqKFg4OAe359Moinp6SehoaFgn+CgYEwVFFSU09RTkyJiIV3I1JPTktOTExLcW5sU08kWVpbXl9eXW9ta05PVSlaW1xcXV5qaWtPTVZULFlaXF5ea2pnTUlXV1QtVlpcXmpoZ0tLWldWUy1dXV5samdLSltZWVZWL15gaWlnS0hZWVpYWVsvX2loZkpGWFpbV1lcWy9QTk5OTEtIl5KPnEljXmBiZGNiYoiHhnZeH01LR0pJR0hsbmhLWkkkVFZZWlxbbGpnSlpIUidVWVtcWWlmZ0pcRlNRKlVWW1toZ2ZJXkhUVlIrWFxZaGhmR11HVlZTUipaWmpoZkZdR1hYVVdVLF1mZGVFXURVV1NWV1UqS0pJSEdFmJOTnkuOZVxeYWBhYZqVlaGFS1paXGBiX1+Ih4Z3YFYbRkNGRkRBaGZmSFlVRCNRVlZXWGdlY0haV0JOJlNXVldnZGRHXVlFT04mVlhXZmRjRFxcRFFQUSlYWWdoZERbXEJVUlRUKFdjY2BDXV1BU1NTVFUnR0dFREKXlZCfTYyPZFtdXF9dmJaSooVJjFtXW19dW5mZlqaGg0lRVlhdYFyGhoZ2YFZPFkBCQUJAY2ViRVZUUj4iUFBSUWRlYUNaV1VBSyRSVFRkY2JDWVpXP05NJFRWZGNjQVtZWkBRTVAlVmBhYEBZWVg9T1BRUSRDQEJAk5GPoEuMjpBkXVpbXZmTkaKFTIuMWVlaXFyWlpOlh4NJiFJVWFpZlZeVqIqEgUdLVVZZWoWFg3dfWE9GEj4+PTxgYF9AV1JRUD0fTU9QYWBgP1VWVFM7SSBOUWFgXz1WVVhXOktKIVFdXl0/WFVWVjlLTE8gQD8/l5KRoUyNj5GSZ1tdXJmUkaKFSoyPkVxaXVuXmJamiINJiotSWltalpeWq4mFgkiJTFhaW5WUlq+Kh4WBREZTVlmGhoN3Y1dQSkITPj49YV9eP1ZXVlJPPR9QUWJgYDxXV1dUUzxMIFFgXV06WFhVWFQ4S04hQD+Wk5CiTJCPkpOVZltbmJeTpoZMi4+PlF1bXJiXlqiFhEmKjJFSW1uVl5arh4WESIaKTFpdlZWWroqJgoBFiUZWWZaWlrCOi4eEgUZEWFqEhYR3YVhPSkNBED08YF9ePVZXV1VRVD0fUF5eXDtWV1dXU1Y6Th89lZOQokqNkJCSl5ZlWZeTkaWES4uNjpOWXFyXmZanh4NJi4uPk1Zbl5WXrIeGgkiIi5BMXJWWlq+JhoOBR4iJSFiXlpewjYmGhIBHjERal5aXsIyOi4iChEZCWIWFhHdhV1FIQ0I/ETteW1s9VVVXWFRUVTkdmZWTok6Oj5GTl5aXaZuWlKmFTYuNkJOXll+bmperhoZNjI2RlZdXmpibroqHhE2KjpCUUpaXmbKKh4SCSoiMkEyZmpiwjouJhYBKjZJImZmaso6PiomEhkuSRpqYl7OPj4+NhoiJS0SEhYR2ZF1ST0lEQ0IUdHNsIlRUT09MSktHWmRgXU8sWlpZW1tcXFViYV5QVSpZWVpbXF1RYWBfTFVULFhaXF1cT2BeXkxUVFQrWltcXE5eYF5KVVdUUytcXVxLYl9dSVdYV1VULF5dTF9eXkZXWFdWVFcsXkldXFtGVVVYVldXWS10bidZU1RST05OTXFaYmFXLFxeXV9gYF9uV2NfUVcvXFxfX2FhbVNlYlFWVzBcX2FhYGpSYWNPWVZWLlxdX19oUmJhTVhXV1YuXmFeak5hYkpaWVlXWTBhYWxNYmFMWllZWVhZL2BqTGBgSllaW1pZXFowbytbWlVUVFJTUXZyWWNXLWBfYmJkZGRxcFdiVlgwX2RiY2RjcG9YY1FaWTJgYWJjZHBuVWVUXFtYNWFhYmNua1JjUVxcWVk1YWJhb21SYk9eXV1bWzZiZXBuUmZPXl1cXFxbNGRtalBhTV5dXl1eXl00LltbWVVXVlZUe3VyW1gwYmNlZWhmZ3R0cFlYXDBkYmZmZ2hxcXFXV1xcNWFkZmZocnBuWFFeXFs3X2NlZ3Bub1ZWXl9dWThkZmZycG9VU2BgX11fOGZncXBtU1NgYmFeXmA4aG9salNRYWFgYF9iYjegpKWorqytrqyqqaaWLoeGiYiOjY6pqqelmn0vhIaFiIyMqqmqpZ1/ey9/gYiIjaempaeegn57MH2BhImnpqWjoYN/enYvg4WJp6empqOGg398ejGGiKmnpqajhoWDfn+AMoanpaWlpIeGhIKBgoMxTk5NT0xNTZORjo53Ik1MTUlNS0twcGxmS0kkVllbXV1dcWtrZktJUydWWVteXmxsaWlMSFVVKldaXV1samlmTEVXVlUtV11dbWpoaEpKWFdWVC1fXWtsaGpKSFpbWFhaMF5samlpSUdaWltaWFovSktOS0pJm5iVkaNLWl5fX2NjY5GQj4x3WB1ISEZJSEhqampmSFlGI1RXWVtbaWlmZUlaRVAnVFdYW2poZmVKXEJRUStYW1hnaGZnSV9IVFRUKllcaWhoZEdfRlZWVFYqW2lrZmZGXkNVWFRWVytGSUZGRpuYlpKjS49aW15fYWCam5qVpoZIU1lcXmJfkI+QjnZXThpFQkZEQ2ZmZmRDWFNCJFFVVVZlZWZlRllYP00nUlVXZ2ZmY0VcWUFPUCdXWWhmZGNDWllDUlJSKFlmZGZjQ1taQlNUVVMnRkRCQ5iWlZCiS4+SW1peW1+ZmZaUpYVJjFNZXV9emJiZlaqLhEhMV1pcX4+Pjo13Vk5JFj5BQEFjYGJiQ1ZUUTsiTVJSZGNiYkFYV1VASyFTVmRjY2NCV1hXP05QIlZiYmNiP1lZWjxQUVEjPz9AlpWQjZ9LjI2QW1lYWpaWlJCkhUiMjVJXW1uWlpeTp4aCSIpKV1halZaVlqqGhYNFRVRUWI2MjIp3Vk5IQxE/PzxfYV5ePVZTUU88Hk5QYmJfXjxYV1NSO0sgUWJhX189V1hWUztOTSBAP5mWkZCjSo6PkpZcWluXl5SRpoRJi46PUlxclpaWlKmHhEeLjEtZXZaYlJiqioaDRolGVlmYl5iVsIqJhH9GRVRZjo6MjXZZT0lCQRI/PmFhX189WFhUUFI8H1JiYl5fO1dXVlRVOk4gPJiTkpCiSY6QkJOXW1uXl5STp4ZJi46Pk1VblpaWk6mHhEeLjI9LW5eXlZWtiYaDR4eMR1qXlpeVr4uIhH9GjENal5eWmLCOjIiGhUZCWY2OjYt3V1BIREFAED5fYV5fOlZXWFRSVTsfmJWRjqNIjo6PkpaVW5aVlZGnhUiNjY6SllSWlpeUrIaFR4mMkZNOlZWVlq2IhoJHhY2PSJaVlJWxi4SEgEaMj0SVlpWXsY+JiIWBRpBEl5eVl7KNjYuGhohJQYqJiYh3WE9MRkFAPxB1cmtkHU9NSUhJRkVSX11bWUwnVlZXWFlYTV5eWlhJTydWVllaWkxdXF5bR1BPKFVaWFlJXlxaW0ZSU1AnVllcSV1dXVpEU1FSUipaWkleXF5dQ1ZVVVVTKVxFXFtZW0JTVVNUVFUpdW5lIlBPTk1LSkhtU2FdWk4qWllcXV5cbFFgXF1OUSxYWlxeXWtPX2BfS1NSLFldXVxqTl9gYElUVFUtWl9daUxfX11JV1ZUVSxcXGtLX15fSVdXVldXLVxnSFxeXkZWWFdYVlgrb2UnVVBRUU5RTm9vVGBfUS1bXl9gYF9sbFViXU5WL1xfYGJibWpRYV9PV1YxXl9hYW1sUGBkTVhYVzFdYGFraU1gYk1aWFlZMGFhbGpOYmFLW1paWVoxY2toTGFhSVlbW1pZXDBoKlZVUlRTU09ycm5WYVMuX2BgY2VjcG9uU2JRVzNeY2NkZHBvbVVkTlhZNV9hY2Nwb2xVZE9dXFgzY2Jlb21tUWRRXVxaXTRiYXFubVFlT11cXF5eNmVva2tPZU5dXltdXl80L1ZWV1VYVlV1dHNvVVMuYGJkZmhndHVybFRUWDFhY2VnZ3Nyb29WVVxbMmFjZmZzcG9uVVBcW1k1YWRkcnFvblRSYF9cWTlmZnVybnBUU19gYF5gOGZ0cG9uUlBhYWBeX2I4o6SmqayvrayrqKilly2Hh4eKjY2rqqynp5uALYOGiI2Nqqenp6idgH4tgYOHiamnp6enooGAfTCDiImpqKWmp6ODgX18MYiIqqiop6eliISBgIEwiKilpKOmpIeGgYGDgjFKS0tPTU2ampiVlHciSEdJSUtMcG5taWVHRiRVV1peX25ta2tmSEhTJllYW1xua2lqakdHU1QrWVteamppaWdJRFZVVS1aXGxqa2lmSEhZWFdVLl5sbGhnaEtIWllaWFkuRUpMSkmdnJqYladLU1xcYWNhmZqZmJZ2Tx1ERkJHSGpraWdlQ1hEI1JVV1praWllZ0ZaRFApVllbamloZ2ZIW0JTUipZWmpqamhlRV5HVFVVKlpoaGllZUZdRlVXVVYrRkhGRZybl5WTpkiPUVxdYF+bm5yZmKmGSEtYXF5hmJaXl5h3TkcZQj9EQ2dmZmZlQlhVQCNSU1VmZ2RmY0RZVz5MJlJWZ2ZkZGJEW1tAT1ElV2ZlY2RkRFtaQFNUVChDREKZmZiTj6RKjY9TW15cmZiYlpSqhUeOS1laXpmZl5qXrImFRUZVV1qXlpWUl3dOSEQVPUA+ZWVjYGFCVlRSOyJQVGRkY2FjQFhWVD9MI1NjY2JiYT9XWVU9UFEjPz6WlpSPj6NIjY2SU1palpeWkpGmhUeMjUpXW5eVlZaUq4aCRYpIVFaXlpSVlquIh4BFQlVZlpWUlJZ3TkhCQBA+O2JfYV5fPFZTT1M9HVBhYF9eYTxWV1VUOU0gPpeZlJCPo0uPjpGTVFuZlpaUkaWGR4uNkExcl5WVl5SrhoJGi4xFWJeWlpaXrYqGgUiMRFmWlpOVlbCMiIODRUJYl5SVlJd2UEpDP0AQPmFgX15fOlZWU1VUOh6XmZSSkKNJjpCRlZRTl5eYlZKoh0iKkJCUTpaVlpaSqoeDSIqMj0iVlpWWlq6Ih4NIjI9EmJWWk5Wxi4mDg0iQQ5eZl5WUso6Mh4mIR0KUkpKQlXhOSERBPz8RdnRsZFsfTEtJSEhETmBeWllWSihVV1dbW0pfYF1cWUhPKFVYWllKXl5eX1tFUlEqV1lbSV5dXV9dRFJTUylZW0heXF1cXEZUU1VSKFtIXl1bXVxCUlRUVFYpdWtlXB5LS0hHR0ZoTV5dWldKKFRWWVpbZkxdXFpZRVAnV1lZWWZKXlxcWkdQUClZW1pnSl5bXV1GUlBUKVtcZ0lcWVxcRVRSVVMqXGVIXFldXURUU1RVVilwZl0jTE5MTUxKa2tRXl1aSCtYWVxdXWxoTl5eWkxRLVlaXV5rak5gYF5KVFUtXV1eamlNYV5gSFZWVS1eXmtrSmBfYEhYV1dXLl9paEpeXmBHVlhYWFksZ2AmUU9TUE9Nb29sUl9eTy5aXF9gYmtta1JhXk1VMFxgXWNsbW1RZGJNWFYwYGBhbG1rUGFiTFlWWS9hZGxubU9jYExZWVpbMGNqamdMZGNLWVtbW10wXitTUlBSU1FxcnFsUl9PLl5gZGRkb3JucFJiT1cxXmFhZG9ubWxRYk1ZWTRgZGRxcWxsUWZRXFtaM2RlcG9ra09lUF1dW141ZnFxbWtOZU5dXl5fXzYuUVNUUldUdHRybmxRTy1dYGJoZnN1cXFtUU9aMmFjZmVzcnFwb1JRWlo0YWNncnNwcG1UT1tdWjViZ3JzcHBuU1NgXl5dOGZzc3FvblJRYV9gYWE5o6WorK+uq6usqKmnmCyHiYiMkKuqqKinqZ2BLYeGh4ypqaqoqaiegH4wh4aKqaqnp6moooOAfy6Giaiqp6imqaSFgYJ/MIqlqKWlqKejiIGFg4MyR0lKTU2fn6Odnp52IUZIR0ZKbmxsbWpkRUEjVldYXWxtbGtpZkVDUiZaW19sbGxqaGdHRVRUK1hca2traWhkSUNXVlUtWmtramlpaEhGWVlYVy5GSElInp6cm5eWqEpMW15fYZ+gnp+en3dIHURFQkhoaWpnaWRCV0IiU1VZaWlnaWZmRFlDTyZXWWppZ2pnZUdcQVJRKlpnaWhoaWVGX0NUVFgqRUZGnJycmJaTqEmQTVxcYJubmZqXlqyISEZWW1ygoJ+enZ53SUMXQEFEaGZmZWZkQFZUPyFTVWZmZmVkY0JXVz5QJldjZ2RkZ2NCW1k/UVInQkKYmpeVk5OmSI+PTFtcmZqXmJSUqIZHi0hYWpmYlZealqyJhkVEV1ufoJ6enp53RkRCEzs/YmNjYl9gQFVTUTkiUmNjYmBhYT5ZVlY9TyI9l5WVko+PpUaMj5FLWZaVlJWSkaWDRYmPRViUlZaUl5Sqh4JFjUNal5aVlJaXrYqFg0dAWJ6cm5ycnXdHREE+EDxgYWFeXVw5VlNUVDodmZeXlZKQpEmNkJSTTZiXlpeVkqeFRYqLkUeZlZaWlJSrh4RHjY9Fl5aWlZaXroiEhkaQQpaWlZWWl7OMhoiGSEGbm5qanZ12SkNDPz4QdnRuZltXHUlJR0dGS11dXlxYVUcoVVdYWEpeXVtdXFhFTihXWVpHXmBdXVxaRVJSKVlcRl5eXVxdXUVTVVEpW0daXFpeXVlCVFNVVCh2bmddViBKSUdJRmVLXF1ZWVdHKVJWWFpmSV1dX1taRlApVVtaaElgXl5dWUZSUSlbWmhIX15dX1xFVFNUKlxkR1tbYF5cRFRUVVUqbmVeVh9JS0pJR2dnSl5bWFdHKVVYWltoZ0lcXlxZRk8pWFpaZ2dJXVxfXEdRUSpaW2hnSFtfXV5FVFJUKltiZEhbXl1cQ1JTVFYpaF9XJEtNTEtJamlqT15cWkgrWFpfXmxqak1hXlxKVCxcXF5qamlLX2NgSVVTLl5fa2lqS2BgYklXV1ctXmhnZ0lfXl9HV1lYWC1fWCVNT05QTW5sbWtOYF1NLlpdX2JtbWtsUGBfSlMxXV5jbW1uaE9lYEtWVzJgYW1tbWtOY2NMWVhbMGFubWxsTWFjS1tbXVwxWShPUVFTUnBwb3BsT15NL11fY2Ryb3BtbFBfTVYxXmFicXBxbmxSZExXWTRiYnFwcW5sUGVQWlxbNWNtb29sbU5nT1xbXV40LVBRU1JVdHR0c25rTkwuXWBjZnJzdHJxbU9PWDBhZWdyc3JxcW1RT1tdNWNnc3Rybm5tU01eX103ZXBycW9xblNQX2BfXDagpamtr62rq6qop6eZLYSKiYupq62qqKqnnoMuiYuJq6urqqmpqZ+Cgy6Jiqyqqqmpq6ukg4OFMImmp6alqKiopISEg4QvRElKTaampaanpaZ2IENFRkVsbWxtbGdlQUAjVVlbbWpsbGlqakRCUShZXG5sbG5qaGlHRlVVK1tramtraWhnSUJYWFctQ0ZInp2cnZuYl6xGRltcX6impaWlpaZ3RR1CQ0JqamhnamdkQVdBI1ZZampqZ2dnZ0RYQlMmWGhnZ2dpZWRGWj9SVSpDRJybmpmWl5KoR5JHWFycm5uZm5mXrIdHRVpepqWko6WlpnZCQhdAP2ZkZ2VkY2M/VVQ+IlZlZWRkZGNjQllZPlEmQZqWl5aVkpKnRY+SRFiZl5iXmJaWq4RFj0NamZiWlpiXla6Hh0ZDWqWkpqSkpKV3QkBBFDxiXmJjYmBhPVRWVTgil5WXlJOQjqNGjo+SRpeWl5SUlZOohUaOkEOYlpaUk5eUq4aGRpJBmJeUlZSVmK6LiYdGQaChoJ6io6N3QkI+PBB3dXFnXVZQHkZFRERJXlxbXFtYVUUnVVdZSF5fXVteW1lETyhWV0deXVxdXFxaQ1BSJ1tFXFxcXF1cXUJSUlMod3BnXldQH0hGRkVmR15dX1xZWEYmVVhaZ0deXl5eWlhGUCpXWWhIXl9fXF1aRFNTKFlkRVxdXl5cXUJSVVQqcGZfV1EgSkhIRWdqS11dW1pXRypUV1xoZkdeXl9dWkVRKllZamdJXl1eYFxFUlUrWmVjSF1dXl9fRFRUVSpoX1ZRH0pIR0dnZWZKXltcWEcqV1haa2dmSVxdXltFUCpaWmdnZkZbXl9cR1JUK11mZWRIXl5eXkVUVFUsYFhRIkhJS0xqa2hoTV1bWkYsWFpda2tpa0xhXVxJUSxdX2pqZ2tLYWFdSVZVLV5samtpSmBhYElXWFcvV1ImTUtPT29tbWtqTF1dSixaXWBrbWxsak1fX0pTMF1ibG1qbGxNZGFKV1gxYW9sa2ttTmNjS1pbWzNRKU5NTFFwcnBwbmxLXUsuWmBib3Bwbm1tT19MVTFgYnBvb3BubFFjTFpZNGRvcW9ubGxQZE5dXVs1LE5RUlF0cnFzcW5qTEsuXmNjdHFzc3JybU5NWDFjZnJ0cnNwcG5QTVpcNGVycXJycm5tU0xdXF84o6eqrK6uqqytrKqnmC2KjY+trqusrqyrqp6ELo6PrayrqqqsrKyghoQwjamoqKepqausoYiGiDBCRkitqqmqq6qrqnchQ0NIbWxta2xraGVCQCNaXG1tbG1tbGxnRUNVKVxsbWxrbWpnakZEWFkrQkWgnZ+dnpualq1IRF5eraqpqquqqqp3Qh1BRGtpamppaWhlQVlAIlhoaWZoaWpoZUJaQVQmP5ybnJuYl5eVrEiVRl2cnZybm5yZl66NSEFeraqqqqmpq6p3QT8YQmZlZGZlZWVjPllYPSKanJmZl5WVlKlHkpVEmZqYmpiZl5WrjEeUQpuamZuZmJmZr42NSEGnpqakp6qpqndCPz4TdnRvaF1WUUscRkRCR15eXl1eW1dWRChXWUdeW1xdXF5bV0JRKFlEW1pcXl1dXFhCUlModnFpX1dSTB1HR0VoSF1eXl1bWVZEKFhaZ0dcXV9eXFxXRFAqWWRFW1xeXlxeWUJTUyhvaWBXUkweSElGaGZHXF9fXVlWRilYXGhmSF5dX19aWUZRKVxmZkZcX11gXltDVFUpaWBYUk0gSEpHZ2ZmR19gXVlXRypYXGhnZklfX19bWEVSKltkZGRFXl5gYFpGVVUrYFhTTB5ISEdoZmZlSlxaWFhFKFpcaGdnZkdcXFxZRVIqWmlmZ2ZGX1xdW0RVVStYUksiSEpMbGtqaWhKXVtXRStbXWxqaGpoSmBeXElWLV1qamhnaUlgYF1HWVkuUk0kTEtNbW5tam1pS19aSi1dYG1ubW1saU5gX0dXLl9vb21qa2pMYl5MWloxTShLTk5ycHBwb29rSVtKLF9ibnBvbnBtbUxgSlkxY3BvcGxubG1OYEpbWzMsTFBRdnNzcnRycGxLSi5hZHNyc3Nwc3FuTExdM2VxcnNzdXJycFBOX180qKuura6sqqusraqnnC2Nj66rrKurq6qrp6GILY2qqKilrK2rramjiYgwQUOvra2tra2rq6x3G0JEaWppZ2hoZ2VfQT8iWmdnZ2doaWdlY0JCVCVBnpqamZmal5eTr0lBXa+uq6usrKyrrHdAFz9lZmRkZ2ZkY2A+Vz4gmpmZmJiZlpSQrUeWQZuamZiYmJeWk6+MR0Crqqmmq6msrKx3PkETdnZvZ19XUktJHEVDRlpcXFxcXVtWV0MnVkRbWVpbXl1dWFpBUSd2cGhhV1BMSB1FRGZFXlxeXV9cV1pDKFhiR1lZXV9eXlpaQ1MncGdgV1FMTB5HRWdlRVteXF9aWFtEKFpkZEdbXV5dXVtcRFYoaGFZU05MH0lHZmZnR1xeXl1aWkQpW2RlYUVeXl9fW1tFUyhhV1RPSh5LSGhmaGhGXV5cWVpIKltoZ2ZlRl1fX1xdR1YpVlFMSR5KSGlmaGRnR15bVllFKFpnZ2VlZkhdXVlbRVUoUk1KIEdKamtoaGhoSmBaWkUrXWtrZmdqaUlgXF5HVy1MSiRJSW5sbG5sa2pJXF5ILV5rbGppamppS15fRlcuTChLT3FxbnBwb25tSWFJLGNvb29wb29sb0tjTFsyKElPcHBwbnBwbmpoSEgsYW5ubm5tcG1taEpKWy+rr66tq6urrKyrqamkLI6rqammq6mqqaiqpIguQbCwr6+ur7Cvra52Fj9iY2NjY2VlYl9ePTwgm5qXmJaXlpiUlrBHQaysqqqvrq2ura53PRF2dnBoYFdQS0lFG0JDWlpZXVxdW1hZWkAmd3BoYVlSS0hIHERkRFtaXl5cXFpbWkImcGheWFJOS0gcRWRjRVpeXV1dWVpbQidnYFlVTUxKH0VlZGRFXl5eXlteW0QpX1pTTkpKHUhoZmVlRV1gXlxbXUQoWFJNTEkeR2hoZWVlRl1fW1xcRitSTElJHUdpaGZkZmVGXVtaXEcnTExJH0hqaWloaGdoSFxbXUIrTEklTG1ra29sbWtsSGBgSC1IJUtta2ttbmpta2dIX0krI0pramlqamxsbGdkRkgsrqqpp6epqKipqamqpS2vrq2qrq6usK6ur3cRd3ZwamJbVk9MSUkfdm9sZFxWT01LSiFva2NbV1FOS0ofbGNeV1JPTE0iYFhUT0xKSB1ZVE5NSkofU01MSUoeTktJSBxLTEofSUkhSB8f'),m=new Float32Array(169*169).fill(.5);let k=0;for(let i=0;i<169;i++)for(let j=i+1;j<169;j++){const x=s.charCodeAt(k++)/250;m[i*169+j]=x;m[j*169+i]=1-x}return m})();
  const combos13=c=>c%14===0?6:((c/13)|0)>c%13?4:12;
  // Un seul adversaire engagé : on compare se coucher, payer et faire tapis avec les tables, sans tirage au sort.
  function exact13(d,cs,eff,cap){
    if(!d.toCall||eff>25.5)return null;
    const act=d.opps.filter(o=>o.pre==='opener'||o.pre==='aggr'),late=d.opps.filter(o=>!act.includes(o)&&!(o.line||[]).length&&!o.s);
    if(act.length!==1||act.length+late.length!==d.opps.length)return null;
    const o=act[0],c=CLASS13[Math.min(...d.hole)*52+Math.max(...d.hole)],hi=Math.max(...d.hole)>>2,lo=Math.min(...d.hole)>>2;
    const toCall=Math.min(d.toCall,d.stack),P=d.pot,allin=o.stack<=1e-9||toCall>=d.stack-1e-9||!d.canRaise,ip=postflopRank(d.posIdx,d.n)>postflopRank(o.posIdx,d.n);
    const sleep=late.length?Math.pow(.94,late.length):1; // personne ne se réveille derrière
    const one=model=>{
      const r=range13(o,d,model),w=new Float64Array(169);r.hands.forEach((q,i)=>{w[CLASS13[q]]+=(r.cdf[i]-(i?r.cdf[i-1]:0))/r.sum});
      let e=0;for(let k=0;k<169;k++)e+=w[k]*EQM13[c*169+k];
      const total=P+toCall;let call;
      if(allin)call=sleep*(e*total-toCall)+(1-sleep)*(e*.62*(total+toCall)-toCall);
      else{
        // Avant la fin du coup, une main ne touche qu'une partie de ses chances : moins hors de position, moins si elle se combine mal.
        const suited=((c/13)|0)>c%13,pair=hi===lo,gap=hi-lo;
        const real=(ip?.88:.68)+(suited?.11:0)+(pair?.04:gap<=1?.05:gap===2?.025:gap>=6?-.03:0)+(hi>=8&&lo>=8?.04:0);
        call=sleep*(e*real*total-toCall)+(1-sleep)*(-toCall*.8);
      }
      let jam;
      if(cs.some(x=>x.id==='raise')){
        // Part de sa range qui suit le tapis, mesurée selon la largeur de son ouverture et la taille des tapis.
        const open=chartOpen(o.pos,d.n),wide=open?shareOf(open.r):.3,risk=Math.min(cap,o.stack+o.bet)-d.bet,more=Math.min(cap-d.currentBet,o.stack);
        const f=o.pre==='aggr'?Math.min(1,Math.max(.6,1.05-.8*more/(P+risk+more))):Math.min(1,Math.max(.42,.88-.95*wide)*(1+.055*(20-eff)));
        const ks=Array.from({length:169},(_,k)=>k).filter(k=>w[k]>0).sort((x,y)=>SHORT.rk[x]-SHORT.rk[y]||x-y);
        let left=f,win=0;for(const k of ks){const z=Math.min(left,w[k]);win+=z*EQM13[c*169+k];left-=z;if(left<=1e-9)break}
        const e2=win/f,pot2=P+risk+more,v=(1-f)*P+f*(e2*pot2-risk);
        jam={ev:sleep*v+(1-sleep)*(.33*pot2-risk),fold:sleep*(1-f),eqC:e2};
      }
      return{e,call,jam};
    };
    const a=one(),b=one(d.n===2?'m2':'m'),mid=(x,y)=>(x+y)/2;
    const opts=cs.map(x=>{const v=t=>x.id==='fold'?0:x.id==='call'?t.call:t.jam.ev,evs=[v(a),v(b)],ev=mid(...evs);
      return{...x,ev,evs,safe:ev,risk:0,fold:x.id==='raise'?mid(a.jam.fold,b.jam.fold):undefined,eqC:x.id==='raise'?mid(a.jam.eqC,b.jam.eqC):undefined}});
    return{opts,eq:mid(a.e,b.e),noise:()=>0,exact:true};
  }
  // Tapis courts et enchères inhabituelles avant le flop.
  function short13(d){
    const eff=Math.min(d.stack+d.bet,Math.max(...d.opps.map(o=>o.stack+o.bet))),c=CLASS13[Math.min(...d.hole)*52+Math.max(...d.hole)];
    const a=d.action,kb=behind13(d.posIdx,d.n),all=a.type==='raise'&&a.to>=Math.min(d.maxTo,eff)-1e-9;
    const base={street:0,cost:0,tier:'',situation:situationText(d),did:didText(d),tags:[],metrics:[],s13:true,eff13:eff};
    const cap=roundHalf(Math.min(d.maxTo,Math.max(d.minTo,eff)));
    const tapis='Faire tapis à '+fmt(cap)+' bb';
    if(!d.raiseCount&&!d.limpers&&d.pos!=='BB'){
      const m=pushMax13(kb,c),hu=d.n===2,big=m>=eff,edge=m>=eff*.8&&m<=eff*1.22&&m<30;
      const solid=chartOpen(d.pos,d.n)?.r.has(handClassName(d.hole))||m>=eff*1.6;
      let label,best=big?'raise':'fold';
      if(a.type==='raise'&&all)label=edge?'mixte':big?'bon':m>=eff*.6||solid&&eff<=14?'acceptable':'erreur';
      else if(a.type==='raise')label=edge?'mixte':big?(eff>=8&&a.to<=3?'mixte':'acceptable'):solid&&eff>=14?'mixte':solid||m>=eff*.6?'acceptable':'erreur';
      else if(a.type==='call')label=hu&&eff>=7?(m>=eff*1.6?'acceptable':'mixte'):big||edge?'acceptable':'erreur';
      else label=edge?'mixte':!big?'bon':m>=Math.min(30,eff*1.7)?'erreur':'acceptable';
      if(label==='acceptable'&&a.type==='raise'&&big)base.tags.push('taille');
      else base.tags.push(label==='bon'?'pre-ok':a.type==='fold'?'pre-serre':a.type==='call'?'pre-passif':'pre-large');
      if(label==='bon'&&(m<eff*.5||m>=eff*2))base.tags.push('facile');
      return{...base,label,kind13:'open',push13:m,plan95:best,amount95:best==='raise'?cap:undefined,better:best==='raise'?tapis:'Se coucher',
        alt95:edge||label==='mixte'?(a.type==='fold'?tapis:a.type==='raise'&&all?'Se coucher':big?tapis:'Se coucher'):'',
        why:'',metrics:['Tableau tapis court · '+fmt(eff)+' bb · '+kb+(kb>1?' joueurs':' joueur')+' à passer',
          m>=eff?'Tapis rentable jusqu’à '+(m>=30?'30 bb ou plus':fmt(m)+' bb')+' avec cette main':m?'Tapis rentable seulement sous '+fmt(m+.5)+' bb avec cette main':'Cette main ne fait pas tapis en ouverture']};
    }
    const P=d.pot,cs=d.toCall?[{id:'fold',name:'Se coucher'},{id:'call',name:'Payer'}]:[{id:'check',name:'Checker'}];
    if(d.canRaise)cs.push({id:'raise',amt:cap,name:tapis});
    // Part des mains qui suivent un tapis : elle dépend de la place du relanceur et de la taille des tapis.
    const op=d.opps.find(o=>o.pre==='opener')||d.opps[0],wide=op&&chartOpen(op.pos,d.n)?shareOf(chartOpen(op.pos,d.n).r):.3;
    const share=d.raiseCount>=2?(eff>30?.05:.1):eff>45?.05:eff>25?.09:Math.min(.55,wide*Math.max(.42,.88-.95*wide)*(1+.055*(20-eff)));
    const r=exact13(d,cs,eff,cap)||deep13(d,cs,{share,samples:3200,flops:200}),o=r.opts;
    // Mettre tout son tapis demande une vraie marge, pas un avantage de quelques centièmes.
    if(d.toCall)o.forEach(x=>{if(x.id==='raise'){x.ev-=.45;x.evs=x.evs.map(e=>e-.45);x.safe=x.ev}});
    const deep139=eff>45&&d.raiseCount>=3&&d.toCall>0,hi9=Math.max(...d.hole)>>2,lo9=Math.min(...d.hole)>>2;
    if(deep139)o.forEach(x=>{if(x.id==='call'&&x.ev<0){x.ev*=.6;x.evs=x.evs.map(e=>e<0?e*.6:e);x.safe=x.ev}});
    // Quand payer termine tes choix, la part affichée est exactement celle du calcul.
    const pay=o.find(x=>x.id==='call');
    if(pay&&!r.exact&&(d.toCall>=d.stack-1e-9||!d.canRaise&&d.opps.every(x=>x.stack<=1e-9||x.s!=='raise')))r.eq=Math.max(0,Math.min(1,(pay.ev+d.toCall)/(P+d.toCall)));
    const best=o.reduce((x,y)=>y.safe>x.safe?y:x),bi=o.indexOf(best);
    const id=a.type==='raise'?'raise':a.type,mi=o.findIndex(x=>x.id===id),mine=o[mi],small=a.type==='raise'&&!all;
    const gap=Math.max(0,best.ev-mine.ev),near=r.exact?Math.max(.2,.035*P):Math.max(.3,.07*P,1.6*r.noise(bi,mi)),alt=o.filter(x=>x.id!==id).sort((x,y)=>y.ev-x.ev)[0];
    const both=[0,1].every(k=>Math.max(...o.map(x=>x.evs[k]))-mine.evs[k]>near*.6);
    let label=gap<=near?(alt&&mine.ev-alt.ev<=near?'mixte':'bon'):gap<=near*2.4||!both||gap<1?'acceptable':'erreur';
    if(label==='erreur'&&a.type==='fold'&&r.eq<d.toCall/(P+d.toCall))label='acceptable';
    // Ces mains continuent souvent contre de bons joueurs : ici elles perdent, mais ce n'est jamais une faute.
    const top139=hi9===12&&lo9===11||hi9===lo9&&hi9>=10,near139=hi9===lo9&&hi9>=8||hi9===12&&lo9===10&&(d.hole[0]&3)===(d.hole[1]&3);
    const kind139=deep139&&label==='erreur'&&a.type!=='fold'&&(top139||near139&&a.type==='call'&&d.toCall<=.16*eff);
    if(kind139)label='acceptable';
    if(deep139&&a.type==='call'&&hi9===lo9&&hi9>=11&&mine.ev>0)label='mixte';
    if(small)label=best.id==='raise'?'mixte':gap<=near*2?'mixte':SHORT.rk[c]>.55?'erreur':'acceptable';
    const req=d.toCall/(P+d.toCall);
    if(label!=='mixte')base.tags.push(label==='bon'?(a.type==='call'?'pot-odds':'pre-ok'):a.type==='fold'?'pre-serre':'cotes');
    return{...base,label,deep139:kind139,kind13:best.id==='raise'?'jam':'price',plan95:best.id,amount95:best.amt,better:best.name,alt95:alt?.name,eq:r.eq,req:d.toCall?req:undefined,cost:gap,
      opts13:o.map(x=>({id:x.id,amt:x.amt,name:x.name,ev:x.ev})),low13:d.opps.length>1||eff>25||gap<near*2,tier:label==='erreur'&&gap>=Math.max(4,P*.6)?'gaffe':'',fold13:best.fold,
      why:'',metrics:['Équité '+pct(r.eq)+(d.opps.length>1?' contre les mains possibles des '+d.opps.length+' joueurs encore en jeu':' contre ses mains possibles'),
        'Modèle simplifié, estimation en bb · '+o.map(x=>x.name.toLowerCase()+' '+fmt(x.ev)).join(' · ')]};
  }
  function shortWords13(d,x){
    if(x.label==='mixte'&&x.soft13==='fort'){
      const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,many=d.opps.length>1,last=d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n));
      x.simple=T('Ta main est souvent la meilleure : ','Your hand is often best: ')+(d.toCall?T('relancer est bon aussi. Payer garde ses bluffs dans le coup.','raising is good too. Calling keeps their bluffs in.'):
        last?T('miser est bon aussi. Checker cache ta force.','betting is good too. Checking hides your strength.'):
        many?T('miser est bon aussi. Checker laisse les autres miser, puis tu peux relancer.','betting is good too. Checking lets the others bet, then you can raise.'):
        T('miser est bon aussi. Checker laisse ton adversaire miser, puis tu peux relancer.','betting is good too. Checking lets your opponent bet, then you can raise.'));
      x.lesson=T('Avec une très bonne main, cherche à faire grossir le pot.','With a very good hand, look to grow the pot.');
      return;
    }
    if(x.label==='mixte'&&(x.soft13==='lead'||x.soft13==='show')){
      const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,lead=x.soft13==='lead';
      x.simple=lead?T('Checker est normal ici : le joueur qui a relancé avant le flop parle après toi.','Checking is normal here: the player who raised before the flop acts after you.'):T('Ta main peut gagner sans miser. Checker est validé.','Your hand can win without a bet. Checking counts as correct.');
      x.lesson=lead?T('Laisse-le parler, puis réponds à sa mise.','Let them act, then respond to their bet.'):T('Avec une main moyenne, montrer les cartes gratuitement est souvent bien.','With a medium hand, a free showdown is often good.');
      return;
    }
    if(x.huge13&&(x.label==='erreur'||x.label==='acceptable')){
      const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,r=fmt(d.action.to-d.bet),p=fmt(d.pot);
      x.simple=T('Tu risques '+r+' bb pour gagner un pot de '+p+' bb. Seules les très bonnes mains vont te payer.','You risk '+r+' bb to win a '+p+' bb pot. Only very strong hands will call.');
      x.lesson=T('Une mise trop grosse fait fuir les mains que tu bats.','An oversized bet scares away the hands you beat.');
      return;
    }
    if(x.deep139&&x.plan95==='fold'&&x.label==='acceptable'){
      const en=window.PKi18n?.lang?.()==='en';
      x.simple=en?'Often a fine play, but not here. After this many raises, these players almost always have a very good pair or Ace-King.':'Souvent un bon choix, mais pas ici. Après autant de relances, ces joueurs ont presque toujours une très bonne paire ou As-Roi.';
      x.lesson=en?'Against someone who re-raises a lot, you could continue.':'Contre quelqu’un qui surrelance beaucoup, tu pourrais continuer.';return;
    }
    if(d.action.type==='raise'&&d.toCall&&(x.label==='erreur'||x.label==='acceptable')&&(x.plan95==='call'||x.plan95==='fold')){
      const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,p=fmt(d.toCall),post=d.board.length>0;
      if(x.plan95==='fold'){
        x.simple=post?T('Ta main est trop faible pour faire grossir le pot. Mieux vaut la coucher ici.','Your hand is too weak to grow the pot. Folding is better here.'):T('Cette main est trop faible pour relancer. Mieux vaut la coucher ici.','This hand is too weak to raise. Folding is better here.');
        x.lesson=T('Si tu es payé, tu seras souvent derrière.','If you get called, you will often be behind.');return;
      }
      if(post&&d.street<3&&fastDraw(d.hole,d.board)&&catOf(evaluate(d.hole.concat(d.board)))<2){
        x.simple=(x.eq||0)>=(x.req||0)?T('Payer '+p+' bb garde ton tirage à bon prix. Relancer t’expose à une grosse relance.','Calling '+p+' bb keeps your draw at a good price. Raising exposes you to a big re-raise.'):T('Payer '+p+' bb te laisse compléter ton tirage. Relancer risque trop de jetons.','Calling '+p+' bb gives your draw a chance. Raising risks too many chips.');
        x.lesson=T('Un tirage aime voir la prochaine carte sans payer trop cher.','With a draw, see the next card without paying too much.');return;
      }
    }
    if(!x.s13)return;
    const en=window.PKi18n?.lang?.()==='en',e=fmt(x.eff13),bad=x.label==='erreur'||x.label==='acceptable',kb=behind13(d.posIdx,d.n);
    const best=bad?x.plan95:d.action.type;
    if(x.kind13==='open'){
      if(x.label==='mixte'&&x.push13>=x.eff13*1.3)x.simple=d.action.type==='raise'?(en?'A small raise is fine with this strong hand. Going all-in is simpler.':'Une petite relance se défend avec cette bonne main. Le tapis reste plus simple.'):(en?'This hand can also go all-in. Your choice counts as correct.':'Cette main peut aussi faire tapis. Ton choix est validé.');
      else if(x.label==='mixte')x.simple=en?'With '+e+' bb, this hand sits right on the line. Your choice counts as correct.':'Avec '+e+' bb, cette main est à la limite. Ton choix est validé.';
      else if(best==='raise')x.simple=en?'With '+e+' bb, going all-in puts maximum pressure on '+(kb>1?'the '+kb+' players':'the only player')+' left.':'Avec '+e+' bb, faire tapis met un maximum de pression sur '+(kb>1?'les '+kb+' joueurs restants':'le seul joueur restant')+'.';
      else x.simple=en?'With '+e+' bb, this hand is too weak to risk your stack here.':'Avec '+e+' bb, cette main est trop faible pour risquer ton tapis ici.';
      x.lesson=en?'With a short stack, keep it simple. Go all-in or fold.':'Avec un tapis court, reste simple. Fais tapis ou couche-toi.';
      x.basis95=en?'I compare your hand to short-stack tables, by stack size and players left.':'Je compare ta main aux tableaux de tapis court, selon tes jetons et le nombre de joueurs restants.';
      x.trust=x.label==='mixte'?(en?'Close call':'Choix proches'):en?'High confidence':'Confiance élevée';x.cert95=x.label==='mixte'?0:2;
    }else if(x.label!=='mixte'&&best==='raise'){
      x.simple=x.eff13>30?(en?'Your hand beats almost everything they can have. Put the chips in.':'Ta main bat presque tout ce que l’autre peut avoir. Mets tes jetons au milieu.'):en?'All-in, you can win the pot right away. If called, your hand still has real chances.':'À tapis, tu peux gagner le pot tout de suite. Si tu es payé, ta main garde de vraies chances.';
      x.lesson=x.eff13>30?(en?'After this many raises, only the very best hands should put everything in.':'Après autant de relances, seules les toutes meilleures mains peuvent tout engager.'):en?'With few chips left, an all-in is often better than a small raise.':'Avec peu de jetons, un tapis vaut souvent mieux qu’une petite relance.';
    }else if(x.label!=='mixte'&&best==='fold'&&x.math10&&x.math10.part>=x.math10.need){
      x.simple=en?'The price looks fair, but you would still have to survive the next bets.':'Le prix paraît correct, mais il te resterait des mises à payer ensuite.';
    }
  }
  function advise(raw){
    const d={...raw,pot:raw.eligiblePot??raw.pot,toCall:Math.min(raw.toCall,raw.stack)};
    if(!d.street){
      d.action=raw.action=d.toCall?{type:'fold',to:d.bet,delta:0}:{type:'check',to:d.bet,delta:0};
      const x=judge(raw);let b=x.plan95;
      if(!b||x.label==='neutre'){if(x.eq!=null)return{type:x.eq>=x.req?'call':'fold'};return null}
      if(b==='raise'){let t=x.amount95;if(!t){const m=/([\d,]+) bb/.exec(x.better||'');if(m)t=+m[1].replace(',','.')}return{type:'raise',amount:t||(d.raiseCount?d.currentBet*3:2.5+d.limpers)}}
      return{type:b};
    }
    const b=pick139(d,deep13(d,cands13(d)).opts);
    return b.id==='bet'||b.id==='raise'?{type:'raise',amount:Math.min(d.maxTo,Math.max(d.minTo,b.amt))}:{type:b.id};
  }
  // V13.3 · L'Expert utilise une version allégée du même calcul, avec une part de variation.
  const DUTY138=.2,RIV139=.6;
  function expertPost13(g,p){
    const d=view138(g,p);d.soft138=1;
    const T=.045,cs=cands13(d);
    if(cs.length===1)return{type:'check'};
    const r=mindEval(d,cs,{samples:700,turns:24,rivers:30,smart:0,rng:g.rng,model:d.n===2?'m2':'m',heroKey:d.n===2?'h2':'h'});
    // Il défend toujours assez, même face à quelqu'un qui mise à chaque fois. Chaque personnalité garde ensuite un léger penchant.
    const per=p.profile.key,push={passif:-.05,agressif:.05,gros:.04,serre:-.02}[per]||0,take=TAKE138[per]||0;
    const opp=d.opps.find(o=>o.bet>=d.currentBet-1e-9),duty=d.toCall?duty138(d,opp)+.35*take:0;
    r.opts.forEach(o=>{
      if(o.id==='call'){const x=clamp138(duty,-.2,.3);if(x>0)o.ev=Math.max(o.ev,0)+(d.street===3&&d.bet>0?RIV139:DUTY138)*x*(d.pot+d.toCall);o.ev+=.25*take*d.pot}
      else if(o.amt!=null)o.ev+=push*d.pot;
    });
    const top=Math.max(...r.opts.map(o=>o.ev)),t=T*Math.max(2,d.pot);
    let sum=0;const w=r.opts.map(o=>{const v=Math.exp((o.ev-top)/t);sum+=v;return v});
    let u=g.rng()*sum,i=0;while(i<w.length-1&&(u-=w[i])>0)i++;
    const b=r.opts[i];
    return sane138(g,p,d,b.amt!=null?raiseAct(g,p,b.amt):{type:b.id},r.eq,opp&&opp.st);
  }
  // Tapis courts : l'Expert suit les mêmes tableaux d'équilibre, avec une petite marge variable.
  function expertShort13(g,p){
    const d=snapshot(g,p.seat),eff=Math.min(d.stack+d.bet,Math.max(...d.opps.map(o=>o.stack+o.bet)));
    if(eff>25)return null;
    const c=CLASS13[Math.min(...d.hole)*52+Math.max(...d.hole)],pass={type:d.toCall?'fold':'check'};
    if(!d.raiseCount&&!d.limpers){
      if(d.pos==='BB'||eff>13||!d.canRaise)return null;
      return pushMax13(behind13(d.posIdx,d.n),c)>=eff*(.92+.2*g.rng())?raiseAct(g,p,eff):pass;
    }
    if(!d.raiseCount)return null;
    d.pot=d.eligiblePot;d.toCall=Math.min(d.toCall,d.stack);
    const cs=[{id:'fold'},{id:'call'}];if(d.canRaise)cs.push({id:'raise',amt:Math.min(d.maxTo,Math.max(d.minTo,eff))});
    const o=mindEval(d,cs,{samples:260,flops:20,rng:g.rng,model:d.n===2?'m2':'m',heroKey:d.n===2?'h2':'h',share:d.raiseCount>1?.1:eff<=8?.35:eff<=13?.25:eff<=18?.18:.13}).opts;
    const b=o.reduce((x,y)=>y.ev+(g.rng()-.5)*.3>x.ev?y:x);
    return b.id==='raise'?raiseAct(g,p,b.amt):{type:b.id};
  }
  // River en duel : petit calcul d'équilibre (CFR+). Les deux ranges publiques s'affrontent jusqu'à ce que
  // plus aucune des deux ne gagne à changer de plan. Donne la valeur théorique de chaque choix.
  function river13(d,cs,iters=200){
    if(d.street!==3||d.opps.length!==1||d.bet>0||!d.line)return null;
    const o=d.opps[0],key=d.n===2?'m2':'m',facing=d.toCall>0,oline=(o.line||[]);
    if(facing&&oline.at(-1)?.[1]!=='bet')return null;
    const P0=d.pot-o.bet,S=Math.min(d.stack,o.stack+o.bet);
    if(P0<=0||S<=0)return null;
    const ro=range13({...o,line:facing?oline.slice(0,-1):oline.filter(a=>a[0]<3)},d,key);
    const rh=range13({profile:'regulier',pre:d.role,line:d.line.filter(a=>a[0]<3),pos:d.pos,posIdx:d.posIdx,stack:d.stack,bet:0,total:d.total},{...d,hole:[]},key);
    const force=q=>evaluate([(q/52)|0,q%52].concat(d.board)),me=evaluate(d.hole.concat(d.board));
    // Regroupe les mains de force voisine ; la main du joueur garde sa propre case.
    const W=new Map(),add=(r,k)=>r.hands.forEach((q,i)=>{const w=(r.cdf[i]-(i?r.cdf[i-1]:0))/r.sum;if(w<1e-7)return;const v=force(q);let x=W.get(v);if(!x)W.set(v,x=[0,0]);x[k]+=w});
    add(rh,0);add(ro,1);if(!W.has(me))W.set(me,[0,0]);
    const vs=[...W.keys()].sort((a,b)=>a-b),b0=[],b1=[];let hb=-1,acc=0;
    vs.forEach((v,i)=>{const w=W.get(v),z=w[0]+w[1];
      if(!i||v===me||hb===b0.length-1&&hb>=0||acc+z>1/36){b0.push(0);b1.push(0);acc=0}
      b0[b0.length-1]+=w[0];b1[b1.length-1]+=w[1];acc+=z;if(v===me)hb=b0.length-1});
    const B=b0.length;b0[hb]+=1e-6;
    const hs=Float64Array.from(b0),os=Float64Array.from(b1);
    // Joueur 0 = décideur, 1 = adversaire.
    const ip=postflopRank(d.posIdx,d.n)>postflopRank(o.posIdx,d.n);
    const sizes=(pot,cap)=>{const z=new Set();for(const f of[.4,.75,1.2]){const b=Math.max(1,roundHalf(pot*f));if(b<cap*.8)z.add(b)}if(cap<=2.2*pot||!z.size)z.add(cap);return[...z]};
    const node=(p,a,b,f,nr,chk,spec)=>{ // a,b : mis par 0 et par 1
      const n={p,k:[],id:[],R:null,A:null},inv=[a,b],pot=P0+a+b,q=1-p;
      const push=(id,x)=>{n.id.push(id);n.k.push(x)};
      const bet=(t,again)=>p?node(q,a,t,true,again,false):node(q,t,b,true,again,false);
      if(!f){
        push('check',chk?{e:1,a,b}:node(q,a,b,false,0,true));
        for(const t of (spec||sizes(pot,S)))push(t,bet(Math.min(S,t),1));
      }else{
        push('fold',{e:2,w:q,a,b});const m=inv[q];push('call',{e:1,a:m,b:m});
        if(spec)for(const t of spec)push(t,bet(Math.min(S,t),nr+1));
        else if(nr<3&&m<S-1e-9){const c=m-inv[p],t=roundHalf(m+(pot+c)*.8);push(1,bet(t>S*.75?S:t,nr+1))}
      }
      n.R=n.k.map(()=>new Float64Array(B));n.A=n.k.map(()=>new Float64Array(B));return n;
    };
    const mine=cs.filter(c=>c.amt!=null).map(c=>c.amt);let at,root;
    if(facing){
      const T=[...new Set(sizes(P0,S).filter(x=>Math.abs(x-o.bet)>.25*o.bet).concat(Math.min(S,o.bet)))];
      root=node(1,0,0,false,0,ip?false:true,T);const i=1+T.indexOf(Math.min(S,o.bet));
      root.k[i]=at=node(0,0,Math.min(S,o.bet),true,1,false,mine);
    }else if(ip){root=node(1,0,0,false,0,false);root.k[0]=at=node(0,0,0,false,0,true,mine)}
    else root=at=node(0,0,0,false,0,false,mine);
    const strat=(n,X)=>{const S=n.k.map(()=>new Float64Array(B));for(let i=0;i<B;i++){let t=0;for(const x of X)t+=x[i];for(let k=0;k<X.length;k++)S[k][i]=t>0?X[k][i]/t:1/X.length}return S};
    const leaf=(n,q,r)=>{const u=new Float64Array(B),mi=q?n.b:n.a,ot=q?n.a:n.b;let t=0;for(let i=0;i<B;i++)t+=r[i];
      if(n.e===2){u.fill(n.w===q?t*(P0+ot):-t*mi);return u}
      let lo=0;for(let i=0;i<B;i++){u[i]=lo*(P0+ot)+r[i]*P0/2-(t-lo-r[i])*mi;lo+=r[i]}return u};
    const walk=(n,q,my,op,it)=>{
      if(n.e)return leaf(n,q,op);
      const S=strat(n,it?n.R:n.A),u=new Float64Array(B);
      if(n.p===q){const us=n.k.map((k,a)=>walk(k,q,it?my.map((x,i)=>x*S[a][i]):my,op,it));
        for(let a=0;a<us.length;a++)for(let i=0;i<B;i++)u[i]+=S[a][i]*us[a][i];
        if(it)for(let a=0;a<us.length;a++)for(let i=0;i<B;i++){n.R[a][i]=Math.max(0,n.R[a][i]+us[a][i]-u[i]);n.A[a][i]+=it*it*my[i]*S[a][i]}
        else if(n===at){let t=0;for(let i=0;i<B;i++)t+=op[i];n.U=us.map(x=>x[hb]/t);n.F=S.map(x=>x[hb]);n.mass=t}
        return u}
      n.k.forEach((k,a)=>{const v=walk(k,q,my,op.map((x,i)=>x*S[a][i]),it);for(let i=0;i<B;i++)u[i]+=v[i]});return u;
    };
    for(let it=1;it<=iters;it++){walk(root,0,hs,os,it);walk(root,1,os,hs,it)}
    walk(root,0,hs,os,0);
    if(!(at.mass>1e-7))return null;
    return cs.map(c=>{const k=at.id.indexOf(c.amt!=null?c.amt:c.id);return k<0?null:{ev:at.U[k],freq:at.F[k]}});
  }

  return {
    GRADES, validGrade, cardQuality, trend, firstOpportunity, createTable, dealNext, settleTable, createMpTable, dealMp, settleMp, seatHuman, unseatHuman, pickBotToReplace, humanCount, readOf, PROFILES, PROFILE_KEYS, BOT_KEYS, OPEN, POS_NAMES, POS_BY_N, openThr, STREET_FR, CAT_NAMES, RANK_CHARS, SUIT_SYMBOLS,
    mulberry32, shuffle, newDeck, parse, parseHand, rankOf, suitOf, cardStr, cardsStr, fmt, pct, roundHalf,
    evaluate, catOf, describe, handScores, handClassName, rangeShare, callShare, callThr,
    simulateEquity, equityVsRandom, computeOuts, quickDraw, makeSampler,
    createHand, legal, sizeTo, act, botDecide, learn138, seedStyle138, leaks138, think138, addStyle138, readStyle138, validStyle138, lens138, potTotal, buildPots, analyzeHand, analyzePre, analyzePost, snapshot, postflopRank,
    parseRange, shareOf, chartOpen, chartVsOpen, chartVs3bet, isEarlyPos, rangeLabel, preSpot, makeSamplerCoach, jamSampler, BOTM, prewarm, hasJudge139, seedJudge139, otherJudge139, cands13, LEAKS13, judge13: judge
  };
})();
if (typeof globalThis !== 'undefined') globalThis.Poker = Poker;

self.onmessage=(e)=>{const {id,d,lang}=e.data||{},v='13.9.5';
  try{L139=lang==='en'?'en':'fr';self.postMessage({id,v,x:Poker.judge13(d)});L139=L139==='en'?'fr':'en';self.postMessage({id,v,o:Poker.judge13(d)})}catch(err){self.postMessage({id,v,bad:1})}};
