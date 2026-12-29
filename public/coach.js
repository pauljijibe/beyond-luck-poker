// Beyond Luck Poker V14.3 · le moteur du coach, exécuté en arrière-plan. Fichier généré depuis index.html.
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
      ...(g.street ? { gone: g.players.filter((q) => q !== p && q.folded && (q.line || []).some((a) => a[0] === g.street && a[1] === 'fold')).map((q) => ({ pre: q.preRole, pos: q.pos, stack: q.stack, bet: q.bet, total: q.total, posIdx: q.posIdx, line: q.line.slice() })), past: g.players.filter((q) => q !== p && q.folded && (q.line || []).some((a) => a[0] === 0 && a[1] !== 'fold' && a[1] !== 'check')).map((q) => ({ pos: q.pos, stack: q.stack, bet: q.bet, total: q.total, posIdx: q.posIdx, line: q.line.filter((a) => a[0] === 0) })) } : {}),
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

  const PF142=(()=>{const m=new Map();for(const l of `2|40|>S 9.22211000026972510000031597341000001258314212211231861084777665798200468899849861006578992997100156368598320126623648620036889456620001586469910000277439880026873576799 0133334788973026378888868402647888898741685787788768138915222334201799531100150138993421007002899843631401679873376351379963110543379998413530089999722560119973126423200 2i1212g112112f112111211b11121112211111112.1122211111121111222222222111122222222211112222222221112222222222112222222222222222222222222222222222222
2|40|Sc>G 7.11111111114272321111111146824221111126669452222224356593422232623554932323371132239433427123245395332812224445924582224435459779212245667898932235667788996357788899999 zzzzzzf zzzzzzf
2|40|ScGr>S 4h007.5g006a6f001.0.40d000c3d113d1d1c0a2c0.1.000a7.0.0c0c9a02000000b90060.0.0d908000.0d0990000c11678 5i012400e00234300c00183895100a01192899611a015622899862212591289997883369136999929999935899999.9997889999999.9939999999999.9199999999999a9999999988321 2j2.2i2a2h2.122g2.1222f2a1222e2a1122211b2b1222222212a112222222221112222222222112222222222222222222222222222222222222
2|40|ScGrSr>G 4l5l8l8l8l9l9l9k19j129112e1135928121111a121891222.0b2585 zzv1d1d15e2b166e11.1278e124.5871111125564.71656567898781.8777999997414 z.1l2l2l2l2l2l2a12g12122f122222d122222222222222222222
2|40|jScGrSrGr>S zzzzzzf zn1l6l9l9d3f9b26g9.139g19249f126989f269999.123135899999 zzo1l1l2l2b2h2a1i212h1122g12222
2|40|Sr>G 9h12819.1d12480.90.00a1237000900a124270000900011323.00009000100100000090000010000000900003000000009000700000000090180002000000949000000000049910000.0178999 0.00c01111701110.001121880211101114289906211112627899.6522236637899.7776788678999.8989988889999.9999688999999.9992999999999.9819997999999.5.99999999995a8999999821b 2j2.2i2.12h21122g2.1122e12a12221c12a11222111112a1122222222211112222222221112222222222112222222222222222222222222222222222222
2|40|SrGr>S 9l9l9l9l8l9l9l9k191.02f159128g11969g01269310e4795 zj0p1f0d0e1d2e7d39.14118c1398.6777c17984.871c239988.3b1239999873.28999999952.4 2l2l2l2l2l2l2d1e22c2e2221112e2222222e2222222d22222222.222222222222
2|40|jSrGrSr>G zzzzzzf 1l8l9l9l9l9l9d1f9b12f19.238f169339f278999e1389999c126999999 m1l1l2l2l2l2l2l2b2g12a1g11222g11222f122222
2|40a|ScGr>S 1h01411g0160.100c01220a1d0131011.0d315d1b2.0101c1.04.00002c4b0.000d8.0010g9004i90700f00990.0.0.0013899 8f0001268110a0001138984110000137899862101114888899731113644899988442588769999899578988799995999999999999919998999999999.9959999999999.9299999999999a99999999861a 2l2i2122h2.2221f211222e12.122221c12a12222121.121.1122222222211222222222222222222222222222222222222222222222222222222222222222
2|40a|Sr>G 7121a0b11727311a01122600810111001140.08001310004200090021010401000911000020000009000003000000190000500000000900080000000009119100001000193900000000026991000000278999 2122211125672725622112566399178522677859991887568895699909977889598999.8899997999999.9999969999998.9999499999999.9991999999999.88.8999989998.6.99999999973a8999999721b 2i12121g1212211e12122211c112112221111112211222211111221112222222222121222222222222222222222221222222222222222222222222222222222222222222222222222
2|40b|ScGr>S 7j7.5i5a1h2b2g2c6f1d4a0b0e7b010f8a0.10.0d9a04h9.17a0f958j79310.0.0001785 2j114i3238g0638870e07278930100a1312899522100191138992661229123899918653812668999.9995268889999.9827889999999.41899999999992.6899999998214 2j1.2i1a2h2.112g2a122j112e2b1222.1b2b122221b2c122222222a11122222222.1.212222222211222222222222222222222222
2|40b|Sr>G 9j8.9g1.7a9f136a09d1137b29d224b0090a1113c109a0011d00900001a000b90017b0000.090190.000.0000959.01313210.2992116110.37999 j001j115.00e02168.000c021487.1100.01412789.1111126114889.3432581237999.7777822489999.9982467899999.98.7888999999.4.89868678997a7883889962b 2j1.2i1a2h1.122g2a122f1a1122e1b1222d2b1222211.12b1122222222b1122222222.11122222222211122222222222222222222222
2|40c|ScGrSr>G 6l6l6h0b8g1c8l8l7k16i113800f11129115a1a1.111918421.12a21189.010c13795 1j2.1i3.31g171231f1601351e15a1461d15b1462c18b12453.1159b1233312489a1233677.6841222767888.81246887997881.99899999862.4 1z1h1b2j122k22e1c1.2d2f2c2e122a22c1.1222122c211222222b22222222222222222222222
2|40c|SrGr>S 8j1.9i1a8h1b6g1c7f1d5e1e8.0b0d1.8.033h911100f09127d2b095910f01792.1e1795 1x151h11683g5.2682f5.156840b017a25681011119b2869117439b27999.8889222789999.8721155979999.4.788899999982.79899999982.4 2l2l2k12j112i1.22e1d12d2c1.22.11.2d22222222b1122222222c2122222222.222222222222222222222222
2|40d|ScGrSr>G 8l9l9l9k19k19k19l9k19b3f129a7f123929d1.123489a12223489995 zzza1l1c1g2c2f14a11c123355.3.111454567651a13222241b4 2l2l2l2l2l2l2l2l2b1g12a2g222.2f122222f222222
2|40d|SrGr>S 5l8l9l9l9l9l9k29c5e179b9e1369.19e1125929d11353369a1.147999995 zzzo1d0e11b1e1463.14d11447406c155454663.1138342d4 m2l2l2l2l2l2l2k12b2f222a2g22212f122222b1.12222222
2|100|>S 3222310122777751622111565777666121566765776566776776747776777767777667676777667773776666776776666795665577774567954577646334798567443232479997824363679999984657779999999 63224543222222423223334342223333234332342234332232232522232222322223323232223322262233332232233332043344222254320454223536652014325567675200.2175636320000.1534222000000. 2i1112h12122f11212221d1121122211111112.1122211111221112222121122111122222222211112222222221122222222222222222222222222222222222222222222222222
2|100|Sc>G 0211101122212252421111210112434212101213363443212213131252543112311332733422341223439334444233543494334444445536923434545555669448354544467895943444668899996456889999999 zzzzzzf zzzzzzf
2|100|ScGr>S .000c000002.000c000020.000a0000000a000.000102002.0000000000002000010000020.3.00200000000.42000.000000.1.70a100000a1390.100.0b130921g12.99a11c77379 9i235911f0479942d0299999510b03829979441a249349979443227944799697727994889995799999888899892999899999998609989999999869.7899999999879.0998899992262. 2k12j122h11222g1.1222f1a1222d11a1222211a12a1122222112211112222222221121222222222222222222222222222222222222222222222222
2|100|ScGrSr>G 2k22j832.1f11a2g2312121h22.11g21a21b1c11a2.11242.1132a26634333.42a1424134637331a5.17656623c78573.3c1.99 7l7k57j447j437i1648i3447i7747h154471333d56485653d15399448a2a5449992131444849989a 1l2l2k12l2k12l2l2k22k22j222.2g22222f222222
2|100|ScGrSrGr>S 2j2.2i2.22h2022300e2.2225200b02.022292200.02a59825222002.002222922222.0222227922320232222229222022322222292722223222222792224223322277 7k07j227i02.62g0a440g2a5i4a64c0a020a7c2.0000a5c01020c37a22022b1677.2222220.227772a251.52.77722 1j1.2i1112h1.1121f1.11221e1.1112211c1b122211b1b1122211112a11122222112a11112222212.11111222222211112222222222222222222222
2|100|Sr>G i0222101e12143110c002213111000.1222014610221012110123200112320120171212321022111742222122211122710211211111149222011101021291710010001257993567463777999 9.00e12728110c0028568520a00137868861100022738538453212281487673333267437982878667842788825777787778887728978878888885.7779888989787.8289989998742a64325362220a 2l2i1.12h11122g1.1122f1a1122d11b1222111.12a11222222122.1112222222221111222222222122222222222222222222222222222222222222
2|100|SrGr>S j000.00f0020.00d000100100c0000013200b0000010131000000000000300000000000102000020000110032223010012100532302322101a5212224301.1a6733103b1a77 9j229.2g224922d22.248822c22.224472d22222486222222022228862222202222578722.2222222689612252a22589943562.1246989947822335989898326589699989922 2j1.2j222h1.2221f2.12221e1a12221c11a122221a112b1222211212b1222222222122.222222222222222222222222222222222222222222222222
2|100|SrGrSr>G 2j002.0g000200f2002000e200002000c00000290000a0.0022220000.000000204000000000000220000000000000200020002020022222222222200049255856222229. 7k47.2h99722g4979.2f21997.2e22697.122c0245777222.0.02228795a22.2222689774.242986779997.582.3.1.79977772.1775779995.54413277777.9 2j212i22222g212222f2.222211d2.1222211c2a212222c2.1.22222222.2.121222222122.222222222222122212122222211121112222222222222222222
2|100a|ScGr>S h00122.00d000030.01c0010200.000a00002003.0000010002002.0011000002003.0020000000005.00000000200205b20000000037.0100d1217120a0d43970222001163379 9h12279341d029699750c0497999431b13929969444103494799794433389447996999799949999949999999997997949997999999996299899999998782879999999995602977799883662. 2l2i1122h11222g1.1222f1a1222d11a12222111112.11122222222211112222222221222222222222222222222222222222222222222222222222222
2|100a|Sr>G 1111.1.1111012.111b111112110111111020122.0111010212124.0200122101122.20022211120240101100012112501001110110122300000101010128112100100120192300000001034992346222477999 80441.11246487976410146638788474224642987794675564287875942446278488779734277838797598988999878874989988898898776999998989898718878998998798.7699999998965.076537775220a 2j1.2i1112h11122g2.1122e11a1122d12a12222111112.11122222222211112222222221122222222222222222222222222222222222222222222222222
2|100b|ScGr>S .00000a000002.0000a0000042.0000000000013.0000000000010.0000000000102.0000000001026.0000000000012.000.000000012700.1000000022711200000.0122943b1d2299.00d17279 92222b22220.9222c22222590222.2222246690.2222222.479920222.22.25779022a2302267292222250223687922267022258872468822325897727873566889877.5686879999977a999999998272. 2h1.112i122211f1222211e21222211b1.111222211.11121122222111112111222222222211112222222221122222222222222222222222222222222222222222222222222
2|100b|Sr>G 00000b00001110000000000154100000000121414000000002124730000002301221710011230120151121132112211752233221222201632302323120007331333321100072132211100000991010000169999 9h2b8222c22a158.22b22.235852222.22.3.55261.222a2.15682d14a2984823.126.115882455357112377983676913658799926685665788999278677888999990.8989999830b 2i1112h122221f121222f121122211b112.1222211111221112222111122111222222222211122222222221222222222222222222222222222222222222222222222222222
2|100c|ScGrSr>G zw111.2h1q1e1d12c1a11232153a3.122311319226b1313111936.1.11212a2992b121.1.379 9k29i1779h2677900d1426769e14137779d141137778c1612237767.11151123445643366132346656.5532335364788.6365667677997a799987898962. 2l2j122i1222i1222i11.2k21d1f2l2b2h2.12c11a222221b1122222222222222222222
2|100c|SrGr>S l1k3n0s12d1d12e2b134f2a3321131c3242124313c8.231111e9.500.31e98i599 9k39i05991g2899910e62899910d216899810c211689971411142138999788457225699996757844686999919768888999999.9499968999999.199999999994a 2l2j122i2222i2222f1a1222i1222d2a12222211112a222222222221122222222222222222222222222222222222222222222222222
2|100d|ScGrSr>G z.1l1g1c1l1e1k1d111i11151111e1a9133a1.1211.1916b111c198b11211a468 z.1l3l3j113k14i1114i1123.111e258.245b1124688.83b11226898.14455546699531 zzo1zm2k22.22f222222g22222e2222222
2|100d|SrGr>S 1zm1l1l1zc24g1.134h6.2j9.125h87i175 7l9l9j138j468i1488i1789h16799a111c269983755b1279993879.12588999909813889999999129999999999824 1l2l1l2l2k12l2k22j222.122e2222122c1.1222222.1212222222222222222222222
2|200|>S 7262412322577772223211456767777212166675777776665766657777777767775677776777776546777667977765576887767765654589976675644446988676454343799987944343788999886778798999898 2312344322422222224533543232222232333324222223334233342222222232224322223222223453222332022234423112232234345410023324355553011323545656200012055656211000113221201000101 2i1112h11122g1212221d11211222111a112.1122211111121112222121222111222222222211112222222221122222222222222222222222222222222222222222222222222
2|200|Sc>G 4212101011011582331000000166745210100116788332101112466882332112223677932211223246789422222433557893223544345568933254223556889447223346689997952456789999998778899999999 zzzzzzf zzzzzzf
2|200|ScGr>S k20j164.0f11.50g00a47.00c01b15.0000121c07201222d2.7101001.0c5.7a11.2.0b679111.0d4639150a1a2337799a1.111.49999 9i129912f07359440d289499431b049995293420.1484998494430268489992798767989997928989989999994929988979999932.8889999999536.8499989976622a9989888950b 2k12i1222h12222g112222f1.122221c12a12222111.12.11222222222211112222222221121222222222222222222222222222222222222222222222222
2|200|ScGrSr>G y51k1l04j1.21k52k51i13.5a12d11425122e142.854.1.21.211238711102.2.88999 9k19j039i2399i1449i2378i2437i4348i3594a12d23574226b113357914511423468876128789797911b 2l2k12j122k22j122j122j122j222i1222a2e1222222d122222222222222222222
2|200|ScGrSrGr>S k1k1a1h3k4k3d4e3e21b14f4a122g41122h1.26a11111b14122222221b4574467777b38 9.0i4911h998.1g49893g449993f1449953e11489972e3148795b2231124498531223447448998042133131799984822277278999542553222299961 1l2j222j212j222i1122i1122i1122h1.212a11.2a111222.11e122221211121112222221111111222222
2|200|Sr>G i12211h124211e122030201c111003730110122100226101220210111373212210023122712111021211241410102212122267012121211142291511121112357993433223279999 9.00d013738230c0027578530b025796978110012384962643321528347738434437843886267877894268772878889787887585898977878777329878787888577.8488878887642a65667767200a 2l2i1112h11122g1.1122f1a1122d12b1222111112b1222222222.1111222222221111222222222222222222222222222222222222222222222222
2|200|SrGr>S l0j14j0.1.11f20.2410e0010b1d1.00a221a001.0c4.011111010111a2222222022a44111233121121.51.23120.1b378.1a1b15599 9k39j489h278982f2377581e22269992d2024997720.2220226995922222222268899225522234799556682336688789489557799899962198998999844a 2k12j222i2222i2222i2222i2222h12222h122221122.1a122222222122222222222222222222222222222222222222
2|200|SrGrSr>G j0202h02a2g020.220e2300a20d22.022.50c22a02.120b22b022.2a022c22.220023000.022a20240000202b34322243232422662223223222.79 7i2227h22447g2223272e2.224772d220222542c22.0223772b22.0.02277a2.2210.2253722a221.2237772a2222234788615b11.44577321.3222236792. 2i11.2j222g12.212f22a222e21a2222d22c222c21c2.22b21c1.222a21.1b12222.22e222222222222222222222222222222222
2|200a|ScGr>S j020i1064.00e10060.00c0000057.001a02000016.0000222.0.016201112000.0206.000010000107071.1101.000067911101c177391700.1a5377797.12.1.6479999 9.00e03799341c0019359431b003993994420.02499942944510329499839943427799998379887798999793999998999989292898898999993208889899998226.8299989946222.298798935200a 2k12i1222h12222g1122221e1.122221c121112222111112111222222222211112222222221122222222222222222222222222222222222222222222222222
2|200a|Sr>G 21.1c1.11212f2102412011c212051300.112000005720001102100116210001111111272112110012131722110011111232411111112121267012112211142292411021111267992333223277999 71670.1246637877771014564758746531366379486466666449994274446747849883784448883888727887889987868277889988888767588888887878732987887788857707588978888732.076667767220a 2j1.2i1112h11222g2.1122e12a11221c12a12222111122.11122222222211112222222221122222222222222222222222222222222222222222222222222
2|200b|ScGr>S k12j063.0f0004a0e002.34.00c0000025.000.012000026200021100002.611101100000.4.7111.0100a147722100d335917b1a2217799g57999 9j269i336921f3959941d1429659431b24389749431a2644897373432584479793876778448799592888978899985227789999999664.8299989977822.09999999942b 2l2j222i2222g1.2222i2222e1a12222.1a12a11222211112b12222222221111222222222112222222222222222222222222222222222222
2|200b|Sr>G k121i1220g110311f121149212b011.1228111001121112291111101122222902223021121231322111223220157212232221120092222111101147994842114069999 9j228i3279h336882f62350741c13.2271841a0371127708333348212777.967769233287686778832667798427877677788799.7777888898852a515788593c 2l2j112j122g1a122j122e1b1222d1c122211112c112222222a11122222222111122222222221222222222222222222222222
2|200c|ScGrSr>G zz.2z1i1a1a1f2.13231b1a1123562131.11.121428471121222134299a0a1a34799 8j129i1369h4257911e42687911d524689911b15134688911a26122488891122624465986756865454667643776134687785715237787778657a99999899652a 1l2k22j222i1222h22222h11222d1c2122h12222111a11.2222222.2b1222222222.2222222222222222222222222
2|200c|SrGr>S zj1001h1a01f120a021d12b013001a14g12242a1a2.1.1111.11b111432a11b0.118241c0a32198b2123114899 9j139i268900e04688920d062898921c1516897821.11161169869355445114899997665721579798988882578998885679988999998817589999999678.199978768851a 2l2k22h1.222g1.1222f1.11222e1a12222d2a12222212222b2122222222.121122222222222222222222222222222222222222222222222
2|200d|ScGrSr>G zzza21l2g111122a2d111124.14b121.1219261111112121198a131.2235669 6l6l6j136i3346f1.13346e1a23335d1a122344c1a1112234a21a11111225.211.11233447.2312122447788.1666668676433. 2zm2i1222zzn2a2h12.2f22222212.2222222222
2|200d|SrGr>S zzza0e1e1c11i344d1b3244.113e84544221.2c98a2b2b179 9l9k19i1479i1689i2789h13899h16989g1689991122b1369996555111288999915422568979999.1997999799982. 2l2l2k12l2k22j112i1222i2222i2222.22c122222222b22222222222222222222222
6|40|>U 1l1l1l2l6l6e1e8d1d118b12e2392367e2689778b112278898922446678899997778888899999 zzzzzzf zzzp1l2l2a1g11212g11222f112222
6|40|>H 1j0.2l2h0b5k17f1c18e1d18d2d129.1226c126793678c224789789a1113578998922667778999997888888899999 zzzzzzf zzzb1l1l2b1g12.11g11212f112222b1111122222
6|40|>C 2j1.2i1a5h1a17g2b18e03b018.0a115c129.1.127a0.167912348b1267896778.111247889889.12357888999936677888999998888889999999 zzzzzzf zza1l1l2l2l2a11f112112f112212d111122221111111122222
6|40|>B 4j317g0.6.18f0.7.128g7a229.0c17.12259.11.228a126792234480a167897778911124788988892224678899999667788899999977888889999998899999999999 zzzzzzf zn1l1l2e1e2d1f2a111e1121112e1112112d11122222d111222221111112222222
6|40|>S 4h01312.0d0.0515300d0061465000.0.10614764a1.100911673201111291126524565679112673147786913567323634794267652679577666767779898432222468999982767999999999 4d0101125171.1a1.11531161111111262221422111227311125442226700211677666660.242375323220234116851213054221576365203521247320422222222220101567777531000.1723200000000. 1j1.1i1a1h1b2g1a112f1b112e1c112c12c111211112c112221222d12222222111111222222211112222222222222222222222
6|40|Sc>G 2332245422325213244432254222222433225324222234443313323152443431634422933332145453229332216444322192333712222111933472222221149658222211.15395912121111667991222424689999 zzzzzzf zzzzzzf
6|40|ScGr>S 6j1.4i1a5h2b2f01c4f0d8d00e9d0f9b00f090033f009058a0e0969a00a00115891010003143898 2j1.5h01.14g03.127f06a1650d12a128100.0016a1278.011117.001389.2637900112899.9966111179999.9412266899999.3.889999998841.89899968561.1 1l2l2l2g1c2k12j112d1d112.1.12d12221222d12222222c11222222211222222222222222222222222
6|40|ScGrSr>G 6l6l6l9l9l9l9l9j1.9b1e1119113e1222928c1.1135489e1122895 zzn1k11j112d1b11147.2114.11112347.2451122212367.31222212244451.11112245671.4 1zm2l2l2l2k12k22b1d1a22a2a2d22212.1d122222f122222
6|40|jScGrSrGr>S zzzzzzf 5l7l9h2b9g2c9l9l9b112d139.2458d15895799d26899999b112689999912223479999998899889999999 z.1l1l2l2l2l2k12a11f112112f112212f1122221.11.11122222
6|40|Sr>G 5i1513g014a1f0140a10c012220a6b11131110a7.123310121b5.2111.341.0a500.0.310d9b000.0d9a2.00f907000.00c19901.0d2799 4g001366000b00114898110a001158998210.01127489934111124826899245544693379994877889347899949999957999999.9999999999999.9979999999999.9299999999998a98999999972a 2j1.2i1.12h11122g2.1222f2a1222c1.21.12222111112111122222222211222222222222121222222222222222222222222222222222222222222222222
6|40|SrGr>S 3l7l9l9g1c9l9l9l9l9l9.00h19.6.1.0d0.891231e175 zw1b0g2c0f2c01e6d01b118d178.2579c12589.899b1148998.93.12228999991.8768999999824 m2l2l2l2l1l2l2c2e122.122f122222e2222222d222222222222222222222
6|40|jSrGrSr>G zzzzzzf zza3l8l9l9c1g9a13h9126g12939g24799e1369999 zzo1l2l2l2l2l2.2i122h2222
6|40|Br>S 0l1l2h1b5g2c2f2d5e3e8d4e09c3e119.112d11139425b01421129480.1123113549954631b12799 0z1l2l6l4k01d0d01d2d115a116e165.254c013787.41c1157645a23257999872a z.1z1l2l2l2l2b2g12.12f122222f122222a11112222222
6|40|Br>G 1i0403h05005.0f6b40.0b017b06f1.000.9a00021.0.0a9b210.0.000090010a01100029002101110.01291161244110001969011100001139900c0.45899 8i0116.00d00126400d0012675000a0001147831110011712789.1111128114789.1222591126899.6668911248997.8978335789987.8836644889998.3.98889999886a99999999541a 2l2l2k12g1b12f1a1122e1c122d2c1212b12c112221222b1112222222111111222222211122222222222222222222222
6|40|BrGr>B 2l3l5l8l9l9l9l9l9l9a1i937i389110f385 zza0z0d0k2e14a118e138.128e1689.52c11389961.1168899999614 z.1l2l2l2l2l2l2b2g22a2f122222f222222a11222222222
6|40|jBrGrBr>G zzzzzzf zn3l8l9l9l9c2e139a14e1499349f369999f389999d14799999 zza1l2l2l2l2k22a2h1222g12222g22222
6|40|BrSc>G k0.1l5l8g1c9f2c09e2d39c01d159.0001d13690116d122390.9d22655919a1a11442299c1.1579999 9i002800e0.0254000c0013781000d12588.100a00112688.100.012114786.110.151124884.1122722225763.1673222466776.79.5578877344.8.88788885577a999989842c 2l2l2j112j112i1212j122d1c1222c1c11222.112c1122221221.2112222222212212222222222222222222222
6|40|BrScGr>B z.1l4l5l8l9l9l9b1h9a5g13928g13899f279999 zzzzzzf zzo2l2l2l2l2l2.2i222g22222
6|40|BrSr>G zza2l4l8l9l9l9a1h29.8g24699f126999 zzzzzzf zzzb2l2l2l2l2.2j22h1222
6|40|BrSr>B 1l2l3l4l8l9l9l9l9l9a1i917i2791111e285 zzzu1k6g2a18f158.42f28972b13158999714 zza1l2l2l2l2l2a2h22.2g22222e2222222
6|40|jBrSrBr>S zzzzzzf zn1l3l9l9l9k19b2f189118f149979f179999f279999 zzo2l2l2l2k22a2h2212g12222g11222
6|40|Cr>B m1l2l4l2l1l1d1d003b12d1015.133e1a6112e11a9.311221212a0974332321c57 m1z1l4l6l8k26c1e4641225d12793677c012699.96c1236999021236468999942 zzo1l2l2l2b1f122112f122222f122222b1.11222222
6|40|Cr>S 1l1l1l2g0b01f0c01e0c0.4l8c1e109a13e1119134c11111193811123222125996664621.01489 1l1l1l1l6l5l4l1k1c3e126.124e1278.41d113774a111326799851. zza1z1l2l2l2a2g11212g12222b1111122222
6|40|Cr>G 0j1.0i1002h1a01f04001f0.10c1d03a00.07b012.0000.1900.11c2210910110011121029013112130.014918112110011129911000c1799 9i0019.0f0015700e01267800d0112689000a00301578800.000201158820001151012787.1122701123578.5768111255797.8862336589985.8167678998887a88999999982a 2l2l2k12j112j112j112d1c1112c1e112a12d11122122c111222222.1111222222222222222222222
6|40|CrGr>C 1l1l3l3l5l4l7l8l9l9l903i0880a1e175 zzo0l1l1l0b4f14a18f168036e2489911a12258999824 zza1z1l2l2l2a2h2212g22222d11222222
6|40|jCrGrCr>G zzzzzzf zzo1l5l9l9b1g39a2f139918f146999g36999 zzzp2l2l2k22.2i222i222
6|40|CrSc>G 1z1l5l3l6e1a0b90a0.1e19.0111e139.122e26691170d23529.9e3253299000.0.1127999 8k29.00f023800f0366400c00014666000a00111466300a000112566.0.0.111113576.1011211134665.1236222555433.6723444786647.9.55778867467a9999898872b 2l2l2k12j1.2i1.12i1a2h1.122g112112a12b1111222.12b11112222221.2.2122222222222122222222
6|40|CrScGr>C zn2l3l5l8l9l9l9a2h1918g23799g27999 zzzzzzf zzzb1l2l2l2l2.2i222h2222
6|40|CrSr>G z.0zz.1l5l8l9l9.4i498h1899 zzzzzzf zzzp1l2l2l2.1j22i222
6|40|CrSr>C z.1l2l2l4l8l9l9l9a1h19.5i188i175 zzzzg1g1b7f135.24f168811.012244689824 zzzb2l2l2l2a2h12.2h2222d11122222
6|40|jCrSrCr>S zzzzzzf zzo3l9l9l9k19a1g34918g17999g27999 zzzb2l2l2l2l2.2h1222h1222
6|40|CrBc>S m1l1l3l4l5l9l9k39j479.12f358918e1379999e1489999 zzzzzzf zzzb2l2l2l2k12.2g12222g12222
6|40|CrBc>G m0i1a2h1b5g1c3l3l8b0.2f9a1.2f49.011f2591.2e11549.8f2662991.2c011899 9k190i1470g0157400e01267600c0.01368600c011257810b011222578a0a211112584a117111222554.1671222445645.8166777787337a79799999881a 2l2l2k12l2k12j112j112c1e1.2b1e1122a2c1b22222211.1112222222122222222222
6|40|CrBcGr>C zza2l6l7l9l9l9a1i9.6i398f125899 zzzzzzf zzo2l2l2l2l2l2.1j22i222
6|40|CrBcSr>G zzo1l4l8l9l9k19.4i197f111479 zzzzzzf zzzb2l2l2l2l2.2j22j22
6|40|CrBcSr>C zzo2l8l9l9l9a1i9.6j98g35899 zzzzzzf zzzb2l2l2l2l2.2j22g22222
6|40|CrBr>S zn1l1l1l1l1l2l8l9.1i696a01c12799 zzzzzzf zza1l2zz.2l2k222g11222
6|40|CrBr>G zzzb2l3l5l9k19.1h1597h6999 zzzzzzf zzzb1l1l2l2l2k222h1222
6|40|CrBr>C 1l1l2l4l4l6l7l7l8k19j269.1g11.981342e179 zza0l1l2l2l1b1f13a28e1133.78d0.1689.1111526889982. zzzb2l2l2l2a2h2212h2222b1a1122222
6|40|jCrBrCr>B zzzzzzf zzzb6l9l9l9a1i917i199h4999 zzzp2l2l2l2.2j22i122
6|40|Hr>C z.1l2l1zm1c2g3a13h5132f1a81311.22223b8733222211b56 zza0l1l7l8k16b3f274137f279176e12899121114447899943 zzzb1l1l2k12a1g11212g22222e1122222
6|40|Hr>B z.2l3l1l0l0d1f1b02f04a14e0017123e11a91311122244b974421221c57 zn0l2l4l8j018j125b3e1362146e1489.76c0113999.22256357999942 zzzb1l2l2b1h2a2g12222g22222e1122222
6|40|Hr>S m0l1l1k01k01l1l2c0f08b1f119033d1111.9270134554320.994455121000289 1l1z1l3l4l6l6j111b1e012.114f268.52b0a12599a111266789971. zzzp1l2l2a1g122.2g12222e1122222
6|40|Hr>G k000k00h1b0g2j01d0d02e1d1c0.08c2c01029.132000a210.91120.012100.09063124410000.990111c0.489 9j01900g0129000e01369000c0012789000a00101378900.0.001113788000001111147810110311112377.1126011112689.6771111247899.9335434788999a988899999951. 2l2l2j112j112j112j112j112j112b1e1122.12e1122222.1.11111222221122222222222
6|40|HrGr>H zza2l2l4l8l9l9k19.3j88.0.1e175 zzzb0l0p1g1a14f147.36f179911b2.25699824 zzzp2l2l2k22.2g22222g22222
6|40|jHrGrHr>G zzzzzzf zzo1l2l9l9l9a1i9.5h1398g13999 zzzp2l2l2l2.2j22i222
6|40|HrSc>G m0l1l1z2l5k190.1.2e129.111e1229112e12449.80e145399a12d2899 9a0h19.0h1480h3478000d014679.0d0114677d00013567400a001113566.0000112223566.0116111113555.2572222345545.8134466787546a88769999971a 2l2l2j112j112i1.12i1112i11.2e1a1a22b1e2212112d11122222.1b11222222121.222222222
6|40|HrScGr>H zn1l1l2l4l8l9l9a1i9.6h1398f147999 zzzzzzf zzzp2l2l2l2.2j22g22222
6|40|HrSr>G 0zzzo1l7l9k19.2h1597g14899 zzzzzzf zzzzc2l2l2k222h1222
6|40|HrSr>H zza1l2l4l8l9l9l9.2j88a1f175 zzzb0l0zb1g22.16f147811.022233589824 zzzp2l2l2l2.2h1222d1.122222
6|40|jHrSrHr>S zzzzzzf zzzb2l9l9l9a1i9.7i299g14999 zzzp2l2l2l2.2j22i222
6|40|HrBc>S 0l0z3l3l3l7l9c0f29j159a1f1579.8f178999f388999 zzzzzzf zn1l1zm2l2l2j122.2g12222g22222
6|40|HrBc>G 0zi2k2c0f0d1l3k08a113f191111f149111f134917f041199.012c02799 9k19j22900g23590g12469g012568.0d0.136660f12466100a1.0113465a013.01113464.137.111123644.7222444677488a88879999972a 2l2l2k12l2l2l2i1a2j1.2i1.12112f1.2222d11.122221122121222222
6|40|HrBcGr>H zn1l1l1l3l5l9l9l9.3h1198h4899 zzzzzzf zzzzc2l2l2l22i222
6|40|HrBcSr>G zn1l1l1l3l4l8l9l9.2i197h2479 zzzzzzf zzzzc2l2l2l22j22
6|40|HrBcSr>H zzo2l5l8l9l9l9.2j98h2799 zzzzzzf zzzb2l2l2l2l2l22i222
6|40|HrBr>S zzzzc1l8l9.1i1971111d2799 zzzzzzf zzzzq2l2l22i222
6|40|HrBr>G z.1l1l1l1l1l1l1l8l9.1i197.111e689 zzzzzzf zn1zzza2l2l22i222
6|40|HrBr>H z.1l2l3l4l4l5l8l9k19.1j983557120b179 zza0z1l1l1i0.1b4d11245.37d011389.1a0012468982. zzzb1l1l2l2k22.2g12222b1c12222
6|40|jHrBrHr>B zzzzzzf zzzb2l9l9l9l9.4i199h4999 zzzp1l2l2l2l22i122
6|40|HrCc>B zzo1l1l7b01g9a01g19a3g129.8f145899c111155899 zzzzzzf zzzp2l2l2l2.1i222h1222
6|40|HrCc>S m0l1l1l2l3l3l8c1g9b1g19a1g169.7.0d146899.0.2b227999 zzzzzzf zzo1z2l2l2l2.2g12222b1d2222
6|40|HrCc>G zj1a00g1k1k1e2d1f7c1c0.1290.13f149012g349.7a1.1b331991111c11489 9k29.0h23900g13590g0146900e01256900d01246770e1224672e0112455c1a0122464a161111434555.7234355555668a777788898851. 2l2l2l2l2l2l2k12l2k22a1e1.12212c1b22222111121.222222
6|40|HrCcGr>H zzo2l4l6l8l9l9.2i198h2899 zzzzzzf zzzb1l2l2l2l2l22i222
6|40|HrCcSr>G zn1l1l1l2l7l8l9k19j1195i169 zzzzzzf zzzp2l2l2l2l2l2
6|40|HrCcSr>H z.1l1l1l1l2l7l9l9l9.2j97h1689 zzzzzzf zn1zz.2l2l2l2l22i222
6|40|HrCcBr>S zzo2l3l5l8l9l9l99f124799 zzzzzzf zzzp2l2l2l2l2h12222
6|40|HrCcBr>G m1l1l1l1l1l1l2l5l8k19.2h11970g1489 zzzzzzf z.1zm1zm2l2k22.2j222h222
6|40|HrCcBr>H zza1l1l4l8l9l9l9.1i297g15899 zzzzzzf zzzb1l2l2l2l2l22h1222
6|40|HrCr>B zzzzc1l8l9.1i197h1699 zzzzzzf zzzzq2l2l22i222
6|40|HrCr>S zzzzc1l8l9.1i297a11d1799 zzzzzzf zzzzq2l2l22i222
6|40|HrCr>G zza0l1l1l1l1l8l9k2970.14e799 zzzzzzf zzzzq2l2l22b2e222
6|40|HrCr>H z.1l3l3l2l2l5l9l9k19.1i197346631.1a179 zzzp1l0o3f113.17g178.20.01144489820 zza1zz.2l2l2.2h1222.11111a12222
6|40|jHrCrHr>C zzzzzzf zzzb2l9l9l9l9.3i198h1799 zzzp2l2l2l2l22i122
6|40|Ur>H zzo1l1l1l2a13h3.32i512112222210a8522213221.0.56 zzo1l4l7k17b1f156.26f278477f1799140113124799943 zzzp1l2k12a1g11212g12222g22222
6|40|Ur>C zn1z1l1l1l3a13g04.23g10812112222141a9523244431b58 zza1l1l5l7k16b1f125.15f268167e12699.4.132224799941 zzzp1l2l2a1h1212g12222d1.122222
6|40|Ur>B z.1l3l2l1l1l2c1g3a14h7.42i91311111222b973232231.00.58 0zz.1l2l6k07j126b1e1272126e1379.76c0115899.21224447999941 zzzb1l2l2l2a1g12212g12222d11122222
6|40|Ur>S z.1l2k01l1l1l1k06b1d00119.12e01219161122222252.9912341210a189 2l2l2l1k02l2l5l4l3j01a03f025.12c0.11269a111225578981. 1z1zzn1l2l2l2.2i222d1.112222
6|40|Ur>G x0.20j110g1.0110f00a000i0g1c0a1c1a0.121070013.00a2200911100111110009.3214533200a980101.00b279 9j009i0119h012590f01146900c0001257900b001012679.0.00100112678.00010000126820113000112578.1581111357889.8622113568999.1989899999972. 2l2l1l1k12l2j1.2j1.2k12k12a2e1111212d111122222222222222222
6|40|UrGr>U zzzb1l3l7l9l9.1j87a22b1b55 zzzzc1k1a12f127.36e01489121111012279944 zzzp1l2l2a1h2222g12222b1b112222
6|40|jUrGrUr>G zzzzzzf zzzp2l9l9l9.3i198g13999 zzzzc2l2l2.2j22i222
6|40|UrSc>G zzv0e2l80b1f391121f139.11g239.7.01.1a123399111c122799 9k29.0h3590h35590g1356900c0.1135690f1135670a00000114561.0a0.1132453b12111233543.1272222444765.8234354787756a46786898772a 2l2l2j112j112l2l2j1.2l2l2a1g11222.1c1221222a22112222222
6|40|UrScGr>U m1l2l3l3l3l3l5l9l9l9.3i198g12799 zzzzzzf zn2l2zz.2l2l2l22i222
6|40|UrSr>G zzzb1l1l2l8l9.1j97a12d1589 zzzzzzf zzzzq2l2l22i222
6|40|UrSr>U zza1l1l2l4l8l9l9.1j87a23.0.011155 zzzzt1g12a6g46812a11b158844 zzzzc2l2l2.2h1222b1c12222
6|40|jUrSrUr>S zzzzzzf zzzb1l2l9l9l9.2j98h2899 zzzzc2l2l2l22i122
6|40|UrBc>S m0zm1l2l4l8k19b1g39.01f2239.7f148899e1377999 zzzzzzf zzzb1l2l2l2i1a2.1h2222g2.222
6|40|UrBc>G zn0l1l1l1l71b00b0a091.02f139112g449160d0154399a21c11699 9k2900h1290h135900f1246800d002246800d112366800b011223672c001012567b01111112565a161111223424.6312355556346a88677899883a 2l2l2l2l2l2j112j122i1122k12a2h1212c1a1112221112.12222222
6|40|UrBcGr>U z.1l1l2l2l3l6l9l9l9.2j98h2899 zzzzzzf zzzp2l2l2l2l22i222
6|40|UrBcSr>G z.1l1l1l1l1l5l8l9l9.1i196f113589 zzzzzzf zzzzc2l2l2l2k22
6|40|UrBcSr>U zzo1l3l8l9l9l9.3j98h1799 zzzzzzf zzzp2l2l2l2.2j22i222
6|40|UrBr>S zzzzq3l8l97i589 zzzzzzf zzzzq2l2l22i222
6|40|UrBr>G zzzzc1l6l9.1j97h1489 zzzzzzf zzzzq2l2l22j22
6|40|UrBr>U z.1l1l2l2l4l4l6l9l9.1j98.3540a1a179 zzzb0l1l2l0a2f224.17f1279.1b1134489820 zzzzc2l2l2.2h1222g22222
6|40|jUrBrUr>B zzzzzzf zzzb3l9l9l9l9.2i298h2599 zzzp1l2l2l2l22j22
6|40|UrCc>B z.1l1l1l2l2l3l8a1h19.11g24915b0c15798d0.135899 zzzzzzf zn1z1zm2l2k12.1h1222h2222
6|40|UrCc>S zn1l1l1l3l6l9k29a3g159.8g17799g37999 zzzzzzf zzzb1z2l2k12.1h2.22h1222
6|40|UrCc>G zn1zm1l5e0e91.12g29222g139121c0a122981f12289 9k19j15900g23680g1256900e11466900e114668g114664d00111466c1.00111463.1151111224464.7713455555567.1688999998771. 2l2k12l2l2j112j1.2l2l2l2a1g11212h1222.212222222222
6|40|UrCcGr>U zzzb1l3l8l9l9.1j98g14899 zzzzzzf zzzzc2l2l2l22h1222
6|40|UrCcSr>G m0zzza2l7l9l9.1j95i179 zzzzzzf m2zzzo2l2l2l22j22
6|40|UrCcSr>U zza1l2l3l5l8l9l9.2j97h2379 zzzzzzf zzo2l2l2l2l2l2.2j22i222
6|40|UrCcBr>S zza1l1l4l7l7l9l9k192b1d1269 zzzzzzf zzzb1l2l2l2l2l2k22
6|40|UrCcBr>G zn1l1l1l1l1l4l8l9l951111d2479 zzzzzzf zza1l2zm2l2l2l2222f2222
6|40|UrCcBr>U z.0zm1l2l2l8l9k19.1h1198b1c12589 zzzzzzf zzzzc2l2l2l22i222
6|40|UrCr>B zzzzc1l4l8.1i197i389 zzzzzzf zzzzq2l2l22j22
6|40|UrCr>S zzzzq4l8l970a1e379 zzzzzzf zzzzq2l2l22i222
6|40|UrCr>G z.0z0l1l1l1l1l3l8.1i0961111e279 zzzzzzf zzzzq2l2l221h222
6|40|UrCr>U z.1l1l3l3l3l2l6l9j0.9.1i1971166.121a169 zzzp1l2l0a1g11a7f0267.2a0013458983. zzzzc2l2l2.2i222b1a2222222
6|40|jUrCrUr>C zzzzzzf zzo1l2l8l9l9l9.2i198h2599 zzzp2l2l2l2l22j22
6|40|UrHc>C zzzb1l1l8a0i9a2g129.5g335980a1b146999 zzzzzzf zzzzc2l2l2l22h2222
6|40|UrHc>B m0zm0l1l2l3l8b1h9.01h1904b0c22298a22222236899 zzzzzzf zzzp1l2l2l2.1j22g1.222
6|40|UrHc>S zn1l2l2l2l2l8a01g19a1g339.2g13698a11c26999 zzzzzzf zza1zz.2l2l2l22h2222
6|40|UrHc>G k1k1a1l2f01k1k1s2e0e8a11d0a19.11e0.1391101.0.0a11.97.231a0b179 9k190i16800g136700e0125690g13569f0014569e00114567f1114561b1011111455b41111233454.4754555555669.2754788889982. 2l2l2k12k12k12j1.2j112l2l2h1a12.21f1222211.1111122222
6|40|UrHcGr>U zza1l1l1l2l5l9l9.1j97h1589 zzzzzzf zzzzc2l2l2l22j22
6|40|UrHcSr>G zzzp1l3l8l9k199.111.11111259 zzzzzzf zzzzq2l2l2l2
6|40|UrHcSr>U zzzb1l2l7l9l9.1j98a11d1589 zzzzzzf zzzzc1l2l2l22i122
6|40|UrHcBr>S zzzb1l2l5l9l9.1i196g22269 zzzzzzf zzzzc2l2l2l22j12
6|40|UrHcBr>G zzzp1l5l9l9.1i199i379 zzzzzzf zzzzq2l2l2l2
6|40|UrHcBr>U zn1l2l2l2l3l7l9l9.1h1197h1489 zzzzzzf zzzp1l2l2l2l22i222
6|40|UrHcCr>B zzzb1l2l4l8l9l99h1489 zzzzzzf zzzzq2l2l2j222
6|40|UrHcCr>S zn1l1l1l1l3l8l9l9.1j95h1289 zzzzzzf zzzzc2l2l2l2k22
6|40|UrHcCr>G zza2l2l2l2l7l9l9k199h1139 zzzzzzf zza1l2l1z2l2l2l22k2
6|40|UrHcCr>U zzzp1l5l9l9.1i398.111d2489 zzzzzzf zzzzq2l2k222i122
6|40|UrHr>C zzzzq2l8.1j97i389 zzzzzzf zzzzzd2l22j22
6|40|UrHr>B zzzp1l1l3l8.1j97i389 zzzzzzf zzzzzd2l22j22
6|40|UrHr>S zza0zzn3l8.1j97i389 zzzzzzf zzzzzd2l22j22
6|40|UrHr>G z.0zzzo2l8.1j97b1e289 zzzzzzf zzzzzd2l22j22
6|40|UrHr>U z.1l1l4l4l4l4l7l7l9.1j97133411c178 zzzb0l1l2l2a1f0010.5g148.1b1122279821 zzo1z1l2l2l2k222g22222
6|40|jUrHrUr>H zzzzzzf zzzp4l9l9l9.2i199h2499 zzzzc2l2l2l22j22
6|40a|ScGr>S 5j3.3i4a3g12b2f13c3e21d8c010b0a9c0d0a9d0b0b9a0200e09.5600g9380a0b015599a2100a44799 4i02.6h12116g14.257e113.1556010a142.127811110157a2788.112289.112789.6849911134799.9997225568999.9435777899999.6189999999844a99789999552.0 1j1.1l2l2j1.2j112d11b1112c12d112.1.22b1a2221222d12222222a1.11222222212222222222222222222222222
6|40a|Sr>G 0a0e14310f013401100b001111001000.0011121000.0112122210001011211111c20210002211.005000.10110c90.020010000a9003100000.000916100a0a01098000000.002589 90110.0001126892210.00124598843111114688998752222578789998865356768999887767887899997978999678899949999898899999.9997998999999.9968999999999.8389999999989.1999999999741. 2i1212h12122h21222g21112211c12.122221111112.122222122122112222222222222112222222222222222222222222222222222222222222222222222222222222
6|40a|Br>S 0l1i1a2h1b3g2b11f1c12e1d15d3c1239.1112.00.122394214a011111392250.111110129571133210.01199445211.0.1799 7l7l6l5l7k17e1d14d2c122a0.16c1255.1465a0011676.774a1.245887.4211235689988a45477899982a m1z1l1l1l2l2c1e112b1f112112f122222b1a12222221111112222222
6|40a|Br>G 0h00300.0.0d13.11.0.0b015a031.0b113100010.0111010.0003.121102.0b0722100001000.0920.00.010020090002.0000200091160000.00.12959.0000000015991110000a4899 91111000011467912110011235878521101115489966221112567899877222378789996764668777899926678898789999.6999988799799.9997999997999.8839999999987.4.99999999984a88899999951a 2j1.2i1.12h211121f2.112211c12.112221c121.12222111112111122221112211111222222221111122222222222122222222222222222222222222222222222
6|40a|BrSc>G k2.1i2k2b1g3c4e14d9c112d29111a1c0.49211.1d123921.7a1.121139a9f211919c10.124799b13a159999 90100.0000015681110000011568922100011267898422111125678954221114566899.5211147568897.3323687788895.4468847788876.6892777767886.99.8888899788.8.99998998752a999869984c 2j1.2i1.12h1.122g1.1.22f1.11222e1a12122d2a11.222b1211.11222212221111.122222221a112222222222222222222222222222222222
6|40a|Cr>B m1l1l2l2l1l2c12f2b15e1.61344f117224a0111112293522221132133983231322213259 1l1l1l3l6l6k07d0d027c1d13530225d13682565a0a14677.640a12346866.13446567786740 zzzb1l2c1g2b1g22112f122222f122222c111222222
6|40a|Cr>S 1l0v0b1j000f1c0m1d1e14c2d11481124c111319226c111.00925.0143320a1982523441b589 6l7l7l7l8j0.8j018j115c1e221.114d1547.463c126799.7400112358998.1537555899941. zza1z1l2l2b1g12.12g11222f122222a11111122222
6|40a|Cr>G k0j01.0h0102.00e0100.1b0b01f0b12a0.0a1210110.000a211.100b121283100a0.321119103.0.01b0191700.000100009900a000.01489 901100000001789111000001178891111001117768942110112767889431112475788994211246457899943236834678997458696777778716799888867888.8968888799998.8299999989999a999999999851. 2k12i1.12h1.112g1a112f1a1112e1b1212d1c1222.11.2.1.1111221122111.12222212211.112122222221111222222222222222222222
6|40a|CrSc>G 0j1k1k1k2c3f2d3e1e8b112f911112f2921120.0c159113.10d21918g11399c11.125999 9000.00a0001791000000b26891110.0000247892110001122578632100113335786321111433477813311364444888.2336744447887.3467555557984.7866567789978.8166688899886a9999889874b 2k12k12j212i1222j122i1212d1a1.1112c1c211221112.1112.22222221a1122222222.1212222222222222222222222
6|40a|CrBc>S z.2l2l2l5l8l9c3f19b3f129.25f126928f2577991112.11589999 zzzzzzf z.1zm1l2l2l2l2.1i22.2g2a22g22222
6|40a|CrBc>G 1j1k1.21h2k2c1f2d2e1e7d1e19a1.2e1091111b1c19132a2c223918g3229911.0c12899 8100.0a0a0069100d001658110b000156792100a0022577821000111225777210011422467722111162336777.1112523367778.2358355567798.7577757778776.8188889999677a88999999871a 2k12j122i1112j112j112j112d1b122.2c1b11.2121112b2.1112211221.112222222211122222222222222222222222
6|40a|Hr>C zn1l2l1l1l1b1g03a24e01.7143e110.825222223331119713124321.1259 m0zm2l4l7k17j136.1.2d0.372235e1589164d113788.21244346798740 zzzb1l1l2k12.11f112222f112222a1b2122222
6|40a|Hr>B z.1l2l3f1d1e1e1c01f1b12e005.134e00.7234d0a0.92611222222121971131412211359 2l2l1l2k03j0.5k07j138j134.113e1482435d01589073.0111145878.2544726678864. zzzb1l2l2b1g12a2g11222e1.22222b1.11222222
6|40a|Hr>S m1k01l2j01l0j0a0k11f0b2271112b1111219224c11111.92711232211100994222422010179 7l6l6k05k18k18j018j018j112a11a0a12360134a00113379.6201112445799a356646798982. m1zm1l1l1l1l2j112a1f112212d1a12222a11111122222
6|40a|Hr>G k0k0.0h01b0g21i0000h01j01f1.102d121.61113a001231192210.010000009262013000210099001100b0279 90000.00.010279111000001148891110000114788921110011537889211111175678992111126336889921124744568898222382455567935676366776688.6787787899999.7368869997899a998899999972. 2l2j112i1112j112i1222h11112i1112c1d1122.1111b111122122.11.12122222211112222222222222222222222
6|40a|HrSc>G k1k1k0x1d1e2.1c31c2f82b1f291012f229012f3119.7e12154992d1226899 9100000a0.01391100.00.001579111000000156791110b013667921100001336678211.1113236676211123124467811112633334777.2337344457877.6773445588588.9277777766845a58999987731a 2l2k12j112j112l2f1d2d1b1.112i1.22b2d12212.12d11.22222211221.1222221222222222222
6|40a|HrBc>S zj0p2l2l6k19c1f29b1g29a2f1369.8f456899.111222248999 zzzzzzf zzzb1l2k12l2k22.2f1.2222h2222
6|40a|HrBc>G x0a0u1k1d2e1d15c00a1c9c2f091123g19122g359.7.11c133499a12.1a14899 900.00.0b01690100.0b0157911000.001157791100.0.113677911000.1244677711a11245667641101153346677.1111333446777.1125223356776.2672445888864.8243588887665a88878899851a 2l2k12i1112h11122h11212h11112d1d122c11b12.12b12.1a11a2.22c2211222221.121111222222222212222222
6|40a|HrCc>B zn0z1l2l6l9b2g29a3g13927f135699a110.0237999 zzzzzzf zzzp2l2b1h2a1i2.2h2222h2222
6|40a|HrCc>S zzo1l4l8k19b1f129a5e0137926f127898a13a2366999 zzzzzzf zzzp2l2l2a1h22k222b1b1.2222
6|40a|HrCc>G zzzb3h1.2.7c1.11.1a19a12e1149.12e1125917g13299f113799 90110.00a000391110.00a004792110.0.00.55792110.0.0255679211.00.155567921100.133556762110.2224354721110233334566.2113225555663.1465556665574.7256667778667a99998998862a 2l2k12k12h1.112j112j1.2i1a2d1e22g1b12a211.1c22212.1a1.1112222222.112222222
6|40a|Ur>H zn1z0z1l2a33h4.32i623111222111a9623112221a158 zza1l2l7l7l7b1f255.15f268356e12699.32234223599841 zzzb1l1l2l2a1g12212g12222g22222
6|40a|Ur>C z.1l1k01l1d0f1d1f1c1g3a13f0.5143d11.118341112223221.962212321111258 1l1l0z1l2l5l7j126a01e1344115e1367145.0c12589031234235788741 zzzp1l2l2a1f111212e1.12222b1b122222
6|40a|Ur>B 0z1l1l1l0l1d1f1k02a24f016143d1.1107142222224420.972211232101359 3l3l2l2j0.3l5l7k27j147a12e1453135b00.1479275b00122799.2446755689864. zzzb1l1l2l2a1g11222g22222.111.11222222
6|40a|Ur>S z.0l1g0b11k01l0l2h10113b1c1.0228132b11a1129270112432221.993122131b179 7l7l7l5j016j016j117j116i1.16b1d11231115c011667.6211111124689a455575799982. zzzp1l2l2a1f1.2212f11222211a111112222
6|40a|Ur>G z0j0j1.000j0.00e1a0h0b00c0a0c1.0221.21.012131.17222a1110a01916112310.00019800.001.0a179 90000.00000015911000000001469110000001267791110001133678911101015256789111111512567891111162335788911127224457877234725546479824675666778898.8366557889998.1889998999982. 2l2l2j112i1112j111j112j112i1112.1.1b11.1122.121.111a1222221.111111222221112212222222
6|40a|UrSc>G zw1k1.1i1e1d1f3c1g8.132g19222g32916c01a21299b2b222799 900.000b0.139000.0000001259100000000156691100000014566911100001235679211.001335577821101133367786121141233677813436222236777.3674444466857.8366777688787a88979997772a 2l2l2j112i21.2h11.12j112e1b1.22c1e2.2a111e122112211.2a12222211121221222222122222222222
6|40a|UrBc>S zn1l1l1l4l8k19b1g19.11g14948g178991111b127999 zzzzzzf zzzp1l2l2l2.2h2122h1222
6|40a|UrBc>G zw1j00ze4b11b1a1.9.143g19.12g339131.0b1121298b1c13799 9.000e003901000a0.012591100c00568911000a003578911000a1235789110.0012335789110001333367851110222233668.1113233245678.2565555566756.7644456666687.189987789862a 2l2k12j112i1112h1.2.2k12i1112c11d222a111e122.11b1a1122212a11.1211222222122.2222222
6|40a|UrCc>B zn1l2l2l4l6l9b1h9.11g12914g15798a11b236899 zzzzzzf zza2z2l2l2l2l2j2222a1e2222
6|40a|UrCc>S 1l1l1l1l1l1l2l3i0a8b1g19a3e0114917c0a114599.0d135899 zzzzzzf zzzzc2l2a1h22.2j22i222
6|40a|UrCc>G z.1zzn2j1.8a13h9113b1d1913b12.11225981.1.10b1289 9.000000a001191100d013581100.0a0133691100b0.35679110.00001356791110001123677911100144466777111113355666711122223356677.1551454556677.6616765766674.1688977899871. 2l2l2l2k12k12j122e1a11112h12a2h111.2a1d2b2222a12222.2222222221.1222222
6|40a|UrHc>C zza2l3l3l4l8l9a1g119.4h1598b1a1113799 zzzzzzf zzo2l1l2l2l2l2.2i222e1b222
6|40a|UrHc>B zzo1l3l7l8k29j229.4a0c2245981111a1126899 zzzzzzf zzzb1l2l2k12j1.2j1122i222
6|40a|UrHc>S zzzb3l4l8l9a1h3925f133498d0.178999 zzzzzzf zzzzc2l2k12.1g2a22g11222
6|40a|UrHc>G zzzp1f0.1b7a21a1e91221g391411c1.24298e1b289 90000.0d1491000000.0015691100c01477911000a0145779110a00034577911c024457791100.1333457781.0113323357721112222345677.1163333667776.4533555568647.1888856699971. 2k12j1.2i1112h11122j1.2j112l2d1b11212b1b1b112.11.11.1111222.2.111a22212221222a1222222
6|40b|ScGr>S 7l7l4h0b3g1c7l9e0d09d0e09c1f090022e0.09.18g00959c0.00022992101010.11687 1j0.2i0a5h0a16g0a162f1b37e17b178a10017b1288.24228c2899.8977a1137999.9811125589999.4.77889999977a7898989988312 m1l2l2l2l2k12d1e12c2d11221122e1222222d112222221.111222222222222222222222
6|40b|Sr>G 6i1303h14005h4b4f11.0a7d121.10a9a0.12.00.0a8.1121.1e6.00a10.1c9c101e9a3.100e91820h9900.1d1587 3j116h01264g1226850e161489200.0.0181168901111119013799126333911338993888892564899909999576899999.9968789999999.8179999999999a9998999998412 2l2k12k12g1a112f1b122e2b1222.1a12c222211122c12222222211.1222222222111222222222222222222222222222222222222
6|40b|Br>S 2l4l7l8l9f1d9e2e9d2f9c3f29a02e0269.17e1255949d014576892215011012895 zza0l0y0d1f1b16e122.452e1344.4e0124231a0116789871.4 m1l1l2l2l2l2l2l2b1g121.2f122222f122222b1.12222222
6|40b|Br>G 6i01.8i2a9f0.2b9e0.4b09d0.2c09b0a2b0a9c01e29c00b0123911110b112129.171.0111114296912100.12316995251011.16999 3l1k00j010g0.014g1a136f10.0166a00005.0.1264.011180.011256.36680.0112687.8820111237857.3.22377887683a4748988983b 1l2l2l2k12j1.2l2k12c1f22a12e1122222d11222222b11212222221222222222222
6|40b|BrSc>G 2l2l3k16j1.9k29j119d2d239c1d1239b4e2319218.0c11119.9a111112111996667333788999 7k17j2460h1443h1247i1375h02357h12354.0b1c2345a114b122357.2611122344578.8.11455566788a2232566211b 2l2l2l2k12j122j222l2k22b2f212.12f122222a11.122222221222212222222
6|40b|Cr>B z.0l1l2l1l1l2c2g6a13g08021e01009.3a111113b7721245310b55 zza1l2l7l7c1f23a15f371258e0289.86e1389922.113147899944 zzzb1l2l2b1h2.12g12222g22222b1a1122222
6|40b|Cr>S 1l1i0a1l3l4l5l8d2f9c1g9b2f149002e12449180.111122535991244113111585 zzo0l1zc1f13a16f134.51f1364d0013788414 zzzb2l2l2k12a1h12.2g12222f122222
6|40b|Cr>G 0h0.1.2i1a6h10.05e0.1c3a0c1d8d01b0.09b0.2b0.119a002e009000100c0129012111222214291711111214111992421000001699 7l6j012j122h00136i1131i113e0c112b0.1b00116.0117.0a11566.357000.114757.7200113465888a54678999983a m1l1l1l1k12l2l2k12b1g12.12e1122222e12222221112122222222
6|40b|CrSc>G 0l2l2l5l7k19j119k29j119b4g19a6g239.9b1b1342993233243346899 9l7j117i13340g2233200e12355.0e112345i2354e11111345.0a1.11112355a121212222654.7.11434444547a24345466531a 2l2l2k12l2j122j222l2j212i1a2a2f111222g2212221.1222222222
6|40b|CrBc>S zn2l4l5l9l9k19j139a1f1579.8f188899b3b448999 zzzzzzf zzzb2l2l2l2k12.2g12122b1d2222
6|40b|CrBc>G m0l1l4l2l2l8k19k39b2f149a1f1249.8e13652994323.11222899 9l9l8i0135i1247i1247i1561i255i1243c1c01142a161111111143.7111234441147a12446665771a 2l2l2l2l2k12j122k12k22b1f1.2a2i222b11b222221.21221122222
6|40b|Hr>C zn1l1l1l1l2l2a12h4.11i702c11122a751114112c55 zzzb1l5l7b1g45.27g78277f159924b0123899944 zzzzc2l2a1g11212g12222b1b122222
6|40b|Hr>B zn0l1l1l1l1l5a13g16.21f1a913b111131a8711212131b55 zza1l1l6k18k24b1e0163127e0379.76e1279912.113124799944 zzzb1l1l2k12a1g11212g22222e1122222
6|40b|Hr>S m1l1l1l2l2l2l8b01g9b1f019a3f214928111111.3442992245002311486 zzzb1zl1b2g23.10g247d0000278513 zza1zm2l2l2k12.2g11222a1d12222
6|40b|Hr>G 0j1.0i1a1h1b1g1c3j0.5e0d18c02e19c2e119b1f11900100a0011339.70111111121.9913130000a279 6l6k04i0114i0124i0123j111i010i0111a0.1b001246.127.000012345.72.0111126789a446588899972. 1l1zl11l1l2l2l2k12a2g11222g12222.111111122222
6|40b|HrSc>G z.1l2l3l4l8l9l9k19a4f1219.7b11b252993313.11.15799 9k09k18.0g12470h1256i2445h1245100d111245h11245c1b111244b2a11113225.5111112333537a23534436742a 2l2l2k22k12j122j222k12l2l2k22.2d2a12222122122a22222
6|40b|HrBc>S zn1l1l2l4l8k19k19a1g169.8f136899a11112378999 zzzzzzf zzzb2l2l2l2k12.2i222g12222
6|40b|HrBc>G m0z2z2l2l8k19j149a2f1359.7c0b356991123111133799 9l9j119i0127h01149h01347h01347h12341h1233g0.1221b1b1112122.31b22334423a46654676562a 2l2l2l2l2k12l2l2l2k12a1g122.2g222221122121222222
6|40b|HrCc>B zn1l2l2l2l5l9k19a1g129.3g11398.111.11125899 zzzzzzf zzzp2l2l2l2l22i222
6|40b|HrCc>S m0l0l1l1l1l2l5k18k29j229.6g333982233b157999 zzzzzzf zzzb1l2l2l2l2.1h1.221112d2222
6|40b|HrCc>G z.0l2l2l3l5l8l9i0.29a2g239.2g14398211121.235699 9k19j019i1227h01227g001226i1224f0a1221e0.01122d00.011122b10a0111133.06a112222225.112222665443a 2l2l1l2l2j1.2l2l2j1.2i1a2a1d1a222.2c2c12222c21.12222
6|40b|Ur>H zzzb1l1l3a01h2.13h1621b11.111a65a11.121b55 zzzp4l6k27a4g54358g48934b1a1389944 zzzzc2l2k12.2h2222g22222
6|40b|Ur>C zn1l1l1l1l1l1a11h4.12h0811.01111122a85.1111121b55 zzzb1l1k07k35.15f166168e1158914a11.12699944 zzzzc2l2a1g1.212g11222f122222
6|40b|Ur>B z.0l1l1l1l1l1l2a12g06.12i912a0.11121a8522111110b55 zzo1l2l5j017b1f143.16f266.57f2689140.12.25799944 zzzzc2l2a1g11212g12222b1a1122222
6|40b|Ur>S z.1l1l1l1l1d0f1l8a01g19a2g1191611111111411991122122131179 zzzb1l2l0k0k01.02g156h13882. zzzp1l2l2l2.2h1122g12222
6|40b|Ur>G 0l0l2h1b2g1c1l3k02l7c1a1001219a12c0.1119.02e11129141111223200.98211100.01.179 5l5k03k03i0115i0113i0114i0111g00112.0a1b000126.016.001111376.6501111112789.1465688888982. zn1l1zm1l2k12a1g11212g112221b111122222
6|40b|UrSc>G m2l1l1j114l6l7i0.19j119i1119i1a908f112199a22a2232489 8l6l7j1370h223500e111353h12452h1444e11222434.0d1112334b11111112344.4b122243336a223412455651. 2l2l2l2j222j222j212i1222h21.12k12i11.2.2f1.2222a22a2222222
6|40b|UrBc>S zn1l1l1l3l7l9j229a1g229.6g23398a11b224899 zzzzzzf zzzb1l2l2j122j1.2.2h1.22f1.1222
6|40b|UrBc>G z.0k11l2l2l2l6j1.9j129i1239.2g134984243111.25389 9l9k19i1138i1337i2347h12347g012343h1223d0c1121b1c111232.360.122133433.1133422234461. 2l2l2k12l2l1k1m2l2l2j1.2.1f1a122222211a22222
6|40b|UrCc>B zza1l1l1l2l8l9a0h29.2h2597.111a1124899 zzzzzzf zzzp1l2l2k22.1i222.2c1a2222
6|40b|UrCc>S zn1l1l3l3l3l8l9k19.2h26980a3c16899 zzzzzzf zzo1zm2l2l2k122b2e222
6|40b|UrCc>G m1z0y12l2l3k18k29a1g119.2h12963315b153289 9k18j129i1249i1249i1237f0.01447g013446d0b13441h1342b1e1333.061.112244346.3.12236663671. 2l2l2k12l2k22k12k12j1.2l2l2.2f2.2222b2.1.122222
6|40b|UrHc>C zzo2l3l3l6l9k19.1i197h5899 zzzzzzf zzzzc2l2l2l22h2222
6|40b|UrHc>B zza1l2l2l2l7l9l9.1i197g45589 zzzzzzf zzzzq2l2l22g22222
6|40b|UrHc>S 0zm1l1l1l1l1l8l9l9.3h1498.111.11228999 zzzzzzf zzzzc2l2l2.1j22f1.2222
6|40b|UrHc>G zza0l1l2l3l5k19j119.1h3298.13411b1389 9k19j129i13390h1349i1348h11347g111346f0111344h1133b1a0.0.1123a6.11.1123335.1332113356561. 2l2l2l2k12k12l2j1.2l2l2l2.1f1.1122g1.222
6|40c|ScGrSr>G 9l9l9l9l9l9l9l9l9k19a1h3925g13388i485 y11j111h211120g11112f2a1244.1a113b1268.11344b12488.2688111333387.8982333444896.7435777789866112556679999514 2l2l2l2l2l2l2j122a1g222.122f222222.1d22222211222.2222222d12222222
6|40c|SrGr>S 8l8l9l9g1c9l8l8k28l90j19l9.4j8811.3e285 0j0k2.1i2.14g15.125f13a1351d16b1351b118b11331.1248a111389.7789122256998.9994444789999.9567788899999118896999999714 2l2l1l2g1b12j112l2d1f2c1e2121122a1a12222222c122222222.1.22.22222222222222222222
6|40c|BrGr>B 1l3l3l4l2l5l5l6l7a1i9111g0.936g02189b1e385 2l4l6j125g0.1147i1144e0b1144d2c1143a0.5d24621218c11578.6581112336899.63344455589781.9998999999614 m1l2l2l2k12l2l2c1e122.1.2e1222112e122222211a1222222222222222222222
6|40c|BrScGr>B 1l2l5l5l7l7l8l9l9b1g19a7f113939f1136991111a2368999 zzzzzzf z.1l2l2l2l2l2l2l2a2h22.2h2222g22222
6|40c|BrSr>G zn2l4l6l6l9l9l9a2g12918g34899.111c48999 zzzzzzf zza2l1l2l2l2l2l2.2h1222h2222
6|40c|BrSr>B 1z2l3l2l6l6l8l9b1h9a1g00936g1.28922111.2b585 1l3l7j136i1157i1153i1153i1151c2d245a117d1468.468b1224789.63112445568971.7788797999414 z.1l2l1l2l2l2l2b2g12a2g12222f1222222222112222222
6|40c|CrGr>C z.1l5l4l3l2l5l6l8.2j8.2d110b78111100c275 1l1l1l3l4l4k16j124i1233.114.111112471238111111248918712445457999214546577899724 zn2l2l1l2l2l2l21.2g22222e11222221a1.11222222
6|40c|CrScGr>C m1l2l2l2l3l7l9l9l9a1h29.7h1499b1112346999 zzzzzzf zzzb2l2l2l2l2.2j22f222222
6|40c|CrSr>G zn1l1l1l3l3l8l9k19.5h1598g11799 zzzzzzf zn1zz.2l2l2l2.2i222i222
6|40c|CrSr>C m1l1l2l3l2l1l3l8l9.1i1913f121188.111e175 0zm3k15k16k18j136i1341b3d1266a18.111113588.7611222246688113234467899824 zza1l1l2l2l2k12a2g22222g22222e1222222
6|40c|CrBcGr>C 1l1l1l4l5l6l8l9k19k19a1h19.7h24991122111236899 zzzzzzf zn2l2l2l2l2l2l2l2.2j22a2f222
6|40c|CrBcSr>G zn1l1l1l2l6l8i1119a1f1119.2g113971111111225889 zzzzzzf zzzp2l2l2l2l22h2222
6|40c|CrBcSr>C 1l1l1l1l1l5l7l8l9l9a1i9.7i199b1b116899 zzzzzzf zzo1l2l2l2l2l2.2j22h2222
6|40c|CrBr>S m0l0zz.1l1l7l9.0j904h1298.111d5899 zzzzzzf zzzzc2l2l2.1i222a1f222
6|40c|CrBr>G zza1l1l2l2l8l9k19.5h16981111a0a2899 zzzzzzf zzzzc2l2l2k122i222
6|40c|CrBr>C z.1l3l1l6l3l4j127b2f019.21.1a1d914a13113100398a02b0a279 7l7k16j135j237i1232i1235i1225g112442b3a1124577.2281.12666899.7522136757996.1889799999972. 1zl11l2l2l1l2l2k12a2f122222c111.122221221221122222
6|40c|HrGr>H zza1l2l3l3l7l9k1911f1b87111c10.165 z.1l2j013k12k14k14i1242b1d1268.127.111113488.5812223335899122458433499834 zzzb1z2j122a1g12212f112222a12b122222
6|40c|HrScGr>H 1j1.1i1a1h1b3g1c3k15j116j118i1119g111119a1c1111119.2a111111112981124111112689 zzzzzzf 1zz.2l2l2l2l2l2l2f21c22i122
6|40c|HrSr>G z.1l1l1l1l1l1l3l8l9.2i397b1d2689 zzzzzzf zzzzq2l2k122i222
6|40c|HrSr>H zn1l1l1l2l2l6l9l9.1j87b1e175 m1y01l2l2l4j125i1263b1d1278b7b1113479.48a112344899121233346799824 zzzzc2j122a2e1.122.2g22222c1.1122222
6|40c|HrBcGr>H 2l2l2l2l3l4l5l7l9k19a1g129.5g124981133111113699 zzzzzzf zzo2l2l2l2l2l2.1j22b2e222
6|40c|HrBcSr>G 1l2l2l2l2l2k12j116j119j119j119.2h1197.112122222689 zzzzzzf zzzp2l2l2l2l22j22
6|40c|HrBcSr>H z.1l2l2l2l2l7l9l9k19.4g11298a12b123799 zzzzzzf zn2l1zm2l2l2l2.2i122b2d2222
6|40c|HrBr>S zza1l1l1l1l1l8l912h1298a11d2689 zzzzzzf zzzzq2l2l22i222
6|40c|HrBr>G zza1l1l1l2l5l9l9.3g11298h1799 zzzzzzf zzzp1z2l2l22i222
6|40c|HrBr>H z.1l2l1l5l5l3l4b2f108.12g0.902c12132a97.1a3a2a179 4l4l3k15j115j112j111j113i1255b1c122561116b1267889.6711111364699.2667857869982. zn1l1l1zm2b1h2a2e2212212e11222221222121122222
6|40c|HrCcGr>H m1l2l2l3l4l6l6l7l9l9.3j98c111122489 zzzzzzf zzzb2l2l2l2l2.2j22i222
6|40c|HrCcSr>G l1l12k22i1122i1122i1123i1123i1125c1111111128b11111112229.2.1111111222992222111223779 zzzzzzf zzzzq2k22l2l2
6|40c|HrCcSr>H 4l4l4l4l4l4l5l6l7l8l9.2i297b2.11113799 zzzzzzf 1l2l2z2zz.2l2l2l21i222
6|40c|HrCcBr>S 1k11j111i1111i1131i1231h11231h11231h11234g111237g111237.2.1111111133952222133334479 zzzzzzf y1z.2k22zza2l2l2e2a22.22
6|40c|HrCcBr>G 2l2l2j112j112j112j114j114c1c11114b1d11115a1.1111111128.3a222222345971223122555689 zzzzzzf zzzb2zz.2i22222g22.22
6|40c|HrCcBr>H zzo1l1l4l6l9l9.1h22984444b114589 zzzzzzf zzzzq2l2l222222e222
6|40c|HrCr>B zzzb1l1l3l8l912h1298a0c111489 zzzzzzf zzzzq2l2l22i222
6|40c|HrCr>S z.1l1l1l1l1l1l2l8l9.3e0b1980g1689 zzzzzzf z.2zzzo2l2.2j22i222
6|40c|HrCr>G zza0zm1l3l8l9.1h1197b1.11115799 zzzzzzf zzzzc2l2l2l22i222
6|40c|HrCr>H z.2l4l2k15l5j114k27b1g19a3c1b10913c211431.98c2a1a179 3l3k02i0133i1235i1232i1232i1233i1222g223650a4.111267778.1611224464589.1558847769982. zn1j112l2zm2l2a1e11.12.2c1.11.22221.12.1a22222
6|40c|UrGr>U z.1l1l2l4l4l2l2l8l9.11i86.121.1d55 zn2l4l2l3k15i1257h13551a3e1368.1711111112899134346235589944 zzzp2k12j122i1222.2g222221221a1222222
6|40c|UrScGr>U zzo1l3l3l6l9a1h3914h2498b1111113689 zzzzzzf zzzzq2l2l22i222
6|40c|UrSr>G z.1l1l1l1l1l1l2l8l9k1961111d1379 zzzzzzf zn1zz.1l2l2l2k1221a1e222
6|40c|UrSr>U zn1l3l3l2l3l4l8l9.1j96a1f165 z.1k1l11k21k22j113i1135i2561a1e1356.27e13789.32244113579834 zzzzc2k22j112.2g22222a11a1122222
6|40c|UrBcGr>U m1l1l1l1l1l1l2l7l9l9.1g12297a11111134589 zzzzzzf zzzzc2l2l2l22c2b22222
6|40c|UrBcSr>G z11j112h11112h11113h11114h11114h11114h11118a1c1111119.5a11111111196b1111111689 zzzzzzf zzzzq2l2.2j22j22
6|40c|UrBcSr>U 1l1l1l1l1l4l7l8k19k19j119.1h12971111c22799 zzzzzzf zzo2l2l2l2l2l2k122i222
6|40c|UrBr>S z.0l0zzn1l8l911i197b1.0b1489 zzzzzzf zzzzq2l2l22i222
6|40c|UrBr>G zn0l0zz.3l7l9.1h1397h1689 zzzzzzf zzzzc1l2l2k122i222
6|40c|UrBr>U m1l2l1l1l4l3l3c1g3b2d1b7a2d1c9221b133212.9721000011a179 2l1l2k03k17k13k14k15j116b1d12452a311.1113677a611121113659.2356765558982. zza2l2l2l1l2l2a1g1.2.2g11222.1.1.11122222
6|40c|UrCcGr>U m1l2l2l2l2l4l4l7l9j119.2h1197g11589 zzzzzzf zzzb1l2l2l2l2l22j22
6|40c|UrCcSr>G m1l1l3l3k13i1113h11113h11117h11118b11111111128.1a11111113594a23333333359 zzzzzzf zn2l2zz.2l2l2k22f22c2
6|40c|UrCcSr>U 1l2l2l3l3l3l3l4l7l9l9.2h1198b1b113489 zzzzzzf zzzp2z2l2l22j22
6|40c|UrCcBr>S m1l1i1121i1221g111221h11231f1111232d111111236b111111112361.1111111112391211111122224941222.23335669 zzzzzzf zzza2k22z.2l2l2i22.2
6|40c|UrCcBr>G 3l3j113h11113g211123h11123h11123f1111125f1111125h11126a1e12349.111111112234991136444444499 zzzzzzf 2l2zzza2l2l2l2k222a222a22b2
6|40c|UrCcBr>U zn1l1l1l2l5k16k19k19.1d11111196g24479 zzzzzzf zzzzc2l2l2l2j212
6|40c|UrCr>B zzzzc1l5l911h1197i189 zzzzzzf zzzzq2l2l22j22
6|40c|UrCr>S zzzp1l1l5l9.1i398h1589 zzzzzzf zzzzzd2l22j22
6|40c|UrCr>G zzo1l1l1l1l7l901c000c97111100b1379 zzzzzzf zzzzq2l2l22i122
6|40c|UrCr>U m1l1l1l1l4l5l2l5l5.11d1c921.11.122121.9711.01.131.169 3l1k01k12j125j122j122j124j124b1c112234a3a11114666.1711111223479.2126747648983. zzzzc2l2a1g1.2.2g11222a1a11122222
6|40c|UrHcGr>U m1l3l3l3l3l3l3l6l8l9.1i196g22689 zzzzzzf zza1l2l2zm2l2l2k22
6|40c|UrHcSr>G l22j122i1122i1122i1122i1122i1133i1136d111111138e11112249a11122223334991111112236889 zzzzzzf l2zzzzc2l2l2i1222
6|40c|UrHcSr>U m1l1l1l1l4l4l5l7l9l9.1h1196c111112369 zzzzzzf z.2zm2l2l2l2l2l2l22d2b2222
6|40c|UrHcBr>S 1l1j113i1333h11333h11333h12333g222333e111223361c1111223381c11112233811b11223333994444.12245669 zzzzzzf zz.2k22zza2l2h2b2.222g22
6|40c|UrHcBr>G 1l1l1j121i1121h11121f1111121g111123d111111124c1111111128c11111111391411111111235962233222222469 zzzzzzf zz.2l2zza2k22.2i222e2d2
6|40c|UrHcBr>U zn1l2l2l2l2k16k19h11129.1f1112951111a1133589 zzzzzzf zzzzc2l2l2l2j222
6|40c|UrHcCr>B 2l2j112i1112h22222g222222f2222232e11122233h22233c1111222237a111222222237.211111122223941124112456669 zzzzzzf m2zi2k22j22p2zn2l2c2b222222
6|40c|UrHcCr>S 1l1j111i1114i1115i1115f1111115.1c1111122511b11111122511a111111122711.111111122271222222222222822444124444679 zzzzzzf zn2l2l2s1k2f1k22l2e1e2f22b22
6|40c|UrHcCr>G y111i1111i1121i1121i1121h11121f1112221b1.111112226a3b22222228.411111222222992244111124579 zzzzzzf zzzzt2i2.2j2k12
6|40c|UrHcCr>U zn1l2l3l3l4l6l9j119.1h1295g11159 zzzzzzf zzzp1l2l2l2l2l2
6|40c|UrHr>C zzzzc1l3l8.1j97i389 zzzzzzf zzzzq1l2l22j22
6|40c|UrHr>B zzzzc1l3l811i197i189 zzzzzzf zzzzzd2l22j22
6|40c|UrHr>S zza1l1l2l2l2l4l8k196a11e489 zzzzzzf zzzb2z1l2l2l22i122
6|40c|UrHr>G zzzzc1l7l9.2j97h3389 zzzzzzf zzzzq2l2l22h2222
6|40c|UrHr>U m2l1k1l10l5k15l4k14l8a1d11111922d22142.9811a1.111.179 3l2l3j113j227i1133j122i1233i1124h12461a1c112556a6a121112238.11247454459820 zz.11k11z1l1l2i1.12.2h1222b11c2222
6|40d|ScGrSr>G zzzzzzf z.1l5l9l9l9l9k29a12e1459115e1255928e1277799e1488999 zza2l2l2l2l2k22j22222g22222f222222
6|40d|SrGr>S 4l4l6l9l9l9l9l9j119b1e1279.13e1255907d14322189.345235232795 zzzu1f1b26e112.336e2444.82b111257781.12326547672.4 1z1l2l2l2l2l2l2k22a2f122212f122222a1.122222222
6|40d|BrGr>B z.1l4l8l9l9l9l9b1g19a5g12929g12789f126995 zzzzb1c1g2a03f134.1g14621.1113336773a4 zn1l2l2l2l2l2b1h2a2g12212g12222b1212222222
6|40d|BrScGr>B zn1l3l7l9l9l9l9a2h19.8h1599f137999 zzzzzzf zzo2l2l2l2l2l2.2i222h2222
6|40d|BrSr>G zza1l2l7l9l9l9a1i9.8h1699g15899 zzzzzzf zzzb1l2l2l2l2.2i222h2222
6|40d|BrSr>B zn1l5l8l9l9l9l9a3i918h2899g26999 zzzzg1g1b3h1k1i363b zzo2l2l2l2l2a1i2.2i222g22222
6|40d|CrGr>C zn1l1l4l8l9l9l9a1h19.7g23289g12585 zzzzg1k3g12a1g2351c0.13587414 zzo1l2l2l2l2a2h12.2h1122e2222222
6|40d|CrScGr>C zzo2l4l8l9l9a1i9.8h1299g16999 zzzzzzf zzzp2l2l2l2.2j22h2222
6|40d|CrSr>G zzo1l4l4l8l9l9.3i198h1689 zzzzzzf zzzb2l1l2l2l2.2j22i222
6|40d|CrSr>C zza2l2l6l9l9l9l9.6h1599h1697 zzzzt1h1a2g122h1683.2 zzzp2l2l2l2.2i222g12222
6|40d|CrBcGr>C zzzb2l7l9l9a1i9.5j98g12799 zzzzzzf zzzp2l2l2l2.2j22i222
6|40d|CrBcSr>G zzo1l3l4l7l9l9.1j97h1489 zzzzzzf zzzzc2l2l2l22i222
6|40d|CrBcSr>C zzzb1l7l9l9l9.2j98h2799 zzzzzzf zzzp2l2l2l2l22i222
6|40d|CrBr>S zn0zzn3l8l9.1i197h1589 zzzzzzf zzzzc1l2l2l22i222
6|40d|CrBr>G zzzb1l1l6l9l9.1i298h1689 zzzzzzf zzzzq2l2l22j22
6|40d|CrBr>C 2l2l2l3l5l5l7l9l9l9j139.1j97i176 zzzzp1a12f125.57f1689.2.123.14799823 zzzp2l2l2l2.2h1222g22222
6|40d|HrGr>H zn1l1l1l3l7l9l9k19.5h1288i485 zzzzt1h1a3g14511e1489514 zzzp2l2l2l2.2i222g22222
6|40d|HrScGr>H zzo3l4l7l9l9a1i9.6j98h3899 zzzzzzf zzzp2l2l2l2.2j22i222
6|40d|HrSr>G zzo1l2l3l6l9l9.1j97h1689 zzzzzzf zzzp1l2l2l2l22i222
6|40d|HrSr>H zza1l1l2l7l9l9l9.4j98i485 zzzzt1k3h22.1g17514 zzzp2l2l2l2.1j22h1222
6|40d|HrBcGr>H zzzb1l4l8l9l9.2i198h3799 zzzzzzf zzzzc2l2l2l22i222
6|40d|HrBcSr>G zzo1l3l6l8l9l9.1j99h1169 zzzzzzf zzzb2l2l2l2l2l22j22
6|40d|HrBcSr>H zzo1l2l6l9l9l9.1j97h2799 zzzzzzf zzzb1l2l2l2l2l22h2222
6|40d|HrBr>S zzo1l1l1l2l8l9k197e1112589 zzzzzzf zzzzc1l2l2l22i222
6|40d|HrBr>G zzo1l1l1l1l8k19.1i1971111c12689 zzzzzzf zzzzq2l2l222h222
6|40d|HrBr>H 1l1l2l2l2l2l2l6l8l9k29.3h0.981111e277 zzzzt1h2.14g178.1d11389722 z.1zzza2l2k12.2h1222g12222
6|40d|HrCcGr>H zzo1l2l4l8l9l9.1j97g13589 zzzzzzf zzzp1l2l2l2l22i222
6|40d|HrCcSr>G zzzb1l3l7l9l9.1i195f111359 zzzzzzf zzzp2l2l2l2l22k2
6|40d|HrCcSr>H zzzp1l8l9l9.1j97i489 zzzzzzf zzzzc2l2l2l22i222
6|40d|HrCcBr>S zzzb1l5l7l9l9l99h1579 zzzzzzf zzzp2l2l2l2l21j22
6|40d|HrCcBr>G zza1l1l1l1l6l9l9.1j96i379 zzzzzzf zzzzc2l2l2l22j22
6|40d|HrCcBr>H zzzp3l8l9l9.1j98h1799 zzzzzzf zzzzc2l2l2l22j22
6|40d|HrCr>B zzzp1l2l6l9.1j96i389 zzzzzzf zzzzzd2l21j22
6|40d|HrCr>S zzzzc1l7l9.1i297h2589 zzzzzzf zzzzq2l2k122i222
6|40d|HrCr>G zza1l1l1l1l1l6l9.1g11297f122589 zzzzzzf zzzzq2l2l22g1.222
6|40d|HrCr>H z.1l1l2l2l2l4l6l9l9.2h1197a12e168 z.1zzzr1h1.14g147.1.111224469831 zzzzq2l2.2i222f112222
6|40d|UrGr>U zzzp2l7l9l9.2j87i475 zzzzp0b1h1a3g12711a01011248524 zzzzc2l2k12.2h1222e1122222
6|40d|UrScGr>U zzo1l1l5l8l9l9.4i198g11799 zzzzzzf zzzp2l2l2l2.2j22i222
6|40d|UrSr>G zzzp1l3l8l9.1j97g12799 zzzzzzf zzzzc1l2l2l22i222
6|40d|UrSr>U zzzb1l3l8l9l9.2j78h1485 zzzzzf2i32h16514 zzzzc2l2l2l22h1222
6|40d|UrBcGr>U zzzb2l3l8l9l9l96h1589 zzzzzzf zzzb2l2l2l2l2l22i222
6|40d|UrBcSr>G zzzb1l1l4l8l9.1i395h1379 zzzzzzf zzzzq2l2l22i222
6|40d|UrBcSr>U zzzb1l4l8l9l9.1j97i289 zzzzzzf zzzp2l2l2l2l22j22
6|40d|UrBr>S zzzb1l2l3l7l9.1j97i279 zzzzzzf zzzp1z2l2l22j22
6|40d|UrBr>G zzzp1l2l6l9.1j97b2e389 zzzzzzf zzzzq2l2l22j22
6|40d|UrBr>U z.1l2l2l2l3l4l6l9k19.1h1187.123.1110.176 zzzzzc1a2h4711e1179823 zzzzc1l2l2j1222g12222
6|40d|UrCcGr>U zzzzc3l8l9.1j97h1389 zzzzzzf zzzzq2l2l22i222
6|40d|UrCcSr>G zn1l1l1l1l3l7l7l9.1j99e1111299 zzzzzzf zzzp1l2l2l2l2l2
6|40d|UrCcSr>U zzzp1l6l9l9.1j96i289 zzzzzzf zzzzq2l2l2k22
6|40d|UrCcBr>S zzzp3l3l7l9.1j99i259 zzzzzzf zzzzq2l2l2l2
6|40d|UrCcBr>G zzzb1l2l4l8l9j1199h1359 zzzzzzf zzzzc2l2l2l2l2
6|40d|UrCcBr>U zzzp2l7l9l9.1j97h1699 zzzzzzf zzzzc2l2l2l22i222
6|40d|UrCr>B zzzb1l1l1l4l8l96i179 zzzzzzf zzzzq2l2l22j22
6|40d|UrCr>S zzzzc3l8l9.1j95.111e389 zzzzzzf zzzzq2l2l2k22
6|40d|UrCr>G zzo2l2l2l2l4l8k196b1d1589 zzzzzzf zzzb2l1z2l2l22i222
6|40d|UrCr>U m2l2l2l2l2l2l2l5l9l9.1j97.111e167 zzzzzc1.02h27.111.1a1148832 zzzb1z1l2l2.2i222g12222
6|40d|UrHcGr>U zza1l1l3l3l5l9l9l99i159 zzzzzzf zzzzc2l2l2l2l2
6|40d|UrHcSr>G zza1l1l1l1l3l7l9.1j95h1359 zzzzzzf zzzzq2l2l2l2
6|40d|UrHcSr>U zzzp1l4l9l9l99i279 zzzzzzf zzzzc1l2l2l2k22
6|40d|UrHcBr>S 0zzza1l2l6l8l9l99i299 zzzzzzf zzzzc2l2l2l2l2
6|40d|UrHcBr>G zzzb1l2l6l9l9.1j99g11199 zzzzzzf zzzzc2l2l2l2k12
6|40d|UrHcBr>U zzzb1l1l4l8l9.1j97a11d1489 zzzzzzf zzzzq2l2l21i222
6|40d|UrHcCr>B zza1l1l1l1l3l6l9k199i359 zzzzzzf zzzzzd2l2l2
6|40d|UrHcCr>S zzzb1l3l5l7l9.1j95h2469 zzzzzzf zzzzzd2l2l2
6|40d|UrHcCr>G zzzb1l4l5l7l9.1j95g22369 zzzzzzf zzzp2l2l2l2l2k22
6|40d|UrHcCr>U zzzzc2l8l9.1j97h1179 zzzzzzf zzzzq2l2l22j22
6|40d|UrHr>C zzzb1l2l5l5l9.1i396h1369 zzzzzzf zzzzc2l2l2l22k2
6|40d|UrHr>B zzzb1l2l3l5l9l96i279 zzzzzzf zzzp2l2l2l2l22j22
6|40d|UrHr>S zzzzc1l4l8l961111e379 zzzzzzf zzzzq1l2l221h222
6|40d|UrHr>G 0zzzzb1l3l8l960h279 zzzzzzf 2zzzzp2l2l22i122
6|40d|UrHr>U 1l1l1l1l1l1l1l1l3l8l9.1j96a11e167 zzzb0l0j01k11b0f112.01g237.1a00a1147832 m1zzzzb2j122.2g22222b1c22222
6|100|>U 9l9l9h00.59g0.0379i0089i0649d0b00429c0b0007490025b0.10499449b002599999900634749999994449449999999 zzzzzzf zn1l1l1l2l2l2l2k12.1g11122f112222
6|100|>H 9j0.9i0209h00099g000199f0.001490c01b0489000.00a00014900014a00204993664a00024999449001066499999912774499999994499999999999 zzzzzzf z.1l1l1l2l2l2l2k12j112.1f111222e1112222
6|100|>C 9j019i12290g10499000c040059900.0a00.02499200a03.001999000006.00549990433400014999944490000449999999024444999999964499999999999999999999999 zzzzzzf 1l1l1l2l2l2l2l2k12j112a1f112212e1122222a11111122222
6|100|>B 9h0.109000d003549000c0060499400a000424999120.001400499930100280009999544149000499999889900249999999994488999999999499999999999999999999999999999999999999 zzzzzzf 2l2l2k12k12j112i1112i1112c1d12221111c1.2222112c111222222.1111122222221122122222222
6|100|>S 5.00d000004000c0003143000b00053565000000006146551100011701454500111570024355333567000356466656600136543755461255654356356547664346774656555345777660222225777777 4000000000003352200000000675642000000246434422000233353445321033223545474333423475644555432448643533343389863456244538744345643643452335653225343444654222339777774222222 2l2k12j112j112j122e1b1122d1c11221.111c112221122c112222222a1111222222211111222222222222222222222
6|100|Sc>G 5000222333356060012334445500811334445550008223444455001291255554401132924565531122229454442233323394443332223233942333313133369247333222157994943333325999994445246899999 zzzzzzf zzzzzzf
6|100|ScGr>S 0j000i0000h0000000e10021100a2.01.01311000a03a00112000003a00112410032a000210701330000011019224000100002392712111000547990011001279999 9j009i0049h225890.1d20246800.2a02.0348800b04000588720002600035875344570002378928866002348898.7753447799976.7274888999452a9988998720b 2l2l2j112j112j122e1b1122d1c1122b11d12221122d12222222b111222222211112222222222222222222222
6|100|ScGrSr>G i0000h00012f0000.2b0c00000a00c000000a20000000a00a3000000c0a30000000000001501220000000127212012001112.72.0022201c770010000c76 3h2.229i2229f2222239e222022292c222.222272a2222b2226a2222c222622222c2222422212222222262.25222222226923922222229999222227225999923 2l2k12k22j222j222e1c222d1d222c1e222.122d11222222.11.11222222211111222222222112.22222222
6|100|ScGrSrGr>S 9l9l9j025g0a225j229j025j005j026i0227a2e02237.2j792322220002297 y22k224j224i022i00224i0224h002230002.0a002222002.000002223222000200232892.22212222777.2 2l2k12k12j212j122j112k22j112j112i122212e11222221122111122222
6|100|Sr>G .0200b021232.000.111012240.011000122100.00000201210033.0120222100010101222200000051123210010100511111.00010050400000001000379000000000020190301010000223990345010.27999 90000b0022679430c0227599430b0228999942000022899669932222284998984322269899994876578998989948888899998994959999999899962.9999999999798.9698989999776a96549899720a 2j112i1222h12222g1122221e1.12222e2a12222.11112.11122222222211112222222221122222222222222222222222222222222222222222222222222
6|100|SrGr>S k1l1.1h1b4g0a104l3e1c103c10d1151a01c1.0.51117b1a23.7226a0101131.76701121122b994431742101599 9l9k08h2.125g2.0235i0246i0386d2c2374c2d2894222e27692223c20368922222222357999a22472578984a 2l2l2k12l2k12j112j122j222b2e2222.12e1222222b11122222222222222222222
6|100|SrGrSr>G k1w11i1.0b24i1.27b1a0b1224i12.5c2d2127i22372e22.2257.2a1.22a2.277777777621a6. 9k49j999h227490f2239752f0239721d200222750b02.0.23794.00222000228722269232.247762299244322977429744397799797222222223789939 1l1j212j112j222i1212j122i1122c1d12121.11.1b11222112a1.1.121221211121111222221222121222222
6|100|Br>S m3l0k03j127j023j258j279i1128.163e1458263b01115389322a32227648952999797779969 9l6l9l6k22j626k01j12d1d43210015e2541226c012461.67.0.22222351.4200.20222a3. 1l1l2l2l2l2l2k12j1.2k22a2f222222f122222.122111222222
6|100|Br>G 1j030i10011f10000101e01027200c10.01575001a00b0375000010b0037411220a010377600200001024479231011110256492213012101548981799120399999 80000b0001469341c00139983300a002499984200.004489727441001344484244421349449962434443944899625887798498962239979999897552.7689888897435.7786987898451.18200879600b 2l2j122i1222i1222i1222h11222d1b1122211112c112222222a11122222222111122222222222222222222222222222222222
6|100|BrGr>B a7g2b53f2.21.12e2.10h111.01.1f1.0.0i21.0j0.1b00e0a1100101a00.0.101101100001a51.1001000c5510a11d77 9k39j239i2399i4489i4999h12499h14989h149982223c149998437222334989948934434989999448999389999922 2l2j1.2k22k22j222j122j222j222i2222112e222222211.11222222222222122222222
6|100|BrGrBr>G 0000000000000020000000000022200000000002232000000000020220000000022002200022202222022002200222222220000222202003222022220200022000200002000000000200022000392226232222271 8c2222222a7j477j5.7j777j277j377i1.77j617j877h2998909f22896.1571237777728 21111f2221211111111222222111111222222221111112222222211112212222222211121222222221122222222222222212222222222221222222222222122222222222222222222222222222222222222
6|100|BrSc>G k1k1k1i1.3c1d1.2d1d03e4.10111f72311311111b9642521311b295481212b213989.312121146899.112541369999 9i0019h002490e0.1246900c0011458800a0001015788000.1130125885000137011278921335611125789.2574232558997.4516565779786.1.86778788531a988745863c 2l2l2l2k12k12e1c112d1c1122b12e12222221.1a112222221111a222222211222122222222222222222222
6|100|BrScGr>B zzzb2l6l9b1h9.16g11969g14799b1a1368999 zzzzzzf zzzp2l2l2a2i212i222h2222
6|100|BrSr>G zzzp1l6l9a1i9.8f112499a12222336999 zzzzzzf zzzzc2l2l2.2j22h1222
6|100|BrSr>B k2k13i1a1a1g1a0.1f11c1e1.2a0.1c1e00c1c1.0001110.1c00.000f00a5a1a0a00b55c1c0.57 9k69j289i3649i7449i5449i4449h15499h14999.133c174999449.22455499949954444449999444999349999942 2l2l2k12k12k12k12j122j222i1222a2f222222d112222221222.12222222
6|100|BrSrBr>S 2000000000000200000000000022200000000002220000000000220020000000020220200000002222002000220220220030022222222000220002220220003000222200000010202200000000292547352222273 z.7l9j397k77k77k86j2.7j166i8858.7f35997a13.317777726 2222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222
6|100|Cr>B 2l1l3l6k23i1.24j204d0d036c0d02671033e3.77323131.11033675311220525017952152237737779 7l7l5k13k26l5k45j363i7232.113e0922125b2002663246b0412498204232226226222. 1l1z2k12l2k12k12k12k12i122212c1a122222a1b1122222
6|100|Cr>S 2l1l3l5k15k95k03j425j116h10128115e2165921c1122776952299314697999 7l8l6k74k34j3.4i1036j024j133b1f371013c0.1334028a201322223.452003253020a 1l1l1l2l2l2l2l2l2k12j122.2g12222a11a1122222
6|100|Cr>G l0z00g0.0071i0451e0c152d0b0036100120c013240020b0013266320000111233392112011111315951777211177999 9.00g049100f1999210d019999300c0449928320a00113854831000122249847230014214496384232431234867543693344486733679434878766607872988888684.482227888220a 2l2j112i1122i1112i1122i1122i1122i1122b1d11222112c1112222221.111222222222222222222222
6|100|CrGr>C m0j100j0.0h1.000k00k00k0k000a00e0000.00e000.51000000000b5501000000b57 9l9j239j249i1249j449j649j449j449a22d14489.23e248943822223447999444689248899942 2l1j1.2l2k12l2l2l2l2k22a1f122212e1122222.1121.2222222
6|100|CrGrCr>G 0000000000000200000000000022000000000002202000000000222220000000022002200000002222222000020222220220002020022023200202200200022020222220222112022222222222172233222232254 6z3l7j277k77k67k77j3.7j127i21.80g1.2782f137745 2111111111112222221111111222222211111122222222111112222222222111222222222221122222222222112222222222222222222222222222222222222222222222222222222222222222222222222222222
6|100|CrSc>G m1l1h0k1a0n0e0e2b000f3a2.1a1d82435111b1.1954511211.0.2397912111.1.267992222323455999 9k18j2380f002369000b0001256900b00011267900b0001236770a00101123676.11120.12236811223111335488.3443455578976.2.54677789732a7777676544b 2l2l2k22j1.2j112j112k12c1f22.2.1b1b122222a1a1122222212.11222222221222222222222
6|100|CrScGr>C zza1l1l2l2l7b1h9.13i918a11111111399e1117899 zzzzzzf zzzzc2l2a1i2.2j22h2222
6|100|CrSr>G zzzzc1l6l9.3d11222298b1c24589 zzzzzzf zzzzq2l2l22h1222
6|100|CrSr>C y2z.00l0k00k0k00b00f000.00f00.50.00.10.0000.55.00.1.00b57 4k34k74i1549i6649i3749j989j749i2449b1d44449.34e5499449.3224744999445444264999942 1l1l1l2l2l2l2l2l2k12j12212f122222b1a1122222
6|100|CrSrCr>S 2000000000000020000000000000200000000000000000000000002220000000000002200000002222022000220000022220002000000022200222200000002000222020000002022020020002292232222222253 3d22222g2g4l6k77k65k47k67j1.7l7i11.9j177f2377746 211111.111112222221111111222222211111122222221111112222222221111222222222211121222222221112222222222211222222222222222222222222222222222222222222222222222222222222222222
6|100|CrBc>S zzo1l3l3l8b1g49328f137969c112247999c111489999 zzzzzzf zzzb2z2k12a2h12.2e1.12222f122222
6|100|CrBc>G zzn1z.2j116b3d13279417e1175969.1a2a135699b42a223899 9l9i0159h0145900d011156900c00112549d001112569c010.1145670b200.1135630.14011221342.2522233343524.3.44775887643a99957997761a 2l2l2l2l2j1.2l2l2l2b1e2.22112g22222a1.1121222222222222222222
6|100|CrBcGr>C zzzzc1l8a2i9.6e1222298c113344689 zzzzzzf zzzzq2l2.2j22e2221222
6|100|CrBcSr>G zzzp1l5l9k19.3e1111297b1c14799 zzzzzzf zzzzq2l2l21h2222
6|100|CrBcSr>C zzzp1l4l8a1h19.6e1122299f133699 zzzzzzf zzzzq2l2.2j22i222
6|100|CrBr>S zzzp1l1l6l9.3d11123498d11116899 zzzzzzf zzzzq2l2.1i222i222
6|100|CrBr>G zzzzc1l5k19.5d11123798c111123899 zzzzzzf zzzzq2l2.2h1222i222
6|100|CrBr>C y2n1j162k13j124k24j1.6j127a2f252725e1124398a1b1267799 9l8l8j158i1.27j336j325j525j333i4322a2f247224.11.1323756.1.134.136322a 2l1l1l2l2l2l2l2l2k12j222.2g22222e1122222
6|100|CrBrCr>B 0i0002h00202g00.000g0a0g0e2d0k0g0b00e2020002.0b002.200200000000000222222222020072222222002a3. 9j227j247h21449i1499i2497i2499i4499h34247a22.0a12449722222212.499996722222229799272777224979969 2l2j1.2j1.2j122k22k12k22j1.2a21f122.22f22222222221222122222222112122222
6|100|Hr>C 2l2l1l2k24j136j193k34k06a01f037132e1626722.20.1342227851121342277779 2l2l3l2l5l3l6l5j583j162.12f023227f227214322303422222. zza2l1l2l2l2k12l2.1h2222g22222
6|100|Hr>B 2k10l2j161k22j223j324j164h110031.22e1105321b1.15043821.2211115430952201010357979 7l8l7l8k27j126j065j3.5j896i3394143f456128b64634569.42233434642.2. 1zm1l2l2l2l2k12k12j112.2g12222g22222
6|100|Hr>S m0l0k14k42j034j004j153k16i0125a1e0112934d002845950193.10288399 6l4l8k34k07k45k15j0.6i0.13i1224a1f137015c0002154.401040037116a z.1z1l2l2l2l2l2k12.2g11222a1c122222
6|100|Hr>G l0z0j007j156j1140i037j0303a1e01146110b00011237300000110133495089810a98999 9.00h3900g049900f04999200d034929210d013439100b00128859110002011496292100311014369635340111448853339213444887626942443898665.49101899901b 2l2k12j112j112j112j112i1122j112i1112a1f122212d111222221222122222222
6|100|HrGr>H 0l0j0.0l0k00z0k00l0k00i000500e0000055.00.0.000a55 9k19j164j499i6639i2999j749j449j989h27649a2f449429.1.1.334999444449134499944 1l1l1l1k11l2l2l2l2k12k22.2g12222b1c22222
6|100|HrGrHr>G 2000000000000220000000000022200000000002202000000000202220000000022002200000002220022000020220220220022020022202202002200220020000222222220000022220022000042565220062203 m3l2l4k72k67k57k75j2.7k19l9k895g17796 2222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222
6|100|HrSc>G zy0i0c11e1e0d2k1a1.1b2.31101211022176262a10111.2966.1a01.1.37992211113213699 9k09.0h1390e0a2339.0e01246900d0.124680b000.013669c0.111156690.112111226667.11611122434621532343445677.3365666687862a55786867863a 2l2l2j1.2i1112k12l2d1c1112i11.2b1h21122d1a22221.1a121122222222122222222
6|100|HrScGr>H zzzb1l3l5l9a1i9.6f113498a11111224799 zzzzzzf zzzp2l2l2l2.2i222h2222
6|100|HrSr>G zzzzq1l6.2j971111c11489 zzzzzzf zzzzzd2l22.2g222
6|100|HrSr>H zzo0l0zl00i00.5.0f000.55e000a55 4k14k44j284i2384j989j799j989i1889h16749a1f6494.9d237999442664.16499944 zn1z1l2l2l2l2k22.1g12222b1c12222
6|100|HrSrHr>S k2.2i2.02h2.020g2.0220f2a0220e2b0220d2c2222c2d0202b2e0002a0g200.2g22.182222222222231 2l2j224j223i0245i2233h02227h02236h022.7h02227f0.222290c00.222278h47768 1j1.1i11.1h1.122g1a122f1b122e1c112d1c1222c1e122b1f222a2f2222.2e12222222222222222222
6|100|HrBc>S 0zzn1l1l1l3k18214f117958c1223358992333122368999 zzzzzzf zzzzq2k12.2f1.2222.1d121222
6|100|HrBc>G z0z1m1y1k112b1a0a21238243a12111.259381122112.22699b0d2899 9k09i00190h136900e0114690d0.013668.0b000.136690b000.114669.00.100a14667.01300111234411251121334864.5123346679773a88899999971a 2l2l2k12l2k12j112j112j112i1222.12b1a1222222b12122122222112222222222
6|100|HrBcGr>H zzzp1l2l7a1i9.4b1111111198e2226899 zzzzzzf zzzzq1l2l22i222
6|100|HrBcSr>G zzzzc1l8l9.2d11111197g11379 zzzzzzf zzzzq2l2l22k2
6|100|HrBcSr>H zzzp1l3l8a1i915g11198b1b114689 zzzzzzf zzzzq2l2.2j22i222
6|100|HrBr>S zzzp1l1l1l8.1f111398d11115799 zzzzzzf zzzzzd2l22i222
6|100|HrBr>G zzzzq3l8.1g124970.11112223799 zzzzzzf zzzzq1l2l22e1b222
6|100|HrBr>H y1l1m2k1.1k12k02l4j116a1f111623f122196a3c155499 8l8k04k49i2229j348j537j437i1345i4333i338324b1.123778.3a24.143445a 2l1l1l2l2l2l2l2l2l2j122.1g22222g22222
6|100|HrBrHr>B 0000000000000020000000000000000000000000200000000000000000000000000000200000000000000000200000000000020002200000202002222220022001222020020002222222222222412222222220241 9c22222c7c2222b649b2222b1319b222b1.999a222c1a97a22f399.22g19922g3647i1677h5799947b2a66777583777537779758 211111b111121111111.11111121111a111112221111a11111122111.1111111222111111111112221.111111111222.111111112211221221111112212222111212212222222222222222222222222222222
6|100|HrCc>B m1l1l1l1l2l2l2l2b2h8133g36978a12222236899.122.11126999 zzzzzzf zzo1l1zc1h2a1h1222b121c222a1e2222
6|100|HrCc>S zzzzc1l8112g16968c2233468990f48999 zzzzzzf zzzzq2k1212e1a1122h2222
6|100|HrCc>G zzn1zn1h1a16115c1111239691a3114414399c01.211899 9k19h0.23900g125900f01469.0f134590f013569c0.0.113569c0000113568.00101112236531221121244545.1.33637744756a88899897881a 2l2l2l2k12k12k12l2l2j1.2.11e1122212a112111222222112221222222
6|100|HrCcGr>H zzzzc1l6l9.2g12298.222.11111689 zzzzzzf zzzzq2l2l22i222
6|100|HrCcSr>G zzzzc1l5l9k195h2589 zzzzzzf zzzzq2l2l22i222
6|100|HrCcSr>H zzzzc1l6l9.2g112982222c23389 zzzzzzf zzzzq2l2l222i22
6|100|HrCcBr>S zzzp1l1l3l8.1j96h1469 zzzzzzf zzzzzd2l22k2
6|100|HrCcBr>G zzzzc2l6l9.1i196.122a1111179 zzzzzzf zzzzq2l2l21a2g22
6|100|HrCcBr>H zn1l1l1l1l1l3l8i1119.3f122498a11.11124699 zzzzzzf zzzzq2l2k222i222
6|100|HrCr>B zzzp1l2l2l8.4i398d22222489 zzzzzzf zzzzc1z2l22d1.1.1222
6|100|HrCr>S zzzzq4l8.1d11111397e1112799 zzzzzzf zzzzq2l2l22i222
6|100|HrCr>G zzzzc2l4l8.1g11398c111113389 zzzzzzf zzzzq1l2l22j22
6|100|HrCr>H z1k2m41k21k24k32l6k37i231712g25597e1156599 7l7l4k35i1.17j227j115j217j123i2.22j232.2g244.2b2a12234a 2l1z1l1l2l2l2l2l2l2j1222g12222
6|100|HrCrHr>C m0j002j0.0j0.2l2z2l2l2.00h002222222222222460222000022.11 4l4j457j649j597j247j489i3147j647i1537.22e144492722222222277532222414477988 y1.2j1.2k22k12l2k22l2k12.1h1.2121211212122222.11d12222
6|100|Ur>H z.0l0k41l2l1k40l1l7a0g00521c0101124550102001016059 4l4l4l3l8l7k38l9l8k12a2f349426e1.37544015235338394. zza1l1l1l2l2l2l2j1222g11222
6|100|Ur>C 1l0l1l1k6l23j123l1k24k25.13f020621.1a032321455a150.4021759 2l3l3l3l9k66j2.6k78k35j324a0f079327e4028544003432297824. zza1l1l2l2l2l2j112j1222b1b112222
6|100|Ur>B 2l1l0k34k61k42l3k64i0502a21e0426.22e0200713a102442237652122121127499 7l3l8j145l8j147k46k15i4047i6123.13e1299236e127623442223228725a 1zm1l1l2l2l2k12l2j122.1g11222g22222
6|100|Ur>S 0l0l1l1j102k21j122j141k24i0004a1f012512e1349295.012a3143999 3l4l3k77j137j348j027j4.8j405i2645a0g37416e10507.40152.122560a zza1l1l2l2l2l2k12i11222g12222
6|100|Ur>G l0y001i0050i0120i0131h0014j0212a00d01142112c00022272000000011315950345001136789 9k1900h49900g499810f14949000d00437910d0014868100a0000478592000010004378723260010247857346101244377726931443488684.4465499886321. 2l2k12j112j112k12j112j112j112j112a1f112212f122222.111111222222
6|100|UrGr>U z.0l0k00l0l0k00l0k00i0005001e000055.0e0a55 9l4k98i3279i2144j668j569j658j449i0369i3684.4d1.3789442449.13479944 1zzn1l1z2l2k12i11222b1c12222
6|100|UrGrUr>G 2j002i0222h002220f00222200d0.2222220c0..0222220b2.002202220..20000220202..0.0000200220.0.0000020000.2.0022202222142222222242224 6k22j225.0g22.72g222572f22223722d002223722c02222.4122b22222.2.92b2222220.17b002.22222.92.2222222222485h6775 1j2.1i2111h2.112g2.11221e1.112221d2a112221c2c12221b2c112221a2d12222a2e12222.2b11122222222222222222222
6|100|UrSc>G m1l1zz01l2l1a11d1.115342211.111.11977121211.214599.21.3121a289 9k18i01280h124900f11459g01245900e0124480c001113457.0a10.1144668.013.1122356641161222344777.2242325565754a867846569971. 2l2l1k12j112j1.1l2l2i1112f1a2222a1c11.111222a1c2122222211222122222
6|100|UrScGr>U zzo1l1l1l3l4l8.2h24981111222225699 zzzzzzf zzzzq2l2k222h2222
6|100|UrSr>G zzzzq1l5.1j96d11111189 zzzzzzf zzzzzd2l2k22
6|100|UrSr>U m0l0l0k00k00k00k00j0.0j000i000500f000.55000.0.0000.55 4k24j594i2224i7644i4444i1444i1449i2449h24449a1f449414d114499442444114489944 zm1z.1l1k12l2l2k22.1g12222b1c12222
6|100|UrSrUr>S 2j2.2i2..2h2.022g2..222f2b022e2c222d0d0.2c2f22b2f222..2h20.2j082222222222282 2j2.3j226j227j257f2..0377e2b2267d2b02277c2c01327i2227h222290c00.2222891g47717 1j1.1i11.2h1.112g1a112f1c22e1c222i1.22c1e122b1f112a2f1212.2f2222222222222222222
6|100|UrBc>S zza1l1l3l3l3l8a1h3947d11135899a22c36999 zzzzzzf zzzb1l1l2l2k1212i222b1d2222
6|100|UrBc>G z1zz.0m2l1a11g14221a0b2135937.1113112122991221101.23899 9.0i1900h14900g1269g012369e0a12569f0.155690b00a125567c0111125568a020.011255551161111223442.5243333455667a66676889761a 2l2l2k12i1.12l2i1112h1b2j1.2k12l222c1.12.1222122.112222222
6|100|UrBcGr>U zzzp1l2l5l9.3c111111298b1c11689 zzzzzzf zzzzq2l2l22i222
6|100|UrBcSr>G z0k00zn1l1l1l4l8l990e111399 zzzzzzf zzzb2l1z2l2l2.2h222
6|100|UrBcSr>U zza1l1l1l1l1l5l9.1g11198c222222689 zzzzzzf zzzzq2l2l22i222
6|100|UrBr>S zzzzq1k17.1h1696i289 zzzzzzf zzzzzd2k12k22
6|100|UrBr>G zzzzq1l7.1f111397g11489 zzzzzzf zzzzzd2l21j22
6|100|UrBr>U zz12k121k32k41j1.3k35i4305111d1111275.1c1.46599 9l4l4j247i2229i1348j437j528i1356h11344i1344.3d11233724a24.134434a 1l1z1k11l2l2l2l2l2l2j1222g12222
6|100|UrBrUr>B 0000f0000000e00002000d000000000c000000000c0000000200b0000002000b2000000002b20000000000a00000.000000.000000002222.2222222222220322222222320.31 9.2g2.3622f2.757222d2.222922d2.2379922c222444972c2222442992b2222244497b22222.44449a2.222.244349a122222222229.7e11469671453216479968 2i1112h11111g11.112f11a122e11a11221c11a11112c11c1122b11e1.2a22f112.22f11.22211212222222222222222222222
6|100|UrCc>B zzzn0.1l3l6.12e0a19781111111112799a22222225899 zzzzzzf zzzzq1l222i222c1c1222
6|100|UrCc>S zzzzc3l8a1g12958b1111111699b2111136999 zzzzzzf zzzzq2l2.2j22h1222
6|100|UrCc>G zzzp0z4113g1295711.122142529911111.1.21699 9l9j119.0g1349h1145900c0a12459.0d1113459e0.113459c00.0.13459a0100.0113455.131111222444.2211234562637a67775578783a 2l2l2k12l2k12k12k12l2l2a1g1.222c1.12112221112112222222
6|100|UrCcGr>U zzzp1l1l3l9.1d11122296c111112799 zzzzzzf zzzzzd2l2j222
6|100|UrCcSr>G zzzzc2l4l9.1i199g12369 zzzzzzf zzzzzd2l2k22
6|100|UrCcSr>U zzzb1l1l2l6l9.1g12298f111389 zzzzzzf zzzzq2l2l22j22
6|100|UrCcBr>S zzzp1l3l6l9.1j961111c11169 zzzzzzf zzzzc2l2l2l22j12
6|100|UrCcBr>G zza1l1l1l1l1l2k18.1i196b2d1479 zzzzzzf zza1l2zzn2l21i222
6|100|UrCcBr>U zzzp1l1l5k18.3g12498a12c12489 zzzzzzf zzzzq2l2.1i122i222
6|100|UrCr>B zzzzc1l3l7.1j97b1d1689 zzzzzzf zzzzzd2l22i122
6|100|UrCr>S zzzzq4l6.1i297b1111111389 zzzzzzf zzzzzd2l22j22
6|100|UrCr>G zzzzc1l1l8.1i496c111111489 zzzzzzf zzzzzd2l2k22
6|100|UrCr>U y2z121j113k22j123l4i1117i2215.222e11375e1126697 9l4l4k44i2.26j136j337j526j335h12222i2234.2e1133624b2a22233.2 1l1z1k11l2l2k12l2l2l2j1222h2222
6|100|UrCrUr>C 0000000a000002000000.000000000000.000000000000.0000000020000000000002200000000000000000000000000020000000000000200202220222002000222222222202222222222220600222212322251 8222222a22a13222222.22a6492222a22a1537.222a2b2387.22.22b2127722222a22222892222a22222397.22a22222222722a22232223472a2222.217779.2f127939.532215377748 2.1g111111.1d11112111d11111211d11111211d111111221c1111112221b11.1.11112b11d11.2a11111.111112.22111111112122212111222222221122112122222
6|100|UrHc>C z.1l1l1l1l1l1l1l2111h184811111111124991111a1125899 zzzzzzf zn2l1zzza2.2j22h1222
6|100|UrHc>B zn1l1l1l1l1l1l5.11h196711111122226991137.11244799 zzzzzzf zn2z2zz.2l212g1.122a12c1.222
6|100|UrHc>S zzzp2l2l5a1h1928a11111146899.113b114899 zzzzzzf zzzp1z2l2.2h1222b2e222
6|100|UrHc>G zm1m0l1j1za2l2a1c0.1.11847.1231212.14990.1.2.2a1589 9k190i14900g24390g124490d0a12448f1112449e11112449d00.112447e11112447a2111233336711143324365875a666846689841. 2l2l2l2j112l2l2l2j1.2l2k22.2.11.1a112222a12b122222
6|100|UrHcGr>U zzzzq3l7.1j97c111111389 zzzzzzf zzzzq1l2l22i222
6|100|UrHcSr>G zzzp1l1l2l8k199d11111149 zzzzzzf zzzzzd2l2l2
6|100|UrHcSr>U zzzzc1l2l8.2h11981111.11112589 zzzzzzf zzzzzd2l22i222
6|100|UrHcBr>S zzzzc1l4l8.1h1294e2333379 zzzzzzf zzzzzd2l2g2b22
6|100|UrHcBr>G zzzzc1l5l7l941111111111149 zzzzzzf zzzzq1l2l2l2
6|100|UrHcBr>U zzzzc2l5k1911c1111111981111111114699 zzzzzzf zzzzq2l2l22h2222
6|100|UrHcCr>B zza1l1l2l3l3l4l6l99j99 zzzzzzf zzo1l2l2l2l2l2l2l2
6|100|UrHcCr>S zzzp1l4l7l9j1394b2b124569 zzzzzzf zzzzc2l2l2k22i2222
6|100|UrHcCr>G zzzzc3l7l9l99b2.11111589 zzzzzzf zzzzq2l2l2c2e222
6|100|UrHcCr>U zzzp1l1l3l7.3f111198b2a1122389 zzzzzzf zzzzzd2l22j22
6|100|UrHr>C zzzzc1l1l8.1c111111297c111111389 zzzzzzf zzzzzd2l21j22
6|100|UrHr>B zzzb0zm1l6.1j97a11c23489 zzzzzzf zzzzzd2l22h1222
6|100|UrHr>S zzzzc1l1l7.1j97d11112389 zzzzzzf zzzzzd2l22i122
6|100|UrHr>G zzzp1l2l2l5l961111a1122489 zzzzzzf zzzzc1l1l2l221h222
6|100|UrHr>U zm1l22j123k32k21k04k17i12.6.2h1275e1.26479 7l4l4k34i1.25j125j116j127j125j112j233h133724f12352. 1l1z1k22l2l1k12l2l2l2k222h2222
6|100|UrHrUr>H 2000000000000220000000000023200000000002222000002200222020002222222222202222222222222222222222222222222222222222222222222222222222222222222202222222222222412222222222241 y2.6l6k63l1l6k56l7l7j1.9.1i757.11d17758 2111111111121121111111112121211111111111112111111121112221111112111212211111211111122111111111111211111111111111211111111111112111111111111122222222222222222222222222222
6|100a|ScGr>S j11.1i0.0h101001a1d1.020.1a12a1.202020.2.112.1.0000101012b0001210221.1000010711211000000027112000000011291512001000223990012000056999 9j008a1e134490f1554980.2d30478920c0310429710b32.0349993421470004898733278002447892887833444899728874448999887.8476998999776a99879999430a 2l2l2k12k12k12j122d1c1122b11d12221222d12222222c11222222211112222222222222222222222
6|100a|Sr>G .010b2321122.000a10160220.210300321200a2006312220022.0202302000002022202202000021222200200000210000.000000202a0.0000000019c0d0a9.200.00.002.3990022c17799 90770b0066779947b000477992800.0063799992970056279977992454429499979722427979999787777997999997899999999999797999999999999809999999999999.9799999999796a99779999822a 2j112i1122h12222g2122221e1.112221c12.112222111112.11122222222211112222222221122222222222222222222222222222222222222222222222222
6|100a|Br>S 1l3l4k36i1423j427j018j175i43381310d403581601.1111143195053410442136958999746899999 8l6l5k33j026i2122j421d2c1324b14c036613329b1.036413391b43356804913233557863.41b253100.0. 1l1l2l2l2l2l2k12j112b1f122.12f122222c1111222221222112222222
6|100a|Br>G 31j3h11a03.0e00a0211.1a100.017100.1.01a11351120101c026201111c002701112b0012524001.000002223721.010100222292002011000214964799661277999 62441101245496944401012239996944111354999978342123499982899445439988648874348999997379888899999972988879999987475998999999777627899898997777.7997988999785.352003387220a 2j112i11221g12222g11222211d1.112221c111112222111112111122221112211111222222221111222222222112222222222222222222222222222222222222
6|100a|BrSc>G 0h1.1.1h00a1h1b20d1120b2.0a11130c2a1121100c3.12213.0d423425a1310a945231.21211.19637c21b597921.11222138992343132258999 90010a000112881110.00011589822100001158897421101145788974211125577889742113777788996422676466889954547477657899.5476786778898.3629999789994.2.78988777861a7656867741b 2k12i1.22i1122g1.1.22f1111122d11.112222a1111a112222.1122.1.11122222222111122222222122111222222221222222222222222222222222
6|100a|Cr>B 4l3l2k06j466k05j005j303c0d1017a22d11009114c1.152394201232123622850531777731969 5l6k67k93i2.13j644j494i2496c1d64821332d33990335c463476057.634132637714446822226803. 2l1l2l2l2l2k12k12k12j122a1f122212f122222a11.12222222
6|100a|Cr>S 2l0l3k04k43j003j056k14j104a10e0125122e120064111.11021217951569032367959 7l9l6j255i0.56j646i0603h10235j445.015e6324337c2152993580.223328782.4333.46763204. 1l1l1l2l2l2l2l2l2l2a1g12212g22222.122.11122222
6|100a|Cr>G 2j01b1e10a200f0b201d100007100c000001410011110000002200000000.0006.0222000.00030200000000000051000000000012070.02000000000751578200146899 715400001113689443000011149979431000144999743510136499928446112464998584352564449997744444444999939977794499996979999499999994899999999998792999799999999924842179985310. 2l2j122i1222i1222i1122h11222g1112221b1a1.112221112a11112222222111111222222211222222222222222222222222
6|100a|CrSc>G 1k0j0i1.0i00d3d102d1d10e2a121g112323a0d64533c2a119424.1.1a11259481121.111135993232.23126999 80000.00.0012690110.0000136691110.0.114778932110111447786321111333677883211134466788731125745577888114464445779933356555547788.5757677787874.5177678788864a6767976873b 2l2j1.2k12j122f1.12222h12222d1a11.112a1.2b11.222111211.1.1.22222211.2.2122222221221122222222222222222222
6|100a|CrBc>S zza1l2l4l6l9b1e1149.17f146969a112233389991255455558999 zzzzzzf zzzb1l2l2l2a2g11212c1.2a2222b122a22222
6|100a|CrBc>G zz11k11m1j1.1l71222e1249237e1143969.2a101313799b121.366999 90000d0114900000a00116790100b013677921100.11556779211001143567792110125235788821113644457788211374444678822257555666675.5524457887856.3.75788986862a9998789633b 2l2l2j2.2j112k22i1112f1a2222c11d112a12a11b2221221.112.122222211.12221222221222122222222
6|100a|Hr>C 3l3l2l4k22k52j402j302j407a1f1017.41f313713c2300137555222104332689 6l6l7k75l7k27j237k37j142b1e2132113f586236d07486244122234566731. 1z1l1l2l2l2l2l2l2j112.1g12222f112222
6|100a|Hr>B 4l3l3k05j124j404j101j604j026.122e1007332.1b1100572213142112717952522527351479 5l6l6j184k65k95j648j295j423a13d13492242c003494227b2553728204437722264852. 2l2l1l2l2k12l2k12l2k12j222.2f122222b1a1222222
6|100a|Hr>S m1l2k05j043j113j024j174i0116i2127.10e0123623b10301246851148101069979 9l8l7j284i0046j336j725i1615h00333b0e0522024e1376326b1115375314135124893002. 1l1l1l1l1l2l2l2l2l2j112.1g11222a11b122222
6|100a|Hr>G l0k00.0g0000101e00017.0g013420d0b0021d0b0017.00000b0014020010b0011053110000000122172011000100212951476000057789 90210000000123945100a0.03999441000000399984220.001549829442000124486574410126444997844223444499829444444444985979989444498894688944999987782798899989978704852399994221. 2l2j112i1122i1112i1122i1122i1122i1122.111d11222112b11112222221.111112222221222222222222
6|100a|HrSc>G k1i1.1k1k1k1c1m1d1c1a4.11d1c213311.1d18442b22a1149571a01222.12991.2210.314799 9000a00a0104900000000010469010.00.11157791110.01114578921100110347779211111212577882111333346678531235233467787424723456678714576675688885.4277788777987a78777996852a 2l2k12j112i1112i1222i2112e1d22c1.1.1111121112a111.1122222a1112222222221.12221222222122122222222
6|100a|HrBc>S zz.01l1l1l1j117b1f239224f223978a111112257990.0.222448999 zzzzzzf zzzza1.2j1222.2f122222a21b1.2222f1.2222
6|100a|HrBc>G zm11y1k0f0t3.112e1128422b1b133948c1a3343993.1.113115899 90000.000.00129110000b0177911000.0.1167781110.00114678911100.11346779111001133467891111124445778910134444457786125434445566612672245777655.5166677896656a69898868841a 2l2j112i2122h11.22j122f1b1.2e11a1112d1c11.2d1.1a1.22.12c21122.222.1.12122222222212222222222
6|100a|HrCc>B 1l1l1l2l2l2l2l2l5b2f128224d11114947c1111567991234222225899 zzzzzzf 2zz.2zz.2k12a2d1b12.2d1a21222a1112b2222
6|100a|HrCc>S zzo1l2l2j115j119a1f145958a11122467799b3b148999 zzzzzzf zzzzq2j22212f222.22g22222
6|100a|HrCc>G zzn3l12l2i0a1.111h2322c12212.848a0.1a1.2.99.0a12a26699 90000.0b00049011d0007891110c01678911100a0126789111.0001226759111.0112246777111012334567871111333335778811262333467787247344565566914167776887879a99998799733a 2l2j112i1122i1122k22j112e1a11212d1b211.2b1d21112.22.11.12b2222.21122.1122222122222222222
6|100a|Ur>H 2l1l1l0k52l5k11k11k12k05.10g10532f1014550212032145259 7l3l8l2l7k34k88j4.8k57j434.02f134426f148544014203335474. 1z1zm1l1l2l2l2l2j1222g12222
6|100a|Ur>C 4l2l2l4k12k24k12l2k05i1115.21f001633c11215.35513202.0136459 4l7l5k55j277k75i1.07j207i2644i0434.03e0398346c1.0349644014324336354. 1l1z1l2l1l2l2l2l2j112j1222g12222
6|100a|Ur>B 2l4l2l3k03j053j011j2.3i1206b1e1.07141f011713.1a1212637752322702426559 7l5l7k56k46j826i1788i0596i2443i5492123c1.0488236.100246236224442204257344. 1l1l2l1l2l2k12k12l2k12j122.1g12222f122222
6|100a|Ur>S 1l1l1k03j162j003k12j130j104j103a0e0101731.1a1112120651126110025999 8l7l8j236j017k46j767i0209i3235h01446a3d00538238c035387934122312977400. 1l1l1l1l2l2l2l2l2l2k12.1g11222b1a1.22222
6|100a|Ur>G l0z01i003j1221i0021h0012.00.1d012120000c012231001.00000121252001000110311951334101023579 90110b00001393310d01999440000000199984210.001349969452000004487784300023644997844211454449879445564544487874439444448776839844449987874794399988968804866589897642. 2l2j112i1122i1112i1122i1112i1112i1122i1122a1e1122212a111112222221112122222222
6|100a|UrSc>G zw1j1e2d11a11a1c11f2a11f1.3.212d1b7232b0a10.194721b11.14499.1.1242222489 900000.0a0.15901000b00166911000.00114679111000.11246791110001335667711100133546678111.232355777711125123357676133644444477724373444477788.5255666568855a758754777751. 2l2l2j112j112e11.111.2k12d2.1a1112b1c111122b1.1c11122121.11.12.2221211.11.12222221.22212222222
6|100a|UrBc>S zzo0l1l1l5l9.14e1111958e2226799.133.11336999 zzzzzzf zzzzc1l2a1i222e1b122a1e1222
6|100a|UrBc>G zzm01k1n1k13b2d11225122d11323936121.213245399b1132132899 9000000.0.00029000000.000157911000000014779210.0000134779210.00013347792100a124467892100122224678821013145556776113543444455543565554446565.6365576657546a88878678671a 2l2k12j112j112k22i1112j122g1.1122b11a11a222.111d122222221112222222222211222122222
6|100a|UrCc>B m0zl1k112j112j113j116.1h118112f133946c1111336982233112226799 zzzzzzf zzm121k1m2l2l2j122.1g221222.121.1a2222
6|100a|UrCc>S zzzb2l3l4k18.11g12967c111334899.111222237999 zzzzzzf zzzp2z2l212f11.222c11b2222
6|100a|UrCc>G zl0zj0zc13.111e1114122a1c113836a031a145398.1111.12.1799 900000e159110000a0015591100b0.1557911.00.011257891100.010235789110.011223578911001222236789110121222567761.141223355675216444445578614355535566546.198887876982a 2l2l2i1.12i1212j112j112i1.12i1212b1e1122a2e1222222e11222221222112122222
6|100a|UrHc>C zza0zm1l4a1i8.11g12957b1111122599.133112226899 zzzzzzf zzzzc2l2l212i222a1e2222
6|100a|UrHc>B 1l1l1l1k11k11k11k11k11j116a1g22947c1111236981123133356899 zzzzzzf 2zz22y1zn2j2.2.2i2221.21.12211222
6|100a|UrHc>S zzzzc1k17a1h1937b1111134899.145333334899 zzzzzzf zzzzq2l2.2b1d1222a121d122
6|100a|UrHc>G zz0i0b1x1k0.1.1.1h12311e1.2358.4a2.12a22598a13.13111689 900000d0049000.00b003591100c01345911000.0012356911000011245559110.0112445779110011113457791101111334667811231233346646256334443434318566465567664.1888676678831. 2l2k11l2k22l2i1112i22.2f1b122a1b1c2.2112a1c222222a121a1122222122112212222
6|100b|ScGr>S z1i0a1h0b1f11c0e11d0d2d1e3e10.21.12a11230.47115.11113c929.115222b699021.3211.2899 6j0.8k19h0.029g1a149f1b369d01a01689c16b1478911228a01279976877.1134599528842245769999.7.47747779993a97896788971a z.1l2l2l2k12k12c1d1122.112d12222222d12222222.1222222222222222222222222
6|100b|Sr>G i0021h24222.0e02220a2c20221023.02a0321.2000202401221.00.3.02222a022202422231311120106221.112200022900.222000.0a916200000d9922000c3799 9j239i22795g229990f25976940c23.3999750b223159969422229a127975225683333798937789332299977.9992779999999.8379999999999a77999999962a 2l2k12j122i1122i1222i1222d2c1222a112d12221222c112222222.11121222222212222222222222222222222222
6|100b|Br>S 1l0l2k04j176j098j078j079i12480010d12269236a00.0235598300112234564975889887799999 2l2l3l4l3l1l1x011a20e001.202e2124.05a222022435020b0.2200b 1l1l1l2k12k22k12k12j112j122.12f122222d11122222.222121222222
6|100b|Br>G k01j013i0033100e00149400c00.0249700b000.01365000001a011475101200000135361240000113423744122222242119414423331120199388912a97999 9k29j229i23580f2022.50e0.023020c00.002334000.22.002332422203000222463223900222257623382222235788.5821344688798a611.879902b 2l2k12j122j122j122j122j122b11d12221122d12222222b111222222211112222222222222222222222
6|100b|BrSc>G zzv1e4d1f7a114e1192647f159668d1.15695901a22a3559911a12.115999 8l9j119i1239h01239i1239i2335c01b14442a113a113435.1122.11123463.2313345545743.4.22554588644a6588779884b 1l2l2l1l2k12j1.2i11.2c1g2.112g22222c1a122222a111.1122222a11122222222
6|100b|Cr>B m0l2l5k37k63l7k25c1e117a11d01029223c0a4527331a10111257791274213277779 3l4l6l4k52l6j212j324j212b2f270223f247226d1257422.222423472222. z.1l1l2l2l2k12l2k22i122212f122222a11a1122222
6|100b|Cr>S 1l2l1k15k23k27j187k26k69j128.01f025925d101463961299662799999 2l2l2l2k26k22k02k23k0k021a1f022.24e00336.3.2a0022d zn1k12l2l2l2l2l2k12.2g22222a22b122222
6|100b|Cr>G z1k112j292j393j291i1292j282a11e2263a2e1211731a1.1122111962999773677779 9l9j029i1237i12.7i01.6i12.8h012.7c0c012170013c012636027a000126882680.111357888.3200022632222. 2l2l2k12k22k22k22k22k22j122a2f122212e1122222.122122222222
6|100b|CrSc>G zz1l1.1l4l1k131a2b1.12.18345c121a29661.1.121a1299c2a314579 8k18j138i1338h11248g111246d0.0.11344h11347c1b1112361.1211111112511232222212356.2344344236787a888926858542. 2l2l1j21m1l1l2j1.2l2b1.1e22.1211a11a12222.1e222222222211122222
6|100b|CrBc>S zzo1l1l4j118b1f119225g24968g34899b1.23389999 zzzzzzf zzzza1.2l2l212i222g22222
6|100b|CrBc>G zy1o1l1l1l7a12b1a1119424c1.21.2938c1231.12992a1122112899 9k19j119i1129i1239i2338h12338g112338h12232a12b111234.1151111111386.5112334345887a47876567871a 2l2l2l1l1l2j1.2l2l2l2a2g22222c1.1222222.2221.1222222
6|100b|Hr>C m0z1k55l2k44k43k04a1g017.11f010734c11.2114850312.14247779 2l3l4l3l3k16l5l6l5k32i124214g38514a14.0225222. zza1z2l2l2l2l2i11222g12222
6|100b|Hr>B zn2k63j122k43k54j114b0f027122e12227231.1.1211203960231111125799 4l3l4l2k26k27j4.6k15k45i1222a2f127225e13696.3b501337420. zza1l2l2l2l2l2k12.1g12222g22222
6|100b|Hr>S m1l0l2k22k47l7k16l7k27a1g12724b1.12127799.127.11297999 2l2l2l2k22l2l2l3l2k02j022.1g222c2b0002b zzo1l2l2l2l2l2j1122b1c12222
6|100b|Hr>G zm12j094j196j122j122j011i1016.10f103721d011422951599121189999 9l9k29j237j1.5j003i0227i1127j138i0233a3e0246228d113377.41b247810b 1l2l2l2k22k12l2l2l2l2k12.2g122221.22111222222
6|100b|HrSc>G y1l1zzb1l1g1a114a3c1211.19370.12111.11499.1d122389 8k18j128h01128h11238g111238f1111338h11337g112337b1a11222235.12b1112454.5211112445565a445666665761. 2l2l2l2l2l2l2j11k21m2i21.222c1.1121222.112.2.222222
6|100b|HrBc>S zzzzc3l8.22h1938a11111112799a22333344899 zzzzzzf zzzzc2l2l2.2a1f122c222222222
6|100b|HrBc>G zzzzc1j1.71.31f11958.1a121112299b4d3469 9k09l90i119j119j239h22339h12339g122338b1c122232111.111111224.1a1112245557a666323688653. 2l2l1l2l2k22j212i1a2l2l2l222d111.122221d122222
6|100b|HrCc>B zzzp1l4l8.23h1937g123991111.0.247899 zzzzzzf zzzzc2l2l2.2j22g12222
6|100b|HrCc>S zzzzc3l7a1i938a11111122499a11a1334899 zzzzzzf zzzzq2l2.2b1f22f21.222
6|100b|HrCc>G zzzzb11i1134.12e1222947.1.111.1213992213c13789 9k19j119j139h11239g111239h11239h11239h11228h11125a21111111155.2121222123455a345422358621. 2l2l1k12k12l2l2l1l2k22j222121f2.2221111b122222
6|100b|Ur>H zn3k41k33l3j113l4l7.11h05321b1.1322275.213.13214579 3l2l2l1l3j1.1k16l6l5k12j434.2f1227240.24.1123542. zzzb1l2l2l2l2k122h2222
6|100b|Ur>C m0l1l1k41k21l3k22l4k15a1g10622.1b12213155a13a1026779 3l3l2l3k43l5k26l7k15j114i1343.2f025844a12a126322. zzzb2l2l2l2l2j1222g12222
6|100b|Ur>B 1l0l1l1k43l2k33k31k04k07.12g11522d112224950213.11127799 3l1l3l3k46k47j2.6j2.8k25j042i1334.5f1275.4a13.1247220. zza1l1l2l2l2l2l2j1222g12222
6|100b|Ur>S m1zl91k22k24k21z4k17.2g223761134.11125859 2l2l2l2l3k25k25k28l9l5k32.2g22523f02314. zz.2l11k11l2l2l2l2k122g11222
6|100b|Ur>G 1.00h1100.0l0g110.0h91k21j12l81j133h1.111a1f1a7.1c1a111295.579111188999 7l8l9j1582i0.8k28j229j108j136i0238a0f144216e0238704c11331100. 1.22i2b2h2b2h21.2h22k12k12l2l2l2l2j1222a12c22222
6|100b|UrSc>G zn1l1zm1l1l3a5e11a837b1a01a198e0211269 8k18j128i2227i2227i2228g112228h12227h12337b1b1112336111111113224614212112333446.1123434425773. 2l2l1k12l2l1l2l2l2l2a2f222222f21.222e1.22222
6|100b|UrBc>S zzzzc1l8a1g11947b1111111499f222799 zzzzzzf zzzzq2l2.2j22i122
6|100b|UrBc>G zzzb1zk1.3a2b11a1148171.11121122798b133a22489 9k19k19k19i1149i1349i1348h11349h11349h11346.1a11111123312112112234562.1113422544751. 2l2l2l2l2l2l2k12l2l2e1c112.2c1c2222b222b2222
6|100b|UrCc>B zzzp2l4l6a1h2936h5698a11111111699 zzzzzzf zzzzc2l2l2.1h2222c2d222
6|100b|UrCc>S zzzp3l4l5k1933f111498.111c11799 zzzzzzf zzzp2l2l2l2k222i222
6|100b|UrCc>G zzzzc2a1i3j1.816f1.1297d1a11359 8l8k18j1280i128j128j228e00112228d0a222226a0d122226.11b1112222112.1111112325.2212654565764. 2l2l2l1l2l1k22i1k21.12l2l2.2i1221b221222222
6|100b|UrHc>C zzzb2l2l2l5.1i3933a11111114697e1111689 zzzzzzf zzzb2zm2k12j2222i222
6|100b|UrHc>B zzo1l1l1l2l5a1i916i198d11112789 zzzzzzf zzzzq2l2.1j22i222
6|100b|UrHc>S zzzzc1l2g00a1823a111111135981111111111589 zzzzzzf zzzzzd2k222c1d222
6|100b|UrHc>G zzzb1zm1.1g111544c111112399a11a1a1369 8l8j128j128i1228i1228h11227g012228f0.12228c0a1111228a100a1111124.211112323333a554415377763. 2l2l2l2l2j112k12l2l2l2l2.2d111a22222.1.21212222
6|100c|ScGrSr>G z.1l1zf1j12j43j34c12a12122.1111d7.211343221b96j59 6k17j247i1367g113788g123888e11138889d311148899a112114448899.2231135648987347235668999928715356778999.3999999999994. z.1l2k21j221i2222d1c2222c1d2222b2d22222a2b2.22222212a222222222222222222222222
6|100c|SrGr>S zl1i0b1g0k1k0f1c1d10.32112b10112243531.1.0.0121838313.131121499.13110.113899 9k39i0279h12379g212569f1113589d02a15899.10004a1268981110311225599634561122448775546112368987816124487688785a98688998861a 2l2k12j222j212f1a1222e2b1222h11222.1f2.2221112a11122222222a221222222221.222222222222222222222222
6|100c|BrGr>B zn0g1c2h1y1h1i133h314211b1c51422121211b97i269 9k19j239h12689g123887g123889e0.123889d1a1388991b2.1226899911151144678996547124554789948533545378999.2999999999973. 2l2l2k22j212k22j112i2222h12222b2a12212222122a122a222222.111a21222222222222222222
6|100c|BrScGr>B zzo1l3l6l9a11h9.26h3968g13699a11111136999 zzzzzzf zzzp2l2l2a2i222h1222h2222
6|100c|BrSr>G zzzzc3a11g18.14h2918g345991111233337999 zzzzzzf zzzzq2a1i2.2g11222e1a2222
6|100c|BrSr>B zn0g1c1f1d2e2b1a1d1e01c3g2.133h5122.0g814111221130a96j69 9k19i1229h22679g122678f0122787e0.122888d1a125888c1b135897.115.111137994367111126789918533223686999.3999999999993. 2l2l2h1a22g1c2j122j222i1212c2e222b2e1222222d222222221c222222222222222222222
6|100c|CrGr>C zzo2z1o12h1.23i533.22a223b75.1b1a1a59 8l8j128i1278h12478h22676h22678g122676g125889b1.1.1126888.1411112278884461224445499924989998998994. 2l2l2k22k21k22k21j2.2j222i1222a2e2222222.1c11222222222222222222
6|100c|CrScGr>C zn1l1l2l2l6l8a1f1119.11f112936c111112399e1146799 zzzzzzf zzzp2l2l2l2.2j22g22222
6|100c|CrSr>G zzzzc1l6a1i917f111499.111a1226899 zzzzzzf zzzzq1l2.2i122h2222
6|100c|CrSr>C 0y1z.1h1z1p2a12h2.12c111b511.122323121.85210a1d59 7l7j127i1387h12386h12587h23787g113787g123887b1.111226897.1511114558994481211454778914789998999994. 2l2l1k21k22k11j112j121j222i1222a2e1222222c1212222222222212222222
6|100c|CrBcGr>C zzzzc3k18a2h19.5g24498g12589 zzzzzzf zzzzq2l2.2i222i222
6|100c|CrBcSr>G zzzb1l1l3l8l9.2i3971111.11222479 zzzzzzf zzzzq2l2l22f22a22
6|100c|CrBcSr>C zza1l1l1l1l7l9.11h192611111111112991112a1222699 zzzzzzf zzzzc2l2l2.2j22i222
6|100c|CrBr>S zzzp1l3l8j11914g34698c113358999 zzzzzzf zzzzq2l2j2222f122222
6|100c|CrBr>G zzzp1l5l8a1f111917g144991111a2366999 zzzzzzf zzzzc1l2l2.1j22f1a222
6|100c|CrBr>C z1zzz1112i2133021e1226816f1342990.0b1274799 9k19j239i3389h13689h25889g135889g135889c0a1234777b12222336866246333666777317366668888657a99999987252a 2l2l2k12k22i1222j222j222j1.2i1222.11c1.122222221a2112222222222222222222
6|100c|HrGr>H zzzb1k12p1c1b1b1h15.2.11123211.155223221a2a59 7l7k17j247i1247i1277h12776g123764g124778d111125769.1112211255764462555435579844776778997994. 2l2l2l2l2k11j221j211j112i2212h1211222.11.2111222222122222222222
6|100c|HrScGr>H zzzb1l1l4l5.13g12926e1112498c111114799 zzzzzzf zzzzc2l2a1i222i122h2222
6|100c|HrSr>G zzzzq2a1i713i198d11112589 zzzzzzf zzzzzd2l22i222
6|100c|HrSr>H 1z1l1l1l2zk00b1i0.13g11513.11a11211165110.10b2159 6l6k16j165i1475h12475h22676g122676g122679e11127779a1.1111337674251134435478834778989999784. 2l1l1y22k2l21j1.2l2i1222a1f121212e22222222222222222222
6|100c|HrBcGr>H zzzzc1l7l9.4d11122498c111366689 zzzzzzf zzzzq2l2k222g22222
6|100c|HrBcSr>G zn1l1l1l1l2l2l6a1i9.3i199c111112689 zzzzzzf zzzzzd2.2j22c221b222
6|100c|HrBcSr>H zzo1l1l1k15k27k29.1g11398h2799 zzzzzzf zzzzc2l2l2k222i222
6|100c|HrBr>S zzzp1l5l7j11931g13498b1b245799 zzzzzzf zzzzc2l2l2k222i222
6|100c|HrBr>G zzzzc1l6l9.2i1981111111133899 zzzzzzf zzzzzd2l221h222
6|100c|HrBr>H zm1z0zm3g1a2231a1e3116514d1.214498c01.164699 9l9k19j269i24890g14689h34789g134789g134759b21111334568a7222348577343536668686855.199999898353a 2l2l2l2k22k22j212j1.2l2j122a1d111122.2c2112122222222222222222
6|100c|HrCcGr>H zzzp1k12k15a1h1912g14598c111122489 zzzzzzf zzzzq2l2l22j22
6|100c|HrCcSr>G zzzb1l1l2k15j118.1g111951112b112259 zzzzzzf zzzzzd2l2l2
6|100c|HrCcSr>H 1l1l1l1l1l1l1l1l2l6l9.2e11125971111c13589 zzzzzzf zzzzq1l2l22i222
6|100c|HrCcBr>S zzzp1l2l8l9.1j99b4d1459 zzzzzzf zzzzq2l2l2l2
6|100c|HrCcBr>G zzzh1f3c1e115b1f117a1g119.1h11991111a1111149 zzzzzzf zzzh2f2c2g2l2l2l22k2
6|100c|HrCcBr>H zzzb1l2k14k18k39.1c111122797b2a2233799 zzzzzzf zzzzc2l2l2k222i222
6|100c|HrCr>B zzzzc1l3a1g22825g224981111222224899 zzzzzzf zzzzzd2.2i2222c22b222
6|100c|HrCr>S zzzzq5j118.4f0.2498.222.11113689 zzzzzzf zzzzq1l2.2i222.1f1222
6|100c|HrCr>G zzzzq4a1h28.4g22798c111127899 zzzzzzf zzzzzd2.2i222h2222
6|100c|HrCr>H zz1y1l1.1i11n2b1g15514g444880011112152589 9l9l9j129i1269h12369h22779g122759g112779.0a111122775911222222788844443777788855511887888784741. 2l2l2l2k12k11j1.1j1.2j1.2i12.2h2222222.22.112.222221112222222222
6|100c|UrGr>U zzza11k11y1b1g115.2e1122155441.12111a58 6l6j126j236i1276h12376h12366h12366h12377h13569a2a1.1125564.611111122567445589878889941 2l2l2l2k22k21l1z1k12a1g112.2g222222222222222222
6|100c|UrScGr>U zzzb1l1l4k17a1g119.4c111111398.111a1113899 zzzzzzf zzzzc2l2l2l22i222
6|100c|UrSr>G zzzzq1k16.1f1134951111.11222589 zzzzzzf zzzzzd2k22g2a222
6|100c|UrSr>U zm1k1z1k1.2j1.1p1f1115.3d1232315534222.1.12159 6l6l6j126i1366h12466h12466h13446g123459f1114569d111124564.41111212134744547768798784. 2l2l2l2k22k2m2l2k12j2.2k12.2f1.22222222222222222
6|100c|UrBcGr>U zzzb1l1l1j112j118.1f112597a22111115899 zzzzzzf zzzzzd2l21h1222
6|100c|UrBcSr>G zzzb1l1l1l4k29a0g2293.111d1259 zzzzzzf zzzzzd2a2i2l2
6|100c|UrBcSr>U zzzp1l4l5j139.1e11146991111111111689 zzzzzzf zzzzc2l2k22j222f1b122
6|100c|UrBr>S zzzp1l3l4l8.2g12298c111136899 zzzzzzf zzzzc2z2l22g22222
6|100c|UrBr>G zzzp1l2l4l8.2h1298f178899 zzzzzzf zzzzq1l2l22g22222
6|100c|UrBr>U zm2k1z1m3i111j12.21f1b225.2a11b14528711140.1.33489 8l8l8j158i1278h12378h12278h12248h22279a11b1234868114a121379774261111788754712456589896651. 2l2l2k22k22k2m1l2l2j212a1e1222212c112122222b2122222222
6|100c|UrCcGr>U zzzzc1l4l8.1i1971111a2233479 zzzzzzf zzzzq2l2l22k2
6|100c|UrCcSr>G zn2l2l2l2l2l2l2l7h0b99i239 zzzzzzf zn2l2l2zzn2h2b2l2
6|100c|UrCcSr>U zzzzc1l4j118.1d11123395g12799 zzzzzzf zzzzq2l2j2222i222
6|100c|UrCcBr>S zzzp3l4l7l8l99.122b123369 zzzzzzf zzzp2l2l2l2l22a22c22222
6|100c|UrCcBr>G zza2l2l2l3l5k15k18.1i396f111279 zzzzzzf zza1l2zm2z2k222f1b22
6|100c|UrCcBr>U zzzp1l2l6k4911b1111112498g11289 zzzzzzf zzzzq2l2k222j22
6|100c|UrCr>B zzzzc1l4k18.2h2497.111c13799 zzzzzzf zzzzq2l2k222h1222
6|100c|UrCr>S zzzzc1l4l8.1g12296d11126699 zzzzzzf zzzzq2l2l2i2222
6|100c|UrCr>G zzzzc1k12k18.1g11297e2222689 zzzzzzf zzzzzd2l22g2.222
6|100c|UrCr>U zzm1l1k1.2w13.12a1h15.4g2448811a3b34589 9l9l9j129i1279h12279h12279h11359h13479b0b1114877a211122488984.41122578875511789969996541. 2l2l2l2k12k12k11l1l2i1222h12222.2c1.22222222222222222222
6|100c|UrHcGr>U zzzp1l1l2j118.1f1223952222c12289 zzzzzzf zzzzzd2l2k22
6|100c|UrHcSr>G zzzb3l3l3l3l5l991111111111199 zzzzzzf zzzb2l2z2z2.2f1a22
6|100c|UrHcSr>U zzzzc2l3l8.1g122971111b111389 zzzzzzf zzzzzd2l22j22
6|100c|UrHcBr>S zzzzc2l7k18k193i169 zzzzzzf zzzzq2l2l2k22
6|100c|UrHcBr>G zzzp2l2l8l8k299b1a1333359 zzzzzzf zzzzq2l2l2g2c2
6|100c|UrHcBr>U zzo2l2l2l2l4e1111111912a11222222296a12c23579 zzzzzzf zzzzzd2l2k22
6|100c|UrHcCr>B zzzzc2l4l9k189i129 zzzzzzf zzzzc1l2l2l22k2
6|100c|UrHcCr>S zzzb1l1k14j114j118.2h1193i239 zzzzzzf zzzzc1z2l2l2
6|100c|UrHcCr>G zn1l1l1l1l1l1l4l8k192g11339 zzzzzzf zza2zzza2l2l2
6|100c|UrHcCr>U zzo1l1l1l3k13k28.1g11295h1689 zzzzzzf zzzzc2z2l2k22
6|100c|UrHr>C zzzzc2l4l7.1g13597a11d1589 zzzzzzf zzzzc1l2l2j1222i222
6|100c|UrHr>B zzzp1l1l5l9.3h12981111.11124589 zzzzzzf zzzzq2l2l22i222
6|100c|UrHr>S zzzzq2l8.1g11197a11a1233799 zzzzzzf zzzzzd2l22i222
6|100c|UrHr>G zzzzc1l4l8.1g11397e1113799 zzzzzzf zzzzq2l2l21i222
6|100c|UrHr>U zm2k1z.3j1.1k12h1b11a1g135.3b11b34487.114b125579 9l9k29i2259i2279h13379h12349h12359h13259f1124768a111112247744.53332366545512888599987442. 2l2l2l2k22k12l2l1l2j1.2i1122.2h22221122221212222
6|100d|ScGrSr>G zzzb1l2l1l2k15.1j552223b21a55 zn1k1l11k13k14c1f18a24f237146b111125646811111457899442221777689944 zzzzc2b1h2a2g12222d11222222c212122222
6|100d|SrGr>S zzzzc2b3h8.44f1a947a2321.3b9911.1e179 zn2l6l9k19j249i3487b2d17991115d18899.32a111386999a448889999982. zzo2l2k22k22i2222a2e22222.2e2222222a12122222222
6|100d|BrGr>B m0l1l1l1l1zq1h2a3i8.2f1b8811212e56 1l1l1l1j121i1222i1225i1226i1279b1d13577115d13688177b12267999115656689999943 zz.1l2k22m2j122i2222a2e1222222e22222222222222222222
6|100d|BrScGr>B zza1l4l5l7l9b1h9.14h1918g144991123c14899 zzzzzzf zzo2l2l2l2l2a1i2.2j22b2d2222
6|100d|BrSr>G zzzb1l2l7l9a1i9.8j99a11111113899 zzzzzzf zzzzc2l2l2.2j22i222
6|100d|BrSr>B zza0l1l1l1l3b1h4a2i8.2c1111b98c1.12b56 m1l1l1k11k21j223i1224i1245h12455.14e1479166a111113899.11245565599943 zzn1l1k212k22j222a2f222212c1a122222a1.122222222
6|100d|CrGr>C zzzzt1i5.3c1e7511311121b57 zza1l1l2j116i1339h13469a1e1366415d112678243313345689942 zzzp1l2i2.12j2.2.2h12221d1222222
6|100d|CrScGr>C 1l1l1l1l1l1l1l3l6l9l913h14981233111112899 zzzzzzf 2zzzo2l2l2l2.2i222.1221.1a1222
6|100d|CrSr>G zzo1l2l2l3l4l8.2i298b1d2489 zzzzzzf zzzb2z2l2l2l22i222
6|100d|CrSr>C zzzzc2b2h3a2i6.2e11b85121211111a57 0l0zzm11k11k24j226a1f122316e11468143243344479942 zzzzc2b1g12a2i2.2g222221a121.122222
6|100d|CrBcGr>C zzo1l1l2l5l8l9.3d11111298.111c22799 zzzzzzf zzzzc2l2l2l22i222
6|100d|CrBcSr>G zzzp1l4l5l9.2j971111b134579 zzzzzzf zzzzq2l2.2j22f12.222
6|100d|CrBcSr>C 1l1l1l1l1l1l1l3l8l9a1i9.3g11198c0c2799 zzzzzzf zzzp2l2l2l2.2j22c1c2222
6|100d|CrBr>S zzzzc1l4l8.3e1111498f114699 zzzzzzf zzzzzd2l22j22
6|100d|CrBr>G zzzp1l3l6j11911g11498f133799 zzzzzzf zzzzc1l2l2k222i222
6|100d|CrBr>C zzo1l1l3l2j116a3g12917c11a1329911122221a169 1l1l1l1l2l1l2l1j112k12i123a1f1357c01.1258983. zzzp1z2j122.2h2222g12222
6|100d|HrGr>H zza0zzn1l5.3j55112a1111a58 1l1l1zm1l1k11i1354i2357h22354.3d132458443325544568941 zzzzb2k122j112.2i2221.1222a22222
6|100d|HrScGr>H zn1l1l1l3l3l3l6k29.2i3981111111113489 zzzzzzf zzzb1l2z2l2l22h2222
6|100d|HrSr>G zzzb1l1l1l1l9.1i187f111289 zzzzzzf zzzzzd2l22j22
6|100d|HrSr>H zzn1zn2l2l5.1f111.751111111c59 0l0y1k11l21j141i1241h11452h12456h12454.4a10.11245624123312235894. zzn1l1y121j222i1222.2f122222.122.1.1.2222
6|100d|HrBcGr>H zn1l1l1l1l2l4l8l9.2g11198a11d1289 zzzzzzf zzzzc2l2l2l22j22
6|100d|HrBcSr>G zzzb1l3l5l8l9.1j96b1e169 zzzzzzf zzzp2l2l2l2l22k2
6|100d|HrBcSr>H zzo1l3l3l4l8l9.1h2297a22c12389 zzzzzzf zzzb2l2l1l2l2l22b2e122
6|100d|HrBr>S zzzp1l1l1l8.1h1197f333389 zzzzzzf zzzzzd2l22f21a22
6|100d|HrBr>G zzzb1l1l1l1l7.1j95a11.11111689 zzzzzzf zzzb1zz.1l2j222
6|100d|HrBr>H zzo1l1l2l1k13a1g116.6f132196a1211111.169 zn1l2l1l1l1l3k16j123.1g134.3a1b137983. zzzzq2l2.1h1222g22222
6|100d|HrCcGr>H zzo2l2l2l2l3l8.3i1981111e389 zzzzzzf zzo2l2l1z2l2.2j22.1h22
6|100d|HrCcSr>G zzzzc2l4l8.1h1299a12e359 zzzzzzf zzzzc2l2l2k222a22e222
6|100d|HrCcSr>H zn1l1l1l1l1l1l5a1i9.1j981111d1489 zzzzzzf zzzzzd2l22i122
6|100d|HrCcBr>S zzzb1l3l4l6l8l99b1d1689 zzzzzzf zzzp2l2l2l2l2j222
6|100d|HrCcBr>G zzo1l2l2l3l8l9.2j96b3a1111369 zzzzzzf zzzzq2l2l22k2
6|100d|HrCcBr>H zzzzc1l6l9.2j983333111111389 zzzzzzf zzzzzd2l2211h22
6|100d|HrCr>B zzzzq1l6.1j97g11489 zzzzzzf zzzzzd2l22i222
6|100d|HrCr>S zzzzc4l4l7.1h1395.124c22469 zzzzzzf zzzzzd2l2l2
6|100d|HrCr>G zzzb1l1l1l1l8.1f1112951111b111489 zzzzzzf zzzzzd2l2k22
6|100d|HrCr>H zzzb1l1l1l2a1h15.5f122196.1.1113221.59 1l1l1l1l1l1z1l4j116i1234h1135.2c11136894. zzzzzc12.1h1222g22222
6|100d|UrGr>U zzzzzd5.2g1a551122121c58 zn1l2l2l2k12j124j225j224.1g234443333233578941 zzzzq2l2.2i122.12112.222222
6|100d|UrScGr>U zzzp1l2l6l8.1g11197c111111279 zzzzzzf zzzzq2l2l22k2
6|100d|UrSr>G zza1l1l1l1l1l2l6i11199b1b112379 zzzzzzf zza2l2zzn2l2k22
6|100d|UrSr>U zzzzq1l5.1g1a55.111a11b58 m0y1l1l1l12k12j125j127j124.2f1122441222223366841 m1zzn1l1l2j112l2.2h1.22.22.222112222
6|100d|UrBcGr>U zn1l1l1l1l1l1l3l8.1j961222c22369 zzzzzzf zza1zzza2l2l2
6|100d|UrBcSr>G zzzb2l2l3l5l9.1j99d11111299 zzzzzzf zzzb2z2l2l2l22j22
6|100d|UrBcSr>U zn1l1l1l1l1l1l5l9.1j97g11589 zzzzzzf zzzzq2l2l22i222
6|100d|UrBr>S zzo1l1l1l1l1l5.1h1195c122222469 zzzzzzf zzzzzr2l2
6|100d|UrBr>G zzzzq2l6.1j95g25789 zzzzzzf zzzzzd2l2j222
6|100d|UrBr>U zzzp1l1j1.3l5.1e111.1861122133531.59 zn1l2l2l3l3j115i1115h11224h112312c11126894. zzzb1z1l2i1a2l22f122222
6|100d|UrCcGr>U zn1l1l1l1l1l1l3l8.1g11197c111111289 zzzzzzf zzzzzd2l22j22
6|100d|UrCcSr>G zzo1l1l1l3l3l5l99b2e169 zzzzzzf zzzzc1z2l22j22
6|100d|UrCcSr>U zzzp3l3l7l9.1j96f111389 zzzzzzf zzzzq2l2l2k22
6|100d|UrCcBr>S zzzb1l2l5l7l9.1i194e1111479 zzzzzzf zzzzq2l2l2j222
6|100d|UrCcBr>G zzzzq3l8.1h1199.111e269 zzzzzzf zzzzzd2l2l2
6|100d|UrCcBr>U zzzp1l1l3l9.1j96c222222599 zzzzzzf zzzzzd2l2k22
6|100d|UrCr>B zzzzq2l5.1j96i379 zzzzzzf zzzzzd2l21i122
6|100d|UrCr>S zzo0zz.2l9k186f122279 zzzzzzf zzzzq1l2l22g1a22
6|100d|UrCr>G zzzzq1l6.1j95.122111111489 zzzzzzf zzzzzr2k22
6|100d|UrCr>U zzo1l1l1l1x1.5.2g11185a11111123159 zza1l1l1l1k12j117i1224.0e1122412b111114584. zzzzq2j222i22222d1a22222
6|100d|UrHcGr>U zzzp1l2l2l8.1j961111c11489 zzzzzzf zzzzzd2l21i222
6|100d|UrHcSr>G zzzp3l3l5l8l99g11379 zzzzzzf zzzzzd2l2k22
6|100d|UrHcSr>U zzzb1l1l1j112i1117h111199a11c33369 zzzzzzf zzzzzd2l2h22a2
6|100d|UrHcBr>S zzo1l2l2l4l8l8.1j961111e169 zzzzzzf zzzzq2l2l22k2
6|100d|UrHcBr>G zn1l1l1l1l1l2l8l8j1192f111179 zzzzzzf zn1zzza2l2l2g1b22
6|100d|UrHcBr>U zzo1l1l1l1l2l8.1j96b1111111579 zzzzzzf zzzzzd2l2k12
6|100d|UrHcCr>B zzzb2l3l5l5l8l92h1259 zzzzzzf zzzb2l2l2l2l2l2k22
6|100d|UrHcCr>S zzzb1l3l4l8l9k199h1199 zzzzzzf zzzp2l2l2l2l2k22
6|100d|UrHcCr>G z.1l1l1l1l1l2l5l7l8l99f111139 zzzzzzf zzzzq2l2l2l2
6|100d|UrHcCr>U zzo1l1l1l2l2l8.1j971111c11799 zzzzzzf zzzzzd2l21i222
6|100d|UrHr>C zzzb1l1l1l1l9.1j951111b222379 zzzzzzf zzzzzr2k22
6|100d|UrHr>B m0zzzzb1l3.1j86i279 zzzzzzf zzzzzr22j22
6|100d|UrHr>S zzzzq1l5.1j95f134489 zzzzzzf zzzzzd1l2j222
6|100d|UrHr>G zzzzc2l3l8.1j96c111111389 zzzzzzf zzzzq1l2l21j22
6|100d|UrHr>U zzzzc1l1l5i11.84.111121342159 zza1l1l1l1l3l6i1124h122213a0112333684. zzzzc2l2k22i1.222b1.12122222
6|200|>U 3j0.3l3k03g1b16f1c16e1d18d1e18c2d01291236e1369678.0.111258898911125667889997788888899999 zzzzzzf zzzb1l1l2l2a1g11211g11222a11111122222
6|200|>H 4l4l4h0a14k18j018.0c1d19.0a12d1191.115d12492668d11689788.11122479998922456678999998888999999999 zzzzzzf zza1l1l1l2l2b1g12.11g21212g122221111112222222
6|200|>C 5h0.1.6i1.06.0f1.117g2.0128f1b1380d4a11239111127b1246922358c237897778a11247899889112357789999966667788999998999999999999 zzzzzzf zza1l1l1l2k12.111f112112f122212e11222221122212222222
6|200|>B 8i03.8g0.71190g7.2391d118123791.1a248.125891121378a12789467789a1278897888911337889999992567888999999778888999999988899999999999999999999999 zzzzzzf 1l1l1l1l2k12l2d1e12.1111e1121122e1222222c11122222211111122222222222222222222
6|200|>S 7f0a02.4a00a0a05.01.00.0001041122.0010a01015540.00.007.1241201111261113212353555100132457666411123234423373554433789247566563658754935343468999773457798989655 111.00.0a22615110b1125314821.11111651457222112477233356633377212547777666632265787535334277767542323566765765576625334466210752322436341245064656531000226542201010344 1l1l1h1b2g1b12f1c12e1c11211.112c112211112c112222222a11112222222111111222222211112222222222222222222222
6|200|Sc>G 5222111112534452222223243224342223334424446223543442242362232343323234212333233223326333213432334463633612322354854383562235569658656552478895856663245889997778758899999 zzzzzzf zzzzzzf
6|200|ScGr>S x0n3l1g3a0h2e1c10h013d00a1011a0a1.14322211211232033937.443221.46399142113.578999 6j1.9i2.09g04.119f17.01590d15a158900a025a148881111590011799925149001178998888911125885677783346557966.6284567789536a8578869421b m1l2l2g1c2f1c12e1c112d1d222c2c112221222d122222221a111222222211122222222222222222222222
6|200|ScGrSr>G zw1k1d2e2a1a11d2f1c1e1.1b1c1f2c111b215124421a1a7622111211b59 8k28j348i2348h12468g112466h14556e11226667c1111337788b4b2237899a4a112468997441111347789923667887889994. 2k12j222i2222h12222k22i2212h12222e1a22222b2d22222a2e222222221112122222222222222222222
6|200|ScGrSrGr>S zzzp1l1b1h1a1i1.1b111d73.11311.1c9 1y11k11k11j122j129h11338b1c222338a11a12555578.13.1125555698181224667778926455322459999. zzzb1l1l1l2k22.2i122g22222
6|200|Sr>G 6a0f1313h23103e0.2311120d1211121300.0.111111122001.33001a22.011220.1.1222.0121.211123333011.111122354522121113221419351213321324498222121.026999 3h0155600d0015586110a0011568875110011382778642111258247877533335912687797776791357777998789567776666988977887764547787888677858.6487866786755.17778789973b 2k12h11.12h11222f12.2222f1.11222a1.112a11222111122.1.122222222211112222222221112222222222222222222222222222222222222222222222222
6|200|SrGr>S zzn1y1j1.212.12d114332111e1112625.12111a211981112211.35799 9l9l9k19j159i2449h12459h14479b12b124687.548b1235667678a1144888737414267799788.188877889642a 2l2z1k12j2.2j112i1a2i1122b1e2222.22e2222222.1.12122222222222222222222
6|200|SrGrSr>G zzi1k1zi1l1j12.111.1d1365311a121142 9l9j129i1389h13889e1.136889d1a136899c11a338999b11112279999.1323333479999134122677899994714478789999863468899878857 2l2l2k22j212k22k22i1221i2222h22222g22122212b221.2222222121221122222
6|200|Br>S 3l3l1z2k02l4l3j144122f2345254b1.1224257412143224122763443524257999 3l3l5l7j007j007e0c005d1d026a115d13451468d146546350.0112575742511124665877235556475742b zza1l1l2l2k12b2f122112f122222d112222221112222222222
6|200|Br>G 1k01i0a0h0.0.0f000b1e0a0.1.0d1.0a02e1b01.10.0001.011111113222.13213114681511111.1255397632241326356991442211.17899 8.00d001738000c00176791100a001878991100011182789811111158237799111125912577992534692225889978879246778886777945676885318487888987446.2367758673643a85577889821a 2j1.2i1a2h11122g1.1122e11a1122e2c122c12c122211112.1111222222221111112222222111122222222222222222222222222222222222
6|200|BrGr>B z.1zzm1d1e22b12i122e221.5141111.1221a88g13179 8l8j117i1258h11259h11559g111559d1b11549c1c13459.114c157899257b12457894751113466789911999999998682. 1l1l1l1l2j112j112l2k22h11222.22d12222222d122222222222222222222
6|200|BrGrBr>G zzzzt1i1.1d1111a731243212.1b9 8l8l8k28i1368h12668h12668h12668h12669b2b1134669a312221235668.71111233357826354577788999. 2l2l1l1zzn2l2l2.2i222a1.122.22222
6|200|BrSc>G x2k2101h1a134f2c12d01a111.2d4c1a21.213e1172324a1b1329434.2121413469680.14312466599.235542247999 9i0129h0136910e12577910c01336655110.001223687711.0114223778711116412567997152662234688825575455579867.5657566858653.3199856875334a9764457752b 2l2l2j112j122j112i1212d1b11212b12c111221222.1b122222221.1112222222212212222222222222222222222
6|200|BrScGr>B zzzp2l6b1g19146g13968a111112366992222.11137999 zzzzzzf zzzzc2l2.22h1222h22222.1d12222
6|200|BrSr>G zzzzc3l7a1h1947f1234991334133336899 zzzzzzf zzzzc1l2l212i122a22.21a2222
6|200|BrSr>B zza0f1d1e1r2d2j13i223e2.21531b112122a85111100.121159 7l7j117i1257h11257h11358h11359d1b11349c1c14779b5c225799136c125878458b2235579914888899987884. 2l1l1y11j122l2k22c2e222b2c1a122.12e1122222c1112222222222222222222
6|200|BrSrBr>S zzo2l3l3l3l3a1i2.1d1c188a114232c9 7l7l7l7j247i2376h12372h12371h12473g136676a1c1356677.41111233566711776735459999. 2l2z1l2zzm12l2k1222b1b22222
6|200|Cr>B 4l4l2l3k13j123j124j125c1f16.233e1355334d11442734.0011234432885564777424789 2l2l4k04k15k16j125i0124j1331224e1444455.0.11124572650.11323456711343522257521. m1l1l1l1k11l2l2l2a11f122112f122222c1.11222222122222222222
6|200|Cr>S 1l1l1l0l0z2l3l4.010g16111c0.11468350.001125332774436323322689 1l2l3j0.5k08j008j007k16c1e125a16e1463147.0c23531440.01232366722345356667731. zza1l1l2l2l2k12a1g12212f122222a11112122222
6|200|Cr>G 1l0i0a0j000g0a0.0j0.0e0c0.2d0c0.11b00c0.212a0d01114531.1b110156933421.2113446983322315311799 8i0119000e01259100c0011589100b00315789100.0013115789110001401158871111170012687812228001156677678911245678546891246669843.6624686786553.166776846882a 1l1l2k12j122i1122i1112d1c1112c1e1121112d11122222d11222222.1121122222222222222222222
6|200|CrGr>C zm1zm1l1d1k1g1b1i512c1a12a553421a1221258 3l3l3j123i1263i1263h12454h12454h13478b1d13779a2b1113689436a113456799446578998778741 zz.2l2k11k22j2222j222i2222.2d122222222222222222222
6|200|CrGrCr>G zzzzzd1l7146671e19 4l4l4k14j244h12344h12345h12345h12348h15559a111111125778.2a11122358827a1145455698. 1z1zzz111j122j122j2222a12e222
6|200|CrSc>G m0k1v1c2f2k1b112d11f2a201c1b4.322.1c133523521.111.11395822235211368991.25151153899 9k29000f03390000c0.257900d0013787000a0.0.14789000.0a11236691001011123788710112222237885124612333475644543454678776.4144553688631a89748488461a 2l2l2k12j112j122j122i1212j112a12e2222.1211.112111222211111112222222222222222222
6|200|CrScGr>C zzzb1l1l3k16a1g11927a111111335991222222224799 zzzzzzf zzzzq2l2.2g2a22h2222
6|200|CrSr>G zzzzq3l7.1g11297a12.11124689 zzzzzzf zzzzq2l2l22h1222
6|200|CrSr>C zzm1zs1g1b2g2.1.2e112117542324311b59 6l6l6k26i1246i1146h11247h11348h12669h12669a1b11124578161112222367724576756889994. 2l2l1l1zm1j1.2k22k12l2.2c1b221222222222222222
6|200|CrSrCr>S zzzzzc11i112711211a1211a9 6l6l6l6l6l6l6k16i1126b1d11117a1d111118.4d11111127.11345666799. 2l1l2l1l1z2l2l2l2l2.2j22d12122222
6|200|CrBc>S z.1l1l1k11k15k16k16k19113g33947e11566991133a2489999 zzzzzzf zzn2m1zm2l2i12.22g22222
6|200|CrBc>G z1z2z.2j0.1j1.4.1h139222g36926.212a2.24399.323244515999 9k19i013900f0367900e01466900c0111468900c101247870c201124788a0.2011124585.117113333675.1571445577853.6375657869756a9676755484b 2l2l2l2j112i1112j122j112k12b1f212.12c11112222211a1212122222222222222222
6|200|CrBcGr>C zzzp1l3l3j128.2c111136798a11.11444899 zzzzzzf zzzzc2z2j2222f22.222
6|200|CrBcSr>G zza1l1l2l2l2l2l8.2g11296b1c11689 zzzzzzf zzzb2l2zm2l22i222
6|200|CrBcSr>C zzzb1l1l5l7.11i946b1111111499c111227999 zzzzzzf zzzzc1l2l2l22h2222
6|200|CrBr>S zzzp2l3l8l9.2g12798a14111334899 zzzzzzf zzzzq2l2k222i222
6|200|CrBr>G zzzp1l2l6j239.4e1244798.0a113334899 zzzzzzf zzzzq2j122.2f122222e2b222
6|200|CrBr>C zzzzp22j21843c0a221298a24.23265699 8l8l8k28j139j139j129j139j139b1c113567.18b114477812611123364787.158759767343a m1l2l1l2l1l2l2l2k12a2g22212e1122222.122122222222
6|200|CrBrCr>B zzzzc1l4l7l7b11c1b9 7l7j127i1257h13687h23787g133787g133787g133788g236785a112222556782.62222455578829888899998999. 2l2l1y2k22z.2l2k22k22.2d2a122222222222222222
6|200|Hr>C 2l2l2y01k21k23k25j126b2e1424.34f132523e12321762255356423279 1l1l2k03k04k05l5j0.4k13b1e0145134f146466e1347823332243247672. zzn1m1l1l2j1.2a1g11212h2222b1.11122222
6|200|Hr>B 3l2l3l1k13k22j115k15j127a13f225132e0133544d012331774356347542489 1l2l1k03j014j005j014j114j122a13f264337e1356445b0.12356822454244245751. zn1l1k11l2l2l2k221.2g22212f1222222211122222222
6|200|Hr>S 0l0l0z0k00l1l1l2k16.11c0.2113712a0a132432752453464414489 2l2l2l2j0.6k07j0.8l8j007a0g153.15c0.1166267a00111346724542642458551. zza1z1l2l2l2h1.11212g122221111111122222
6|200|Hr>G 0l0zu0b00k0.1l0c1i012e111211d1.1134721a122113246971112525216699 9j019.0g114900e01156900d0112679000b01.1367900000010013678000011001146790011400112467911460011124777569111115776527846655775753.288874747833a 1l1l1l2j112k12k12j112l2b1f112.12e1122222a111111222222222222222222
6|200|HrGr>H zzzzb1zb2h1.552222541c58 6l6l6l6l6l6l6k17j139h11459a1e23579.4.1.10122758445666357999941 2l2l2l2l2l2l2l2k12j122j222.2g2122221.2222222222
6|200|HrGrHr>G zzzzzr21e1111138 3l3l3l3j113j124i1227h11227h11227h11227a1e11227.3f1222761111125446661 zzzb1zz.1l2j222
6|200|HrSc>G 3z2j1l1.1j111k1l31b11e122a21c111124231c1111328541312312322298.126132223899 6k2900h12700e00235900e01257800e12256800b0.2233669.0c11235658b0111114565700221121334655247113332445713523543665777.187735677761a 2l2l2l2j1.2j122h1.222i1122k12a1e1.112.21a111a112222.212.122222222122122222222
6|200|HrScGr>H zzzzc1l6f111111922c2222224981111111223899 zzzzzzf zzzzq2l2l22i222
6|200|HrSr>G zzzzzd9.1j87c111112489 zzzzzzf zzzzzd1l22i222
6|200|HrSr>H 0l1zz0z1k01l1b1g105.2e11111553222111121.57 6l5l6l6l6k16k16j216i1228h11339a1e33564.4d112677442355447878942 2l1zm2z1l2j2.2k22a1f1222.2f2222222222a2222222
6|200|HrSrHr>S zzzzzc13k16.1146.11112149 4l4l4l4k14k24j134j134i1234g113555f1134553.2.111124445537.12113444685. 1zzzzzl12b2c2d2222
6|200|HrBc>S m1l1l1l1l3l3l3l6l6a1g11967d111226991112123477999 zzzzzzf zzo2l1z1z222i222f222222
6|200|HrBc>G zzo0k1m1h1.222j235112d22132916.211311422599.211.21324899 9k19j269.0g2569h1267900c0.11367900b0.113576900b001135778.0.010.11255570012a122365441251133435657.6322365773774a75679786751a 2l2l2l2j112j112k22i1212h1b2i1222a2e2.12222b1111.222222a1122122222
6|200|HrBcGr>H m1l1l1l1l1l1l1l4l5i111811e1123397g12389 zzzzzzf zzzzc2l2l2j2.22j22
6|200|HrBcSr>G zzzzq1l5.1f112399f111369 zzzzzzf zzzzzd2l22i222
6|200|HrBcSr>H zzzzc1l7j118.1c111144798b1.13355589 zzzzzzf zzzzq2l2j2222f222222
6|200|HrBr>S zzzzc1l3l8.1h13972233.11113799 zzzzzzf zzzzq1l2l222.22a1a1222
6|200|HrBr>G zzzp1l1l5l8.1g11297.333222223699 zzzzzzf zzzzq2l2k122.22e2222
6|200|HrBr>H zzzo1k12j1211a2g0.5.3i3851111.34244489 8l8l8l8l8k18k19j119i13290a0c1226780.2c1347994.5c244489614337785465551. 2l2l1l1l2l2l2l2k22j222a2e11222.2d21.222221.22222222222
6|200|HrBrHr>B zzzzzc11.2h1245321.110.13138 7l7k27j237i1687h12687h13787g123787g124788g124788e11124778.111111222475534678668876861 2l2l2l1j122k22j212j212j222i2221j2.2.2g222222222122222222
6|200|HrCc>B 1l1l1l1k12k12k13j013k13b1g18.23h1956.0a0.0.135984444223456799 zzzzzzf m2zl21z1z2l2a1i222h22222212212222222
6|200|HrCc>S zzzb1l2l4l8a1e1111926b1223344799.112.11234899 zzzzzzf zzzzq2l2.2f11.222i222
6|200|HrCc>G zx1n0zn11k14a2f112933a1211.232.972a1147245589 9k29j139.0g123900e0125690f122669f1124669d011124669c1111124668a0311111246650151112344455.3623344575469.2688874275441. 2l2k12l2j112j112j112i1212h1.122b1g22a2d1b1212.111.211222221112212222222
6|200|HrCcGr>H zzo2l2l2l2l2l5.1g111870b112222589 zzzzzzf zzo2l2l2l1z2l221d22.1222
6|200|HrCcSr>G zzzb2l2l2l2l6.1g11199a11c34469 zzzzzzf zzzp2zm2l22g22222
6|200|HrCcSr>H 1l1l1l1l1l1l1l1l1k12j117.3b1111122297a11111114489 zzzzzzf 2l2zzzzp2.1g1a22h2222
6|200|HrCcBr>S zzo1l1l1l1l5l9i112921244c11199 zzzzzzf zzo1l2zm2l2l2b22d1a2
6|200|HrCcBr>G zzzzc3l3a1e11118.1f111196b1.11111479 zzzzzzf zzzzzd2l22i222
6|200|HrCcBr>H z.0zzza1l6l913e1111197.233a1136689 zzzzzzf zzzzq2l2.2e1c22.221c22222
6|200|HrCr>B zzzzc1l4a1i8.5h1398a11222333689 zzzzzzf zzzzzd2.1i122f11.222
6|200|HrCr>S zzzb1l1l1l2l8.1h1197a12111122289 zzzzzzf zzzzzd2l21j22
6|200|HrCr>G z.0z0zzn2l8.1i197c222234589 zzzzzzf z.1zzzzb2l22d2a12222
6|200|HrCr>H zzzo1l1z05.2i686a13142241279 8l8l8l8k18k28j128j119i1229h11379a3c114579415a11244489313365464675872. 1l2l1l2l1l2l2l2l2k12a1e12222.2e1.22222.1.1112222222
6|200|HrCrHr>C zzzp4l4l4l3l52.11e1348 7l7l7j157i1697h14797g124797g124894d111124894c2222224895b11111224896.122222222489475457777778651 2l2l2y1k12l1k111i1122i1222h1.212j2.22b122b2222
6|200|Ur>H 2l2l2l1k1l1l11k13j125b1f215.12e1.42533e12332553534333342369 1l1l1k02k03k03l5l5l4k24014f134435f235744123434445763. 1zzza1l1l2j1.2a1g22212f1122222121a1122222
6|200|Ur>C 1l1l1j00l2k11k112j224j215a11f224.12e0223523e13443652134344441169 1l1l1l1j002j012l5j115j114j135015e0145446a0a0.145634344343545883. zzzb1j211j1.2j122a1g11212f122222a111.1122222
6|200|Ur>B 1l1l1k01j022k22k22j134j225b2e2335.11f223523e12241852233244542279 2l1l1j0.2k13j016l7j0.5i1124b1e1244127e1166456a0.012365814465555545772. zzn11l2k12j122i1222a1f122222g222221112121222222
6|200|Ur>S 1l1zzn0l1l2k13j166.2f1235751312555431279 1l1l1l2k04l3l7l7j0.7h00246a2d0.1423350c0.155424335433346872. zzo1l1l1l2k12k22.2g12222a1.111122222
6|200|Ur>G 0y00x0n0e0e2z1b1h1.00b01b21501011c1223853422233221379 8j0080h012800f01468000c0011569000a0.0012569000a01001356700000100024569000010001245681115011111578835811122268784782456667877614657776677862. 2l1l1k11j112j112j1.2j1.2i11.2j112a2e1112212a11a11222222222222222222
6|200|UrGr>U zn2zz1l2z.5.1j551133333211.58 5l5l5l4l5l5l5l5i1117h12339g134444.2e13444444646445788941 2l2zzzo2j1.2l2l2211122.1222222
6|200|UrGrUr>G zzzzzd1.1j56b1a11.1369 3l3k13k13j143j243j244j244j245i1245h11246.1d11112331122533457753. 1zzm1zzo2l2h22222
6|200|UrSc>G 1z1x110j121k10k1d0e212b1f213112b1c11843a1212241.29812.111b3699 8k39.0h248000d0.226900e013469000d113458.0d112366900.00.11235569a010111235467a11.111335476135111233476713633346554786.146874688963a 2l2k12i1a2k22k22k12k12h1.122b1e1.22i221222b1211221122.222112122222
6|200|UrScGr>U m1l1l1l1l1l1l1l1k11j125.1e11223971334.11244489 zzzzzzf zzzb1zz.2j2222.222c22222
6|200|UrSr>G 0zzzzze1j75.111222222369 zzzzzzf zzzzzr22a2.22.1.1222
6|200|UrSr>U zzn1l1k11k121o1v1553323121111158 6l6l6l6k16j136i1246i1146i2336i2459i3559.4f1454442254457788841 2zz.2k11l2l1j111l2j1.2.1g22122a22122222222
6|200|UrSrUr>S zzzzzd2l42c11d19 6l6l6k16j126j126j126i1126i1126i1126h12336.1b1111233357.11155668898 2zzzzzc2i2a2f2222122
6|200|UrBc>S zzzp1l5l7a1f111925e13334982223.11147899 zzzzzzf zzzzc2l2l2.1f21a222f12222
6|200|UrBc>G zm1y12zm12j114a1d1a238141113112122298132231.133589 9k09j129.0g23490.0d01256900d01135490d001136690d11124669b0.011124657b11111124565115122132354315522234545567.1536757886641. 2l2l2l2j112l2j112j112l2j1.2l212b1a1.122222.22211222222
6|200|UrBcGr>U zzzzq4l6.1d111111963333.12222689 zzzzzzf zzzzq2l2l2.21g222
6|200|UrBcSr>G zzzzq1l6j2299b1a1111469 zzzzzzf zzzzzd2l2j222
6|200|UrBcSr>U zzzzc1l3l5.2j97d11111279 zzzzzzf zzzzq2l2.1j22e1c22
6|200|UrBr>S zzzzc1l2l5.1h1196c111133489 zzzzzzf zzzzzr21c2b12.22
6|200|UrBr>G zzzzc1l2l6k199.111.11112799 zzzzzzf zzzzzd2l2j222
6|200|UrBr>U zzzzzd5.1g1.1873a1373132189 8l8l8l8l8k28k28k19j129h11369a1b11136784.51111112379812488722686781. 1l1zm1l1l2l2l2k12i1.22.1g12222.122.22122222
6|200|UrBrUr>B zzzb2l4i1a6l6l4l2211.1b1122.8 7l7k17j257i2787h25787g135785g235783f1234782f2335782d133335784.211222223578765576777776691 2l2l1l1k22j12j122j112i11122h11222h112.2l22c2b2.122
6|200|UrCc>B 1l1l1k01l1l1l1l3l5l5.11h3936f124598a33222234899 zzzzzzf z.2z1zz.2l2k2212g22222a22222.21222
6|200|UrCc>S zza1j0.1l1l2l2l8j13913g26698.144222222699 zzzzzzf zzzzq2l2j2.22a2g22
6|200|UrCc>G zl1l12l1z31j122h11215j117221a2b144397f214799 9k19.0h15900g137900f13549000e136690e0123679.0c112236380c011123547b101112134641.4112122255525722223444346.266788887852a 2l2l2k12j112k22i1.22j122i1112h1.2.2a1g12222b2.1a122221.12122222222
6|200|UrCcGr>U zzzzc1l6l7.1i295.122111111589 zzzzzzf zzzzq2l2l2k22
6|200|UrCcSr>G m0zzza1l1l1l9l89b1d2299 zzzzzzf m1zzza1zm2l2k22
6|200|UrCcSr>U zza1l1l1k11k11k13k16.2f111197e3335589 zzzzzzf zzzzq1l2l22e22.2222
6|200|UrCcBr>S m1l1l1l1k11j011k11k11k14k18k199h1199 zzzzzzf m1l2zl2k22zn2l2l2k22
6|200|UrCcBr>G zzzzq1l7.1i1961111111111669 zzzzzzf zzzzzd2l22c2d222
6|200|UrCcBr>U zzzzc4k17i1119.1b1111111196a12111122389 zzzzzzf zzzzc1l2l2l2k22
6|200|UrCr>B zzzzc1l1a1i5.3j97.144c12589 zzzzzzf zzzzzd2l22a22e222
6|200|UrCr>S zzzzq1l6j1199c112233799 zzzzzzf zzzzzd2l2f1.2.222
6|200|UrCr>G zzzzc3l5l7k299.112.11112489 zzzzzzf zzzzc1l2l2l2j122
6|200|UrCr>U zzzzt1i5.2f1.3.763231.22234279 8l8l8l8l8l8l8l8j129i1569d11.112884.41112222485923234575676572. 2l2zm2l2l2l2l2l2j122j22221b1.1122222
6|200|UrCrUr>C zzzzzd1.1j23111a11.1.118 6l6j136i2676h24676g134676g134676g134676g134676f1234676b11112234675.122222223467755557655657781 2l2l1j112j12k11j111j111i1111j112j12n22c2c1222
6|200|UrHc>C 2l2l3l3k13k13j013k13k14k16k1825e11114981123111335689 zzzzzzf 2zm2y22j2.2z2l2l2k222b2b122222
6|200|UrHc>B 1l1l1l1j121j121j121j121j126j127.1g1129231111111111498b2.11122799 zzzzzzf zz2zza12j2.2l2a1a1e222i222
6|200|UrHc>S 1l1l1l1l1l1l1l1l2l7k39.1e12223971144111122689 zzzzzzf m1zzzzb1k12h11a22a2a1c222
6|200|UrHc>G 2zz1k11k0z113l3.1h11841a11121122198a20111322279 7k29j26900e0.25690g1255900f124590f123569f1123569c0001123456.0111111123566a2111122255512744334345437.1475876657772. 2l2k12l2l2k12j1.2l2j222l2i112222b2b1122221a12.1222222
6|200|UrHcGr>U zzzzc1l2l6.1e11112991222c11379 zzzzzzf zzzzzd2l2k12
6|200|UrHcSr>G 0zzzza1l11k14.1f111195d12333459 zzzzzzf 2zzzzzq22f222.12
6|200|UrHcSr>U zn1l1l1l1l1l1l3l9.1j86.111d1269 zzzzzzf zza2zzn2l2l22k2
6|200|UrHcBr>S zzzzc2l5.1i4711h2699.112.11111379 zzzzzzf zzzzq2y22k22
6|200|UrHcBr>G zzzo1l1l13k17k1992222b144689 zzzzzzf zzzo1z.2l2l2.22e22222
6|200|UrHcBr>U zzzzc1l5l8.1g12396b2c23589 zzzzzzf zzzzq2l2l21i222
6|200|UrHcCr>B 1l1l1l1l1l1l1l1l1l1l6j1199.111a1113339 zzzzzzf zzzzzd2l2i2a2
6|200|UrHcCr>S 1l1l1l1l1l1l1l1l3l5l8j23991112d1669 zzzzzzf 1l2l2zzzzb2j122.2h2.2
6|200|UrHcCr>G zzzb1l1l1l3j117j1299a24c13349 zzzzzzf zzzzzd2l2c2g2
6|200|UrHcCr>U zzzzc1l5l8.1g22296a11111122589 zzzzzzf zzzzq2l2l2k22
6|200|UrHr>C z.0zz0zn2a1i5.3j961123111233489 zzzzzzf zzzzzd2l22b2.2.1a222
6|200|UrHr>B zza0zzn2l5.1j96.112.11112269 zzzzzzf zzzzzd2l22j12
6|200|UrHr>S zzzzc1l4l6l99.122.11111489 zzzzzzf zzzzq2l2l22f2a222
6|200|UrHr>G zzzzq2l7l99a11112234489 zzzzzzf zzzzzd2l2i1.22
6|200|UrHr>U zzzzp2m5.2h11761.12321244179 6l6l6l6l6l6l6l8j119i1329a1e15784.4d12276822136545675582. zzzp1l2k12j222.1g22222b1211122222
6|200|UrHrUr>H zzzzz1f111g16776544321b8 7l7j117i1247h11577g113577h13577g123577g133577f1333577b11111233577a1111112335781a13112358891 2l2l2l1k21k11j221i1111i1122g111122g111212h2b221222221221222
6|200a|ScGr>S k0x0.0l13g1a1.1j001e1b1.0e2b21321.01.0a1211220722113.2362.149673.223213347991523323127999 9j219h06149g181259e01812449110a127.135791121159.1258791443780114788978897.11376789989922336777927785476537985.3269776786652a84766768720a 1l2l2h1b2g1c2f1c12e1c1.2c11d11211112c122222222e222222211.112222222222222222222222222222222222
6|200a|Sr>G 3f01112.5e01122023d01122.13300a00232010240001123011.112011121.1112234011110122213421111.3.11.3233110.3111122327422321111134292623213213366995344122125899 61110.0.011178422100001227876531100134788666421123477897575533559579887767668955677658888896667865788889698896766889968888776725776788888657.7376786786633a46558778741a 2j112i2122g1212221d1.2122221.1.1.121.22221.11122.1.2222122222121222222222221222222222221222222222222222222222222222222222222222222222222222
6|200a|Br>S 5l2l3l1k04j003e0e3l5k151121d11236443a0111111255411115312444765646633455679 3l6l5k07j015f0b016e1b0.26d4a0a234a127a0.132645658.01.124653556.1125567874453355357755523435336654432. m1z1l1l1l2l2l2a12f112112e1122222c1.12222222222222222222
6|200a|Br>G 2j0.30h0a1d0a110.0100d100.000c0.1.0.0001a00020.000100.00.000a1211000.0a1.12135201a121113331733a00.141222963.2111322322982121332126899 71111111112588624211111258898662111225889987622124697999976423779889998877577978898998888998888788999999888878647989987888666826699999858777.3697888677677.178786678731a 2j112i1112.1f212221e12.122211b1121112221.1a12.111222111112111121222222211121222222222112122222222122222222222222222222222222222222222222
6|200a|BrSc>G 5j222g0.1.1i1a23g1a2.50i222c1.0b1204b211.1.11a4121211.10a115332b11.3332963233211232539573134233353399.143332436999 4111100000123571211.0001368894211000266797653110126778794531112787787775321378667879554347766778995567786778998846679888896667.3676678876746.4268657666466a9856667563b 2k12i1122i1222g121122e11.11222e1b1212b111b22212.11121.211222212221112222222222222222222222222222222222222222222222222
6|200a|Cr>B 4l4l4k22j133j133i0136j125c0e345.232e2347333c112334835a212133333776676645446589 2l2k03j015k15j016j013d0c0.24.0a1d12341235a0b235245600.11234651640112234566622332335455341. 2l2z1k11k12k12l2j222a11g22112c1a222222c1121222222222222222222
6|200a|Cr>S 2l3l0l1l2k12l3l3j114a00c001126111b0.12353824.1211142422781442455234279 5l4l7j007j017i0117j116i1116c2d1365.127d12553568a011133461651123444657721855754476572. 1l2z1l1l2l2l2j112b1f112111g12212a1b11222222221121222222
6|200a|Cr>G 4l1i0o0x0.0d01e0c00g0.0100c0123.13.1010.1134511.1c13334841222121144129701151112.2589 5000000000117781111000011878911110011187889431111128578895321125837789954212575578899542378345788994677955677877688696768888654889688998666515857787885587.2988488879741. 2l2i1.12h1.112g1a112f1b112e1b1112d1c1112a112b1.11.21122b11211222221111111222222.1222222222222222222222222
6|200a|CrSc>G 2j2.1i1a1h0.2n2f1a1011k1d12c021231211f262312e1124212a11a1.348253a1a2.242983322133354699 7000000.0000148001000a0.266821100000156589311000126667873211013326787832212345578879332345557786772244625667886334674778888875787887799896517469989979757.166778666453a 2l2l2j112k12h11212d11b1212d1a111.221d1b11221.121a11.2122122122221222222222222222222222222222222222
6|200a|CrBc>S 2l2l2l2l3l3l3l4l8j239.31e1125948f2477991126.14557999 zzzzzzf 2l1zzzo2k22.2i22.2h2122b2a22.2222
6|200a|CrBc>G zj0o1k212l1l3b1d1a15.1g3229.12d01254955121.215332298.114323114699 90000000a0016911000000.037891110000004578911100000455779211001123576772111114477788821112746678886221282334688742338455788677.7676668898745.4476787846677.198856768853a 2k12k22k12j122i1212e1.111212g122222c1c11212b1b12111221.22a1122222222221.1221222222222222222222
6|200a|Hr>C 3l3l2l1l2j112j124j1.6i0126.012d01326133e1143525a111.12431673377465345579 1l1l3l3k03k14j0.4k23j223.112e1243236e11464640a0.11346832441132465442. 1zz.1y1m2l2j1.2a2e1.21212g222221112222222222
6|200a|Hr>B 2l2l1l2k14j124j124j124k25.012d0.235123c0.1253745c1122322764555365464589 3l3l4l4j014j015j115j115c1c01324.124b0012354456c0124462540.00133567723444353453541. 1l1z1l2l2l2k12k12k22.12f122222e11222221221222222222
6|200a|Hr>S 3l1y11zm0l3k14j126.11f1155.6b00a1256771233644215489 4l5l6k16j118j119i0119i1116c1d1215b4b00.1543147b0112264483.0.1136564322664525578451. 1zz.1l1l2l1l2l2a1h2212e111222211.1111222222
6|200a|Hr>G 1l2zzh0d1l1h1.1.21.0i211f21346310112.11564596a14223231379 800000.0.00022711100.0001357921100000175889211000017368892111102724788921111273367888211128334678882122822336779756791347778997779345778686536866768884354.3998577676862. 2l2k12h1.112j212i1212h11112d1.11.1112c1e1121.12b1.11222112a11.11222222.1111112222222222222222222
6|200a|HrSc>G 4l1y11j121f0a2g0c1a2a0.1d1.23.1.21g311320d1115132a1.11312391431a1433533982331113222589 5000000000.012800000.0.0013791010b01157681110001123555822100112355779221111233558872211244445686621124223367886243644556667746674444565765.8547777556466.1766876677741. 2l2k12j112g1a112f1.12112h11212f1.11212c1d11122.12d121121221a111212122221111222222222222212222222
6|200a|HrBc>S zzo3l3l6j117j129a1f112934f1144982555222466799 zzzzzzf zzo1z1l2l2l2l22.222b12a22
6|200a|HrBc>G z.1zk1.0y22.0j7a2i8211.1a1b2194213.12a3343983225121146689 91110b0.001391110.0.001157822100.001238892210.0013578892210.011557789221.0123567889221.133366786721234345567882212844445778814585556577778.5764765774446.1677467885331. 2l2k12j122i11.2i12.2i1122g11.1.2f11.11.2a11.1a111.1211211b11.222221.1111b22222222122222222
6|200a|HrCc>B 1l1j0.1l1l1l1l5l6i0a7k28a1g12924a111222225983444222255699 zzzzzzf zzzb1l2l2k12l2.1e1b222.221.2a2.222
6|200a|HrCc>S z.1l1l1j0.1l1l3k17j119a1g11925e11268982224.12566799 zzzzzzf zzzp1l2l2l2.2e2a22222a2b221222
6|200a|HrCc>G zzz.11l11b1g13i1314.1g2226212e1331963.2a23252479 900000.0a001590100.0000015791110.000.245792110.0013467792110001124677921110124456769211113455577682111524445777621362334456565248556666756536835678888668.3697987674752. 2k12k12k12h111.2.1h112g1a212f1a2222i22.2b2e2112a11a2212221222b12222222222222122222222
6|200a|Ur>H 2l1l2k02k11k21j122j224h0.225a01e0115012g3253400.00.12332552222345542358 1l1y01k03k13l3l4j124i0234015d0.135435f1456442334223357641 z.1z2y11j1.1j112j112a1g11212f1211221b1.1222222
6|200a|Ur>C 2l2l2l1l1k11j0.4k16j117a12g24.12f111523a111111243764264324632379 1l1l2l2l2k13j014l3i0112b1f255115f266446a00001255623131335436762. 1zzza2l2l2k22a1g21212g12222.111111222222
6|200a|Ur>B 2l2l2j00l11j0.1j113j134j126a03e2235.12c0a134615c1112332762453445433379 2l2l2k13k15i0117j016j115i1133.113a0b1454246b01.1255364.111122356723543544356662. 1z1y11l1l2k12k12b1e1122a1g12212f1222221111111122222
6|200a|Ur>S 2l1l1k0y00m1l1i0a1.0e01a14a0a0.1211225120.111111143554431323322379 4l5k05l6k06j017j017i0118k18b1c0.1445116.000112567457a11214475644445757667762. 1l1z1zm1l1l2k22g1.112212e11212221111.22222222
6|200a|Ur>G k0n00h000h10a0.0f0.00.00d1000a10e00.00.000b00c001001100.00000021100.1b011125110000000114575011.131121689 900000000.00119111000000025791110000003578911100001427789111000162578891110015235787911101722257889121171222578895558112355787877913456678874886777889885424988986887831. 2l2l2j112i1.12f1.11122i1112h11122k22.1.1c1.11221.2.1c122222211a1122222222222222222222
6|200a|UrSc>G x1x0b11s0e2d0d122e1c115.14f1316132e232.54221.11.1121187.143211121479 900000000b0490100.0b0135911000.0001357911100a0224768111001112567791111111335677711111123356667111143344565741227245557658334744455655684474666677668812885567777852. 2l2l2k12j112i1112h1b2f1a1.12f1.11122a11c111212.12a11.1222222211112.21.22222222222222222
6|200a|UrBc>S 1l1l1l1k11j011k11k16k16j119i1339.2e11233981222.12245899 zzzzzzf zzzp2l1l2j1.2l22h2222
6|200a|UrBc>G zz121x1.2h0.1.2b0d1.214.111e1424.1f1121811c1121512971.11422.22479 9000a0c0029110000000015791100000001668911100a01566681110000045678911100113456687111022254567871111323445667511143333355365347335555556816855555545487.2898847797752. 2l2k12k22h11212h11212i2112f1.1.122g121222.1a1b1a122a1a1.1.1.22222.1a1b222222222222222222
6|200a|UrCc>B 2l2l2l2j113j113i1113i1113i1113i1115.21f111825g255981111111355589 zzzzzzf m2zm2l2i2zzc212h22222e222222
6|200a|UrCc>S zzzp1l7k18.1h11932a11112333398.122.22234799 zzzzzzf zzzzc1l2l2c2c12a22i222
6|200a|UrCc>G zx1zc1l3l6b0f1.3.11f1227231.11b1522951123b231489 90000.00b0059100000c1579111000a11457921100a12445792110.011345679211.0113446678211.11444466762112233344667322263344446676227444444454526623566776367.4787699976851. 2l2k22i1.12i1.22j122g1a222e11.1.112d1c1a2a1g2.21.1i222a1a122222222222221222222
6|200a|UrHc>C 2l2l2l2l2j0.2l3l3l5j115.11f123833f3444971111a1134689 zzzzzzf 2z2zk2.1l2zm1k2222f222222h2222
6|200a|UrHc>B 2l2j0.2l2l2k12k12k12k13k17a2g22932g333961113.11223689 zzzzzzf 2l2zzzzb2a1g2.22h1a22b2b2a222
6|200a|UrHc>S zzo1l1k14j114j118j119.2a0e23972233133333379 zzzzzzf zzzp2j2.1l2l2l222.2b22.2.22
6|200a|UrHc>G m2l1zl1k21e1e1j11.2b11f25i2.1621a1b311.1961341.11231179 9.0.000b000271100000000055821100a000567921100a01456792110000045676921100004556579211101334667692111222246567721123445666754347555556758735844566756788.3644887776882. 2l2l2j112j122h11112f1a1212d2a1111221a1.1b1.122d1a2.2122.111.11212222212a1.1222112221122111222222
6|200b|ScGr>S zzl1h1d1j11.0b1d111c1d131212212.101.41.01847210a3125169920.3221.38999 6j1.9i1.09h2.029f04a139e02.01459d15b1669b128c278913569b134799888900.1237787787112244899815257889687483a7996778961b m2l2l2l2l2j112c11d112a112e1221222e1222222d1222222211122222222222222222222222
6|200b|Sr>G 3j2.3i1a2g12k3a13e023.01111d22c11b1111b0113.1121.0b21332.1a111121122531132122111119343331221.32598314242b3899 6.0f00136110c0.01477110b00124789110a00132475911000014224788112111611257892634581112586977679222548667989925576887746885677788888.6566687789674.168575799961a 2j112j222i11221f1.2222f111.222e2b1222.11112c222211222.1.1122222222.112222222222212222222222222222222222222222222222222
6|200b|Br>S zza2l2l3l2j1130112e2235444f22666611132235533882363254126789 0l0l1l3l6l6k06l7c1e126.115e1454335e2573333a0.113446611542674587321. zza1z2l2k12b1g12.12g22222b1b222222.111111222222
6|200b|Br>G z.0h0k1.021g1c20e0c1f1b0b1b1d12144232b021315682421.1311544595822246245136992322.11136999 9j109i1129g011369f02.1269d006.015590b017a016790001170001278812239000125855656911113584317572234774554.4155653754863a7677988863b 2l2l2j1.2k12k22j112d1d112c2e2222222d12222222b111222222212222222222222222222222222
6|200b|BrSc>G 1l1k2k12h1a1.4j123e0i0f14b2.3e1143325e1329637111.0013239691111a11335993365233656999 8k18j129h01339g0.2355f0a1436d01a12559c11b13439a122b1136751464a1223657.3623344447676.3.55557788664a5634666343b 2l2l2j212l2l2k12i1112c1d12122222e2222222a1.1.22222221.2.2222222222221222222222
6|200b|Cr>B 2l2l1z1k33j236j113j114.124e1235223f122733a111133222872322534323589 1l1l2k04l5l4l3j126j135.113e0244246e0267256a01111167712446635567641. zn1l1k11j212l2l2b1g12a2g22222e1.22222.112222222222
6|200b|Cr>S zzzb1l1l2b1f113.22d11234546c1133222782352452552799 0z0l0l1l4l7l8l7j136.16f145443e116772113254464472a zzzb2l1l2l2a1d1a12212g12222.1a121222222
6|200b|Cr>G m0l0k00g0c0j111j0.0l0c0g1.11g216221b0.1243394513223134522983442421125799 9l9k09h0.029g0.1139f0a1228h01239c01b01259c2c012580128c015673458000011246605411244654477.165575788742a 1l2l1l1l2l2l2l2l2b1e1112.22f222222c1111222222222222222222
6|200b|CrSc>G zn1z1h1b3l2i1223.211d13117224111a12113948111a111255992133422.24899 9l9k19j138i1239i2458g114556g124457b21b123336.132.1122313522341222322466.4144455567644a45554668751a 2l2l2l2l2l2j1.1j1.2l2l2a2e1.22222.1a111222222a21222222222
6|200b|CrBc>S zza1l1l1l1l4j148.22e1144968e1245699b3111124899 zzzzzzf zzzzp22j2.222h2.22i222
6|200b|CrBc>G z.1z1k11j1.1l2c0f17j247213f124938.11a11126499331.221135799 9l9j138i1339i2338h12438h12348f1112447e11112322b1.111112322125.111112232.4112233444325a43675567642a 2l2l2l2l2l2j1.2j1.2l2l2a2i212h222222211a222222
6|200b|Hr>C 2l2l3k02k21k2k121j123j214b2h3.13e0.12534f1322652232233233379 1zm1l2l2l4l5k25j136.14g45445f146734233532366662. 1l1l2y1z21k21j2.2l2a1g11212g1222211111.2122222
6|200b|Hr>B 1l1l1l1j121j121j132j133c1e233a13f213123f111533e1231.762224223432479 1l1l1l1l2j102l6k16k16.001d00136125d01147446e1258923333344556752. zz111y12k22j122b1f1.2.11h2212g12222b11.1222222
6|200b|Hr>S 1zzm0zy1.12.11e1232624d222353872322246213589 0l1l1l1l1l2l3k03l8k17a1g15324f024612011132267641. zzzzc2l2j122.2h2222e2112222
6|200b|Hr>G 1z0zl1k111x11b0e01112111d1.144813.101121362498321.332242489 7l7k07i0127i1227h01218h00118i1229g001269b1d13467127c11244516611212344375.1678966775751. 1l1z1y1l11l2k12i1.12a1g12222a1c1222222222221222222
6|200b|HrSc>G zm11l2l1k1j1112j123a1g214.14a1.121211834c122112298a14121.14489 8k18j128i1217h1223500e112357f1112248g113456f1114435a1.1111133355.21a12213244134.2332335547.1456454565551. 2l2l2k21l2j1.2k21j122i12.2j212a1d11b222d2.1112221111222a2222
6|200b|HrBc>S zza1l1k11k11k11h11117.11e1111957a11111112599a11a1223899 zzzzzzf zzzzo1n2.2i222f2a222
6|200b|HrBc>G zy0.1k1n1z3i1.16a1g1295511a11a15499b1212243789 9l9k29j129i1229i1239f0.12238f0112239h12236h11233.120111122254.2311222233644b14445554621. 2l2l2l2k12l2l2l2l2l2h1.21212g12222a1.121122222
6|200b|HrCc>B m0zm2l2j013i0.13k13k14.11f111826d223333982224111133689 zzzzzzf zzz.1.2l1zj1a2.2d1.122.222a2.2c222
6|200b|HrCc>S zzo1l1l4l7l8.11g12923g11498c111115899 zzzzzzf zzzzc2l2l2l22i222
6|200b|HrCc>G zz11z12z1j113a1d11.3184611111221.1499a12.1b1689 8l8j118i2238h11128h11238h12236h12238g122238c1111223336a1.11113332711211223223564a244623578831. 1l2l2k12l2l2zm2i21.2g11.12212d2c222.112b222222
6|200b|Ur>H 1l1k01y11k11k11i0.12j113k12a1g11523d1a332552242122322278 zn1l1l1l3l3k15j127a3g34415g256441213123367721 1zzm2m1z2k12j1.2.2g11222a21.11122222
6|200b|Ur>C 1l1zl2k12k111k11l1b1g12.13h1522g132553244.23321259 0l1l1l1l2l2k13k16j118j1371.2f146447f134644232223457874. zz.2zza2l2j21212i222a1b1222222
6|200b|Ur>B 2l2l1l1k21k22k11j112j112b1f111.13h1233d0.1211752234222222279 1l1l1k01j0.2l2k15k16j027j138a4f176736f267824123443567772. 1zz1z.1l1k12k12a1g21212g12222b1111222222
6|200b|Ur>S zza0k11k1y0.1k1h0b15.3f1214874456533142389 0l0zl01l1l1l2j0.7l9a1g134.5g25412b1.2243761. zzzzc1l2l2.1i222.2211.1.22222
6|200b|Ur>G m0y0l01k01z0h0b0j1.1g124215110a11123123865461231312279 6l6k16j126h00127j127h00129j129h11129.0.1.0.0011368a6.0011113684370.01114377613353876868772. zza1z1l2l2k12h11122.2e11112221221122222222
6|200b|UrSc>G y11y1.1x1y0a1a1f1121.11b1.12.1.636f1b982a1b1a389 8l8j128i1228i11360h1338h11238g111238h11237a11a11112438122a1121234533211444444688.1122243434861. 1l2j122j1.2l2k12l2l2l2j112.21e2.21222d1.122222c2c2222
6|200b|UrBc>S zzzzp13a1g13824e12225981155.11244899 zzzzzzf zzzzzd2l22b2c2.222
6|200b|UrBc>G zz.1m1y12j011j112.13f124823a111211127983.11b311379 8l8k29j129i1219h12338f0112339h12337g112228b1a01112227a2b111132211511111133541.1244454457862. 1l1l2l2l2k12j1.2l2l2l2a2b1b1222.2a1c12222222211.1222222
6|200b|UrCc>B 1l1k11k11k11k11j011k11k11k13a1c0c18.1c0a0.16972223d1689 zzzzzzf zz.2y1zo1l2k2222a2e222
6|200b|UrCc>S 1l1l1l1l1l1l1l1l4k14i1258.2g24698c111112789 zzzzzzf 2zzzzb1l2k22i22222e1b222
6|200b|UrCc>G z1l1l1z1x1.1j1.13a1e1.117.311b11121498g22589 9k29j229i1229i1239h11349g111239f0.11349h12339d111112226a1.12222222422312335435564.1332366775641. 2l2j2.2l2l2k22l2l1l1l2f1d2.1c21.122222c112222222
6|200b|UrHc>C zzzzc2l5k1824g125982222111111589 zzzzzzf zzzzq2l2.2i2222h222
6|200b|UrHc>B zm1l1l12k12k12k12k14k18.3g11197.111111111689 zzzzzzf zm1z.1k22zm2l2.1j22i222
6|200b|UrHc>S zzn0zza4k19.1h1398a23.11134489 zzzzzzf zzzzzd2l22h2.22
6|200b|UrHc>G zx0a0l1k11l12x113.1j721a1b1.123981112c21479 8l8k18i1238h11238g111228f1111228h11236h11238h11226a1c111123215.1.11122123.1222122332652. 2l2l1l2k12h1.122k21l1l1l2l212a2e22221g2222
6|200c|ScGrSr>G x1k3k5k2p11k11d1c1112.1111b11121a1221111c115231111d22653323d1569 9k19k19h21379g122579f2222689e41122679d422225679.1.153333456693366455444579946623334477884765556778897734667699999843. 2l2l2k12k22k22j222d1d222c2e222a22e2222222.2c2222222222.1122222222222222222222
6|200c|SrGr>S zzzn34i1.21.0131d11122111.1a1b128252c1a35598.0.1b235899 9j119i2139h22449g312479f1112789d151226889.1a16.123755911237.1224768937582266678877888256668998717458888899644.199989997641a 2l2l2l2l2k12j1.2i1.22b1f122.222b1.12222222a21.1222222212221222222222222222222222
6|200c|BrGr>B zzy1h1k1f3a112a1b221a121e1.15124121a12b8721d111179 9k19i1249h22779g323779f4124779e5.124779d411146789b151112477591345333446578957734556677984873656887799912789999988882. 2l2l2j222j1.2f1b122j212d1e22c1c12122a122112211222.222212222222222211.2222222222222222222222
6|200c|BrScGr>B zzo1l2l3b1h7a12g19.24e244496811111114558991234112488899 zzzzzzf zzzzc2l2a2f22.2222e222222.122a1222222
6|200c|BrSr>G 1l1l1l1l1l1l1l1l3l8.11g14956g346981133123555899 zzzzzzf 2l1zzzzb2k1222g22222a2a11222222
6|200c|BrSr>B zw0z.1h0f1c1e121.112h1211g1.21111.2111221286.11212.1.2179 9k19j149h12679g322779g126889e2.126889d5a257898a115a12588783657.11458999857813466899897885575778778713988787989782. 2l2l2k22j222i1212j212i1222c1c22222.112c122222222b222222222211212222222222222222222222
6|200c|CrGr>C z0x1za1l2j111g1c2b1f1a5.2c1121.0.653231112a1.59 8k18j338i2678h22678g123678h23659g123659b11b1347791232111113586933411213556994861344554599934676888799894. 2l2l2j222j122k12j112k12i1222i1222a2e2222222c2122222222222222222222
6|200c|CrScGr>C zza1l1l1l3l4a11h7.11i91611111111223982246333334899 zzzzzzf zzzp2l2l2l2.2j22a22222.22222
6|200c|CrSr>G zzzzc2l2k16.4g13398d11235689 zzzzzzf zzzzc2z2.1h2222d2a22222
6|200c|CrSr>C zm1j1.0l1k121k10k1c1g1a12i122a1a1132126512231c1159 8l8j128i2438h11478h12469h12358g114669c11111366791213122226688942522225567998575445445478734877689999884. 2l2l2l2k1l12k22k12k22h1.2221.2f22221221c22222222222222222222
6|200c|CrBcGr>C zzzo1j1112i1116f111111921c112222598a24133333389 zzzzzzf zzzzq2l2l22e2c22
6|200c|CrBcSr>G zzzb3l3j0.3l3a1i7.2i295e1111259 zzzzzzf zzzb2l2j2.2z2l22j22
6|200c|CrBcSr>C m1l1l1l1l1l1l1k13j113a1g118.5f113498d11145589 zzzzzzf z.2l2zzzo2.2j22g22222
6|200c|CrBr>S zzzzc3l7j119.5g224982222223444799 zzzzzzf zzzzq2l2.2j222d1221222
6|200c|CrBr>G 0zzn1l1l1l3l7a1i9.3g111981111133333899 zzzzzzf zzzzq2l2l22d222a222
6|200c|CrBr>C zzl1zg1e1d1b1b212.1h326.3c21.1541961224b135589 9k19j239i3669g123689g122699e1.127899a1a3a24889911115a134889946271122379787759333688996739677897898458.3877599986441. 2l2l2l2k12k22j222i2112i12221a2e2222.12c1112222221.121222222222222222222222
6|200c|HrGr>H zm1l2j1.4j1.1j114k23i1122m1.2c1a211.55222121b1.58 7l7k17j127i1257i1227h11267h11437h1244911.1c114459214c12348883611112353789446778789998941 2l2l2y22l2l2k22j222i1112a2g222.2e2.222222222222222222
6|200c|HrScGr>H m1l1l1l1l1l1l1l1k14a2h1815c1111111982333333334789 zzzzzzf zzzzq1l2.2e2c22122.222212222
6|200c|HrSr>G zzzo1k111j111j115.1h1187a11222223579 zzzzzzf zzzo2k1za2l22c1d222
6|200c|HrSr>H zzo1zq0f22k11f1a1.11553342.11111.58 7l7l7k17i1257i1256h11457h11457.111d125691222a11224669325.11133347893811354554888443557888888941 2l2l1l1k22k2l12l2j112j222a2g22212c211.22222.122222222222
6|200c|HrBcGr>H 1l1l1l1g1c3l3l3l3l3l6a1i7.4c111111197.112111111479 zzzzzzf zza2l2l2l2l2l2l2.2j22i222
6|200c|HrBcSr>G 0zzzzp1l3k1892222b233469 zzzzzzf 2zzzzzq2222d222222
6|200c|HrBcSr>H 1l1l1l1l1l1l1l1l1l3i111712c1122222941124111355689 zzzzzzf 2l2zzzzp2h2b2b12b222222
6|200c|HrBr>S zzzp1l1l2l8.1e1111397.123b122289 zzzzzzf zzzzzd2l22j22
6|200c|HrBr>G 0zzzzb1l4l8.2g11197b1122225899 zzzzzzf 2zzzzp2l2l21d22a2222
6|200c|HrBr>H z1k12j112i13l1j1e1f1o11e1c41522h2285.1.113b3389 9l9k19i1469h14569h13689g124889a11.2a12588911114.112259994325133355998845813548899584572488899997714989886999661. 2l2l2k22j122k22j2.2j2.2j222i1222a2c2222222.2a222222222222222222222222
6|200c|HrCcGr>H zzzzc1j124i112712d111112961223111113489 zzzzzzf zzzzp22l2.1j2a2g122
6|200c|HrCcSr>G zn1l2l2l2l2l4l4l8.1j99b2.11112299 zzzzzzf zza2zz.2l2l2l22k2
6|200c|HrCcSr>H zzzzp11a1h1814c111122498e1224689 zzzzzzf zzzzzd2l22h2222
6|200c|HrCcBr>S zza1l3l3l3l3k14a1h18.2h1199.222.33333349 zzzzzzf zzo2l2zz.2l22e2222a2
6|200c|HrCcBr>G zzz.11k11k112j116a1g129.1f112493.222233333359 zzzzzzf zzzzq2l2l2e22d2
6|200c|HrCcBr>H m1l1l1k11k11k11j111j116j116a1g117.4h12962222b111689 zzzzzzf z.2zzza2l2l2l2g1b22
6|200c|HrCr>B 1l1l1l1l1l1l2l4l6j117a2g128.3h1497c111113689 zzzzzzf 2zzza1l2l2j1.2k12.2i222h2222
6|200c|HrCr>S zzn0zn2l2l8.1i2971111222224899 zzzzzzf zzn1zzo2l22d2b2222
6|200c|HrCr>G zzzzc1l4l9.1i497e2224899 zzzzzzf zzzzzd2l2j222
6|200c|HrCr>H zm1y14j1n1i1j1c4b1b1e5.2c3b2.275.22a1b2489 9l9k29i1349i2489h13349h13489d1b24779a1.1b1247891215.22244785922712336888994773488699979724977998999751. 2l2l2l2k22k22l2l2k12k22a1d21122212a112222222222222222222222
6|200c|UrGr>U 1l0z1k00k0l1y11j0.1b1f11b2e121a5512203232.0157 6l7l7k36j147i1147i1137i1257h12668g113779a2a1111246791511111124577444679676799842 2l1l2z1l2l2l2j212j122a1f1222.2f222222.222222222222
6|200c|UrScGr>U zzzp1l4b1g16a1g11712d111111971133122223489 zzzzzzf zzzzc2l2l2l22a12.1c222
6|200c|UrSr>G zzzzc2l2l9l85.112222222269 zzzzzzf zzzzc2z2l22c211.1a22
6|200c|UrSr>U 2l1l1k13j14k111k1k12x1d1i1.11.1.11111.25521a32a21.58 5l6l6k24i1117i1146i1247i1137h11258g114779a211111125888.612122234686444489468978941 2l2l2x122l1l1l1k12j112a1f1222.2c1.12222222.12222222222
6|200c|UrBcGr>U zzzzq1.1j612f1123962222111122279 zzzzzzf zzzzzd2l212i12
6|200c|UrBcSr>G zzzzc1l2l8.1j99g34469 zzzzzzf zzzzzd2l22h2222
6|200c|UrBcSr>U 1k01l1l2k12k12k12k12j112j112j115.1d0b12891111111111249 zzzzzzf zza2k12l2l2k22j222l2.1j222a1.2e2
6|200c|UrBr>S zzzzc2l2l8.1j951111a2225899 zzzzzzf zzzzzd2l2g2a222
6|200c|UrBr>G zzzzc1l5l8.1f111196g11489 zzzzzzf zzzzq2l2l21j22
6|200c|UrBr>U zzn1l01w1e0c11.21b1d11.12101h1175411.312.12589 9l9j019j169i1369h12359h12368h12379c1c237791121b1348679335.1124448878382225888898824588968798741. 2l2l2k12k22l2l2k12j122h12122112c1a2222.2c2222222222222222222222
6|200c|UrCcGr>U z.1l1l1l1l1k11j111i1113i111511d111111992222111112299 zzzzzzf zzzzzd2l222g2a2
6|200c|UrCcSr>G zzza1k11k11k111j126j12921111b111129 zzzzzzf zzza2k2zo2l2.2j2
6|200c|UrCcSr>U zzza01l1l1l1j1162f11113994444111111259 zzzzzzf zzza2zza2l2.22222e22
6|200c|UrCcBr>S zzzm1112e11111114h11118h11119e111111299g11139 zzzzzzf zzzzq2l2l2l2
6|200c|UrCcBr>G 1l1l1l1l1l1l1l1l3l4j118j1199a13b333399 zzzzzzf 2l2zzzo2l2l2l22b2b222222
6|200c|UrCcBr>U zzzzc1k16j126.1e1133397e1115579 zzzzzzf zzzzq2l2l22k2
6|200c|UrCr>B zzzp1l2l4k17.1d11111296a33111111269 zzzzzzf zzzzzd2k122a2h2
6|200c|UrCr>S 0zzm0zz.13j116.1h23961111112223569 zzzzzzf zzzzzd2k2222d2a2212
6|200c|UrCr>G zzzzc4l5j118.1g111971111111112389 zzzzzzf zzzzzd2l22j22
6|200c|UrCr>U zz.1zl2w1f1i511a1c122.85a22232.32369 9l9l9j129i1259h12269h11269h12369c1c25899b2b1158999115.1123358994282213677677914997776796763. 2l2l2l2k12l2l2l2j122i1222a1f1222.2d221222222122222222222
6|200c|UrHcGr>U zz.1l1l11k11k11k12k12.1g111841344.11333369 zzzzzzf zzzzzr2b2g22
6|200c|UrHcSr>G l1l1l1l11k11k11k11k14j117j119j11992222e129 zzzzzzf zzzzc2l2l2l2l2
6|200c|UrHcSr>U 0zzm0k0zo2l9l891233d2499 zzzzzzf zzn2k2zo2l2l21b2e222
6|200c|UrHcBr>S zzzp1l4i1115i1119i11199d11113579 zzzzzzf zzzzc2l2l2l2j222
6|200c|UrHcBr>G zzn1l11k14k15k17k19k192g11129 zzzzzzf zzzp2l2l2l2l2l2
6|200c|UrHcBr>U zzzp1l4l6l7.1d111111961112.11112269 zzzzzzf zzzzc2l2l2l22k2
6|200c|UrHcCr>B zzzo01l1l2l9d0f82e1344499 zzzzzzf zzzo2zn2d1f2h22222
6|200c|UrHcCr>S z1l1l11k11k12j112j116j117i1119h1113921123111113469 zzzzzzf zzzzc2l2l2l2c2d22.2
6|200c|UrHcCr>G zn2l2k12k12k12k12k16k16j11924444111111199 zzzzzzf zn2zzza2z2.22222f2
6|200c|UrHcCr>U zzzzc1k15j135.1g34493.111111224589 zzzzzzf zzzzq2k2j22.2d2c2222
6|200c|UrHr>C zzzp1l4l5l8.2j971111111111379 zzzzzzf zzzzc2l2l2l22d2d22
6|200c|UrHr>B zzzo1l12k16k1712i197a11111111579 zzzzzzf zzzzq2l2l22c1e22
6|200c|UrHr>S 0zzzzp3l8.1h2295a33111122259 zzzzzzf zzzzzd2l2l2
6|200c|UrHr>G 0zzzzp2l6k393b3.12223489 zzzzzzf zzzzzd2k22f22a222
6|200c|UrHr>U zm1zz21j2j11b2a1d1c5.2a1.1a11.185b2c11589 8l8l8j128i2368h12368h12369h12459h25999b1.1.1138997a411133368994173324788889814999799998841. 2l2l2y21z1l2j222i1212j212.2c1112222222222222222222
6|200d|ScGrSr>G zzzzzd5f11c852c1d59 2j1.2i1a2h1.122g1a133i1443h13554g126666c1b126669b1c136679a3c125678448.122233568814488887889994. zzm221i222j2222i12.2i1222i222222g222221222222222222
6|200d|SrGr>S z.1zm4x11i12232b1b2212222a4b1212132535a21432131198.136221.32599 5l7l6l9k19k15k49j369c1d1647.1.3d11677113d2575744411112368688.177637789674a m2z2l2l2k12k12j1.2j222h1.22222d12222222.221222222222
6|200d|BrGr>B zzzo11k11b2h2a3e1b514a11212121.851111b1.1159 4l4l4k16i1236i1236i1236i1126i1258a11d23687113b12236894651112234778914788899989884. 1zm2j222l2k1m1l2k22a2f122222e12222221222222222222
6|200d|BrScGr>B zzo1l1l1k14k18.22h1947a11111114499.123111115799 zzzzzzf zzzzc2l2l212j22b1d2222
6|200d|BrSr>G zzzzc1l4.11h1816d111123983333b145899 zzzzzzf zzzzq1l2.2i2221g1222
6|200d|BrSr>B zzo1z1k11b1g12.13h1514.111b1.23761b12b2259 5l6l6k16j136i1235i1237i1237i1248h11557.13e2688425b1112387623489966999774. m2l2l2l2k12j112l2k12j222a2f2222.2f122222.222222222222
6|200d|CrGr>C zzzzp1m5.3a1c111.5521.11a122158 3l3l3k23j123j123j123j123j347i2439a1e246641411111123679446787788777841 zzzzc1l2k12.2f2212222221222222222
6|200d|CrScGr>C zza1l1l1l1l1l6a1h1916g113982222111123689 zzzzzzf zzo2zz.2l2.2i222h2222
6|200d|CrSr>G zzzzq1l9.1g111871222111144489 zzzzzzf zzzzzd2l22.2.2c22222
6|200d|CrSr>C 1l1zzzn1l1b1g125.2c1111211553431141c59 2l2l2k12j122i1132i1132i1223i1238i1469f1113554.3c111136744434663789994. 1zzzzb2j122i1222.1d1b22222222222222222
6|200d|CrBcGr>C zzzzq1a2i8261111111111298.114a1112689 zzzzzzf zzzzzd2.2j22i222
6|200d|CrBcSr>G zzo1l2l2l2l4l6i11199e1111479 zzzzzzf zzzb2l2z2l2l2k22
6|200d|CrBcSr>C zzzzc3b1h5a1g129.2e11255981111a1112589 zzzzzzf zzzzq2l2i12222i222
6|200d|CrBr>S zz.01l1l1l1l1l3l8.2h15972222112223689 zzzzzzf zza2z2zz.2k22222.1a11a222
6|200d|CrBr>G zzzzc3l6k19.1g34697a11111113489 zzzzzzf zzzzc2l2l2i12222j22
6|200d|CrBr>C zzzp1k1l42i1445.4e1.11298a24141126389 4l5l5k15k15k15k16k15l8j127a1c221123413c1111577.1222252577361. m1zm1l1l1z2k22l2.2d1b1222b22a222222
6|200d|HrGr>H zzzzzc15.2h01543222111c58 4l4l4l4k14j124j124j114j118i1118g111324.1c1111265444555555888941 2l2l2l2zzn2l2l2j1222222.222222222
6|200d|HrScGr>H zn1l1l1l1l1l1l1j11611e11111961122111113689 zzzzzzf zzzzzd2l22i222
6|200d|HrSr>G zzzzq1l9.1h1187b1a1111389 zzzzzzf zzzzzd1l22j22
6|200d|HrSr>H zn1zzl111l1j1b1e111125521331112a258 3l3l3l2k13j133j233i1123i1236h11347h22469.3e22345441114223488741 zn1l1zz.2k22j222.2h2222b2b222222
6|200d|HrBcGr>H zzo1l1l1l1l1a1i7.1j971111333335589 zzzzzzf zzzzzd2l221b21a22222
6|200d|HrBcSr>G zzo1l1l1l2l4l9l82a22111111139 zzzzzzf zzo2l2z2l2l2l2b222222c2
6|200d|HrBcSr>H zzzzq2k28.111111111112971111.12222379 zzzzzzf zzzzzd2l22j22
6|200d|HrBr>S zzzzq3l6.1i197c222233589 zzzzzzf zzzzq1l2l22c21b1222
6|200d|HrBr>G zzzp1l1l1l7.1i497a11a1113489 zzzzzzf zzzzzd2k222i222
6|200d|HrBr>H zzzb1l2k11k13j125.3g22388a12121231479 4l4l4l4k14k14k13k14l8j116i1334.2c11112551a11233466852. zn2l1zm2l2l2l2j1222c21.222222
6|200d|HrCcGr>H zzzzq1i1113.1e1111195c222222689 zzzzzzf zzzzzr2d1d222
6|200d|HrCcSr>G zzzzc1l4l7l92e1112399 zzzzzzf zzzzq2l2l2i2222
6|200d|HrCcSr>H zzzzc1l2l6.1e11111961111c22689 zzzzzzf zzzzzd2l22i222
6|200d|HrCcBr>S zzzb1l1l1l6l8k294f223489 zzzzzzf zzzzq2l2l2k22
6|200d|HrCcBr>G zzzzq2l5k299c111134489 zzzzzzf zzzzzr2h22222
6|200d|HrCcBr>H zzzzc1k17k19.1h11951111.11116689 zzzzzzf zzzzq2l2l2i2222
6|200d|HrCr>B zzo1l3l3l3l3l7.1h12972222222223579 zzzzzzf zzzb2l2l2l2l2k12221.2a2.22222
6|200d|HrCr>S zzzzc2l4l7l99b3111114589 zzzzzzf zzzzzd2l2j222
6|200d|HrCr>G zzo1l1l1l3l3l6.1j97d11111179 zzzzzzf zzzzc2l2l2l21d2d22
6|200d|HrCr>H zzzb1zz.5.1h1.861113111432479 6l6l6l6k16k26k25k26k29j129j124.1f113512111111435752. m1l1z1l2l2l2l2l2l2l22f122222
6|200d|UrGr>U zzzzp1i1b5l55312111211.158 3l3k13j113j113j113j113j113h11226h12436h13454a0.111113345442434343666741 m1l1k1m1z2l2l2j22j2222h2222222.12.22222222
6|200d|UrScGr>U zzzzg1h2a1f111712f1111961111122222369 zzzzzzf zzzzzd2l21k2
6|200d|UrSr>G zzzzzd1l79d22233479 zzzzzzf zzzzzr2e21.22222
6|200d|UrSr>U zzzzq1w1a25444411a11.58 4l4l4l3l4l4l4l4j116i1125i2347h1234741.11336656941 zza2l2z2l2l2j122k222211a22222222
6|200d|UrBcGr>U zza1l2l2l2l2l2l4l991124.11111489 zzzzzzf zzo2l2zz.2l2c2f22
6|200d|UrBcSr>G l0zzzzc2l5.1j992222c11149 zzzzzzf l2zzzzq2l22k2
6|200d|UrBcSr>U zzzp1l1l2a1i6.1h3395f223589 zzzzzzf zzzzzd2k12j222
6|200d|UrBr>S zzzp1l3l4l5l95a12b113799 zzzzzzf zzzzc2l2l2l2j222
6|200d|UrBr>G zz0zn1k01l12k15j11893333111111389 zzzzzzf zzzo1zn2l2.22.2.1d22
6|200d|UrBr>U zzzp1zm5.1i1871111132314369 6l6l6l6l6l6l6l5l8l9i1114.1f112511111224446563. 2l2l2l2l2z1l1l2l2l2k222d22122222
6|200d|UrCcGr>U zzzzq1l6.1i1992222111122389 zzzzzzf zzzzzd2l2k22
6|200d|UrCcSr>G zzzp1l4l4l6l92j99 zzzzzzf zzzzc2l2l2l2l2
6|200d|UrCcSr>U zzzzb1l11k19.1i1991111111123589 zzzzzzf zzzzzd2l2j222
6|200d|UrCcBr>S zzzzc1l5l9l99g12799 zzzzzzf zzzzq2l2l2j222
6|200d|UrCcBr>G zn1l1l1l1l1l1l2k19j2282g22339 zzzzzzf zzzzzr2h2b2
6|200d|UrCcBr>U zzzzc2l3l7.1h11971111133333489 zzzzzzf zzzzc2z2l22d22a2222
6|200d|UrCr>B zzzzq1a1i5.1g12299a11a1222259 zzzzzzf zzzzzd1l2l2
6|200d|UrCr>S zzn0zza1l5k199.111.11144589 zzzzzzf zzn1zzo2l2h12222
6|200d|UrCr>G zzzzc3l3l9k2891111b111459 zzzzzzf zzzzc2z1l2j2.2
6|200d|UrCr>U zzzp1zm5l76.113131131.59 4l5l5l5l5k05l5l5l8l9i1124.0e1144621112243544894. 1l1zm2l2l1l1l2l2l2i12222a22222122222
6|200d|UrHcGr>U 2l2l2l2l2l2l2l2l2l3l9l85.122111111159 zzzzzzf 2l2l2z1l2l2zm2l2l22a1.22e2
6|200d|UrHcSr>G z.1l1l1l1l1l1l1l2l6k199a11b111129 zzzzzzf zn2l2zzza2l2g1c2
6|200d|UrHcSr>U zzzzc1k12j229h1233892222111112499 zzzzzzf zzzzq2j222i22.2b2.2f2
6|200d|UrHcBr>S zzo1l2l2l2l6l8f111111991133c11259 zzzzzzf zzzb2zm2l2l2c2f22
6|200d|UrHcBr>G zzzzc1l5l7l99f133359 zzzzzzf zzzzq2l2l2k22
6|200d|UrHcBr>U zzzzq2l6.1j971222a1333489 zzzzzzf zzzzzd2l22.2d222222
6|200d|UrHcCr>B zzzzc3l4l8l99c111111269 zzzzzzf zzzzc2l2l2l2k22
6|200d|UrHcCr>S zzzb1l3l3l3l7l99a22a1111199 zzzzzzf zzzzzd2l2l2
6|200d|UrHcCr>G zzzzc1k17j118i13394b2c11359 zzzzzzf zzzzq2l2l2l2
6|200d|UrHcCr>U zzo1l1l1l1l1l6.1e2222299a11b122259 zzzzzzf zzzp2zm2g22b2h22a2
6|200d|UrHr>C zn2l2l2l2l2l2l3l5j1189.112c11489 zzzzzzf zn2l1l2l1l1z2l2l2j222
6|200d|UrHr>B zzzzc1l1l9i11189c222224489 zzzzzzf zzzzzd2j1.2d2c2122
6|200d|UrHr>S zzzzq2l9j1189e2445589 zzzzzzf zzzzzd2l2g222222
6|200d|UrHr>G zzn0zza2l9l89b1222222389 zzzzzzf zzzzq1l2l2d2222b22
6|200d|UrHr>U zzzzq2l5j1175a12343232159 4l4l4l4l4k24j124j124j237i1337h14444h155622a1111244684. 2l1l1zzza1k12i2.12i12122d22212222`.split('\n')){const[k,r,c,f]=l.split(' ');m.set(k,[r,c,f])}return m})();
  const NM142=[];for(let i=0;i<169;i++){const a=(i/13)|0,b=i%13;NM142.push(a===b?RANK_CHARS[a]+RANK_CHARS[a]:a>b?RANK_CHARS[a]+RANK_CHARS[b]+'s':RANK_CHARS[b]+RANK_CHARS[a]+'o')}
  const seat142=(pos,n)=>n===2?(pos==='SB'?'S':'G'):pos==='SB'?'S':pos==='BB'?'G':pos==='BTN'?'B':'CHUU'[Math.min(3,behindOf(pos,n)-3)];
  function list142(S){ // écriture courte d'un groupe de mains : 77+, A9s+, KTo-KQo
    const o=[],has=c=>S.has(c),R=RANK_CHARS;
    const runs=(n,name,top)=>{for(let i=n-1;i>=0;){if(!has(name(i))){i--;continue}let j=i;while(j>0&&has(name(j-1)))j--;o.push(i===j?name(i):i===n-1&&top?name(j)+'+':name(j)+'-'+name(i));i=j-1}};
    runs(13,i=>R[i]+R[i],true);for(const s of 'so')for(let h=12;h>0;h--)runs(h,i=>R[h]+R[i]+s,true);return o.join(',')}
  const MEM142=new Map();
  // hist : [{pos,to,callers:[pos]}] relances dans l'ordre ; limp : place de celui qui a complété.
  function solved142(n,eff,hist,me,limp){
    if(eff<25||!PF142.size)return null;
    const S=eff<64?40:eff<142?100:200,m=n===2?2:6;let v='';const L=hist.length;
    const s=hist.map(h=>seat142(h.pos,n)),u=seat142(me,n);
    if(L===1){const b=hist[0].to-(limp?1:m===6&&s[0]==='S'?.5:0);if(b>4.3||b<1.9)return null;if(!limp)v=b<2.24?'a':b>2.87?'b':''}
    if(L>=2){const k=L-1,x=hist[k].to/hist[k-1].to,b='SGUHCB',ip=m===2?s[k]==='S':s[k]!=='S'&&s[k]!=='G'?true:s[k]==='G'&&s[k-1]==='S',c=(hist[k-1].callers||[]).length;
      if(L===2){const f=(x-c)/(ip?3:4);if(f<.55||f>1.75)return null;v=f<.87?'c':f>1.16?'d':''}
      else if(L===3){if(S===40&&hist[2].to>.36*eff)v='j';else if(x<1.8||x>3.1||hist[2].to>.42*eff)return null}else return null}
    let k=v==='j'?'j':'';const jam=v==='j';if(jam)v='';if(limp)k+='Sc';hist.forEach((h,i)=>{k+=s[i]+'r';(h.callers||[]).map(p=>seat142(p,n)).sort((a,b)=>'UHCBSG'.indexOf(a)-'UHCBSG'.indexOf(b)).forEach(p=>{k+=p+'c'})});k+='>'+u;
    const id=m+'|'+S+v+'|'+k;if(MEM142.has(id))return MEM142.get(id);
    const p=PF142.get(id)||PF142.get(m+'|'+S+'|'+k);if(!p){MEM142.set(id,null);return null}
    const open=t=>t.replace(/[a-z]/g,c=>'.'.repeat(c.charCodeAt(0)-95)),A=open(p[jam?1:0]),B=open(p[jam?0:1]),F=open(p[2]||''),loss=new Map();
    const R={r:new Set(),e:new Set(),f:new Map()},C={r:new Set(),e:new Set(),f:new Map()},near=new Set();
    for(let i=0;i<169;i++){const c=NM142[i];loss.set(c,+F[i]||0);const q=x=>x==='.'?0:+x/9,a=q(A[i]),b=q(B[i]),t=a+b;R.f.set(c,a);C.f.set(c,b);if(A[i]==='0'||B[i]==='0')near.add(c);
      if(a>=.64||a>=.4&&a>=b&&t>=.55)R.r.add(c);else if(a>=.2)R.e.add(c);
      if(b>=.64||b>=.4&&b>a&&t>=.55)C.r.add(c);else if(b>=.2)C.e.add(c);
      if(t>=.55&&!R.r.has(c)&&!C.r.has(c)){(a>=b?R:C).r.add(c);(a>=b?R:C).e.delete(c)}}
    for(const x of[R,C]){x.txt=list142(x.r);x.etxt=list142(x.e)}
    const o={raise:R,call:C.r.size+C.e.size?C:null,near,loss,key:id};MEM142.set(id,o);return o;
  }
  // Relit les relances d'avant le flop. Rien si un joueur couché avait relancé : la suite exacte n'est plus connue.
  function hist142(d){
    const all=[{pos:d.pos,line:d.line},...d.opps],R=[],lim=[];
    for(const p of all)for(const a of p.line||[])if(a[0]===0){if(a[1]==='raise')R.push({pos:p.pos,to:a[2],callers:[]});else if(a[1]==='call'&&a[2]<=1)lim.push(p.pos)}
    R.sort((x,y)=>x.to-y.to);if(R.length!==d.raiseCount)return null;
    if(R.length&&Math.abs(R[R.length-1].to-d.currentBet)>.01)return null;
    if(lim.length>1||lim.length&&lim[0]!=='SB'||d.limpers>lim.length)return null;
    for(const p of all)for(const a of p.line||[])if(a[0]===0&&a[1]==='call'){const h=R.find(x=>Math.abs(x.to-a[2])<.01);if(h)h.callers.push(p.pos)}
    if(R.slice(0,-1).some(h=>h.callers.length>1)||R.length&&R[R.length-1].callers.length>1)return null;
    return{R,limp:lim.length>0};
  }
  function spot142(d){
    const s=d.raiseCount<3?preSpot(d):{kind:'vs4',raise:CH.vs4.raise,call:CH.vs4.call,raiseWord:'relancer à tapis',ctx:'Ton adversaire a relancé une troisième fois.'};
    const eff=Math.min(d.stack+d.bet,Math.max(...d.opps.map(o=>o.stack+o.bet))),h=d.tournament?null:hist142(d);if(!h)return s;
    if(!d.raiseCount&&d.pos!=='SB'&&d.pos!=='BB'&&behindOf(d.pos,d.n)>5)return s;
    if(d.pos!=='SB'&&d.pos!=='BB'&&h.R.some(x=>x.pos!==d.pos&&seat142(x.pos,d.n)===seat142(d.pos,d.n)))return s;
    const t=solved142(d.n,eff,h.R,d.pos,h.limp);if(!t)return s;
    const o={...s,raise:t.raise,call:t.call,th142:t,near:null};
    // Payer à froid derrière un premier payeur : le calcul ne le propose pas, le tableau habituel reste valable.
    if(d.raiseCount===1&&h.R[0].callers.length&&d.pos!=='BB'||d.raiseCount===2&&!h.R.some(x=>x.pos===d.pos||x.callers.includes(d.pos))&&s.call){
      const c=s.call,e=new Set([...c.r,...c.e].filter(x=>!t.raise.r.has(x)));o.call={r:new Set([...c.r].filter(x=>!t.raise.r.has(x))),e:new Set([...e].filter(x=>!c.r.has(x))),txt:c.txt,etxt:c.etxt}}
    return o;
  }
  function chartVerdict(d) {
    const a = d.action.type;
    const cls = handClassName(d.hole);
    const hand = cardsStr([...d.hole].sort((a,b)=>b-a));
    const spot = spot142(d), T142 = spot.th142;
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
      } else if (d.raiseCount >= 1 && !(T142&&d.raiseCount===3&&2.3*d.currentBet>=.42*eff) && (!d.action.allIn||eff>(d.raiseCount===1?60:4.5*d.currentBet))) {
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
        if(T142?d.pos==='SB'&&!d.limpers&&(inC||edgeC):d.n===2&&!strong&&(inC||edgeC||edgeR||inR)){label='bon';why=lead+'Compléter pour un demi-bb te permet de voir un flop à bas prix si la grosse blinde checke.';tags.push('pre-ok')}
        else if (inR) { label = 'acceptable'; why = lead + 'Elle est dans la range de relance : relancer prend l\'initiative au lieu de limper.'; tags.push('pre-passif'); }
        // V13.3 · Suivre derrière des joueurs déjà entrés est un vrai choix avec les petites paires et les mains assorties.
        else if (spot.kind === 'iso' && (inC || edgeC)) { label = 'bon'; why = lead + 'Suivre à bas prix derrière d’autres joueurs convient à ce type de main.'; tags.push('pre-ok'); }
        else if (edgeR && d.pos === 'SB' && !d.limpers) { label = 'mixte'; why = lead + 'Main limite : compléter, relancer ou se coucher se valent presque.'; tags.push('pre-ok'); }
        else if (edgeR || inC || edgeC) { label = 'acceptable'; why = lead + (spot.kind === 'iso' ? 'Suivre derrière les limpers est jouable avec ce type de main, mais relancer ou se coucher reste plus simple.' : 'Main limite : relancer ou se coucher est plus standard que limper.'); tags.push('pre-passif'); }
        else { label = 'erreur'; why = lead + 'Trop faible pour jouer depuis ' + d.pos + ' : le limp perd de l\'argent sur le long terme.'; tags.push('pre-large'); }
      } else if ((inC || edgeC) && inR) { label = 'bon'; why = lead + 'Payer se défend, mais elle est assez forte pour ' + spot.raiseWord + ' : c\'est le jeu le plus courant.'; tags.push('pre-ok'); }
      else if (inC || edgeC) { label = 'bon'; why = lead + (inC ? 'Elle est dans la range de call à cette position et à ce prix.' : 'Main limite : payer ou se coucher se défendent.'); tags.push('pre-ok'); }
      else if (inR && (spot.kind === 'vs3'||T142&&spot.kind==='vs4') && strong) { label = 'mixte'; why = lead + 'Payer cache sa force ; relancer se défend aussi.'; tags.push('pre-ok'); }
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
    if(T142&&label==='erreur'&&T142.near.has(cls)&&(a==='call'||a==='raise'&&!huge13))label='acceptable';
    if(T142&&a==='call'&&inR&&!inC&&!edgeC&&label==='mixte'&&T142.call&&T142.call.f.get(cls)<.05)label='acceptable';
    if(label==='bon' && (a==='raise'?edgeR:a==='call'?edgeC:!inR&&!inC&&(edgeR||edgeC))) label='mixte';
    if(tags.includes('taille')&&edgeR&&a==='raise')ideal='raise';
    if(tags.includes('taille') && ideal==='raise') words.raise='Ajuster le montant';
    const metrics = [spot.ctx];
    metrics.push('Range de relance : ' + rangeLabel(R) + ' (≈ ' + pct(shareOf(R.r)) + ')');
    if (C && C.txt) metrics.push('Range de call : ' + rangeLabel(C));
    if(T142&&a==='fold'&&label==='erreur'&&T142.loss.get(cls)<2)label=T142.loss.get(cls)?'acceptable':'mixte';
    const tier = label==='erreur' && a==='fold' && d.raiseCount<=1 && /^(AA|KK|QQ|AKs|AKo)$/.test(cls) ? 'gaffe' : '';
    const steal=steal13(d);
    if(steal){const was=ideal;ideal='raise';words.raise='Ouvrir à 3 bb';if(a==='raise'&&d.action.to<=4)label='bon';else if(a==='fold'&&was!=='raise')label='mixte'}
    return { street: 0, t142:T142?{jam:d.raiseCount===3&&2.3*d.currentBet>=.42*eff,bluff:d.raiseCount>1?!/^(AA|KK|QQ|JJ|TT|AKs|AKo|AQs|AQo|AJs|KQs)$/.test(cls):d.raiseCount===1&&!/^(AA|KK|QQ|JJ|TT|99|88|AKs|AKo|AQs|AQo|AJs|AJo|ATs|KQs|KQo|KJs)$/.test(cls)}:null, plan95:ideal, label, tier, huge13, steal13:steal, situation: situationText(d), did: didText(d), better: words[ideal], why, metrics, tags, cost: 0 };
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
      const oa=opts.map(o=>o.evs[0]),lost=(Math.max(...oa)-oa[mi])/P,xp=!d.exp13||(d.level||3)>=4,room=mine.id==='call'?(eq>=req*(xp?.75:.88)?2:eq>=req*(xp?.55:.65)?1:0):xp?2:mine.id==='raise'||mine.id==='bet'?(lost<=.15?2:lost<=.35?1:0):lost<=.45?2:1;
      if(room===2&&(tl<=.012||f>=.12&&tl<=.04))up('mixte');else if(room&&tl<=.05)up('acceptable');
      if(mine.id==='call'&&room<2&&(label==='bon'||label==='mixte'||label==='excellent'))label=room?'acceptable':'erreur';
      // Relancer là où l'équilibre ne relance presque jamais : jouable parfois, mais pas à féliciter.
      if(mine.id==='raise'&&best.id!=='raise'&&opts.reduce((s,o,i)=>s+(o.id==='raise'?deep.th[i].freq:0),0)<.1&&(label==='bon'||label==='mixte'||label==='excellent')){label='acceptable';th139=''}
      if(tl>=.1&&gap>.02*P&&(label==='bon'||label==='mixte'||label==='excellent')&&mine!==best)label='acceptable';
      if(tl>=.3&&gap>.12*P&&label==='acceptable')label='erreur';
      // Ce que ce joueur-là permet de gagner en plus, à part du conseil de base.
      const av=opts.map(o=>o.evs[0]),k=av.indexOf(Math.max(...av));
      if(d.exp13&&n===1&&opts[k].id!==best.id&&av[k]-av[opts.indexOf(best)]>.12*P&&tv[k]>=Math.max(...tv)-.25*P)read139=opts[k].id;
    }
    // Relance sans vraie main ni tirage, alors que payer ou se coucher fait mieux : une imprécision, pas un choix validé.
    if(n===1&&!river&&facing&&!deep.known&&mine.id==='raise'&&best.id!=='raise'&&mine.eqC<.42&&!draw&&gap>.03*P&&label==='mixte'){label='acceptable';th139=''}
    // Pot surrelancé, ni paire ni tirage, et mieux vaut se coucher : relancer coûte cher (rejoué contre les bots).
    if(!river&&!deep.known&&mine!==best&&mine.id==='raise'&&best.id==='fold'&&best.ev-mine.ev>.1*P&&(d.role==='aggr'||d.opps.some(o=>o.pre==='aggr'))&&catOf(evaluate(d.hole.concat(d.board)))<=catOf(evaluate(d.board))&&!fastDraw(d.hole,d.board)){label='erreur';th139=''}
    // Bonne relance à une taille courante (de 2,3 à 4,5 fois la mise) : la taille seule n'est jamais une faute.
    if(!river&&!deep.known&&mine!==best&&mine.id==='raise'&&best.id==='raise'&&(label==='acceptable'||label==='erreur')&&mine.amt>=2.3*d.currentBet&&mine.amt<=4.5*d.currentBet&&best.ev-mine.ev<=.45*P)label='mixte';
    // Miser avant celui qui a l'attaque : possible, mais ce n'est pas le jeu habituel.
    if(n===1&&!river&&!deep.known&&mine.id==='bet'&&lead139(d)&&(label==='bon'||label==='excellent'||label==='mixte')){label='mixte';th139='donk'}
    // V14.2 · En duel, le calcul en direct donne la perte réelle de chaque choix. La note suit cette perte :
    // un choix que l'équilibre joue est validé, une petite perte est une imprécision, une vraie perte est une erreur.
    if(deep.th&&!deep.known&&!huge13&&n<=2){
      const tv=deep.th.map(x=>x.ev),tl=(Math.max(...tv)-tv[mi])/P,f=deep.th[mi].freq,oa=opts.map(o=>o.evs[0]),lost=(Math.max(...oa)-oa[mi])/P,lv=d.exp13?d.level||3:4,rk=['erreur','acceptable','mixte'];
      const F=opts.reduce((s,o,i)=>s+(o.id===mine.id?deep.th[i].freq:0),0),tol=[0,n===1?.02:.03,.016,.012][d.street],fine=tl<=tol||(mine.id==='fold'?F>=.3:f>=.1)&&tl<=.04||F>=.35&&tl<=.05;
      // Écart type, entre les six parts du calcul, de la perte annoncée : si elle peut venir du hasard du calcul, ce n'est pas une erreur.
      const bt=deep.th[tv.indexOf(Math.max(...tv))].b,bm=deep.th[mi].b,df=bt&&bm?bt.map((v,i)=>(v-bm[i])/P):[0],av2=df.reduce((x,y)=>x+y,0)/df.length,doubt=Math.min(.08,Math.sqrt(df.reduce((x,y)=>x+(y-av2)**2,0)/Math.max(1,df.length-1)));
      let g=fine?2:tl-doubt<=(d.street===1&&!d.toCall&&mine.amt!=null&&mine.amt<=.45*P?.1:.065)||F>=.3&&tl<=.15?1:0;
      // Contre des joueurs moins forts, ce qui les bat vraiment compte aussi : le conseil et la note tiennent compte des deux.
      if(lv<4){if(g<2&&lost<=.015)g++;if(!g&&(gap<.05*P||lost<=.05))g=1;if(g===2&&lost>.3&&gap>.15*P)g=1}
      else if(!g&&gap<.03*P)g=1;
      if(g===1&&F>=.5&&tl<=.08)g=2;
      // Dans un tout petit pot, un écart de quelques centimes de blinde ne mérite pas le mot « erreur ».
      if(!g&&(tl*P<.3||gap<.15))g=1;
      if(th139==='donk'&&F>=.35)th139='';
      if(mine===best){
        if((g<1||F<.2)&&label==='excellent')label='bon';if(label==='acceptable'||label==='erreur')label='mixte';
        // « C'est serré » seulement quand ça l'est vraiment : si le calcul joue presque toujours ce choix, il est tout simplement bon.
        if(label==='mixte'&&F>=.8&&opts.every((o,i)=>o.id===mine.id||(Math.max(...tv)-tv[i])/P>.012))label='bon';
      }
      else{if(!(g===2&&(label==='bon'||label==='excellent')))label=rk[g];th139=g===2&&best.id!==mine.id?'eq':''}
    }
    let read142=null;
    if(deep.real&&!deep.known&&!huge13&&mine!==best&&(label==='acceptable'||label==='erreur')&&mine.id!==best.id){
      read142=read142of(d,deep.real,opts,mi,opts.indexOf(best),P,focus);
      if(read142?.k==='calls'&&eq<.5)read142=null;
      if(read142){label='excellent';th139=''}
    }
    // V5 : exceptionnel = décision difficile qui bat nettement la suivante ; grosse erreur = écart énorme avec le meilleur choix.
    const tier = label==='excellent' && !read142 && margin>=Math.max(3,P*.3) && (mine.id!=='fold' || heroCls==='strong' || heroCls==='top') && (mine.id!=='bet' || (mine.amt-d.bet)>=P*.6) ? 'brillant' : label==='erreur' && gap>=Math.max(4,P*.45) ? 'gaffe' : '';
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
    return { street: d.street, plan95:best.id, alt95:alt?.name, amount95:best.amt, value95:best.eqC>=.5, label, tier, huge13, soft13:fort13?'fort':soft13, th139, read139, read142, act139:mine.id, mval139:mine.eqC>=.5, altId139:alt?.id, fine139:[...new Set(opts.map(o=>o.id))].filter(id=>{const v=Math.max(...opts.filter(o=>o.id===id).map(o=>o.ev));return best.ev-v<=.05*P&&(id!=='call'||eq>=req-.02)&&(id!=='fold'||eq<=req+.08)&&(id!=='raise'&&id!=='bet'||v>=best.ev-.02*P)&&(!deep.th||n>2||d.exp13||(()=>{const tv=deep.th.map(x=>x.ev),m=Math.max(...tv);return opts.some((o,i)=>o.id===id&&((m-tv[i])/P<=.012||deep.th[i].freq>=(id==='fold'?.3:.1)&&(m-tv[i])/P<=.04))})())}), readVal139:read139&&opts.some(o=>o.id===read139&&o.eqC>=.5), known13: deep.known&&{id:deep.known.id,weak:deep.known.weak}, situation: situationText(d), did: didText(d), better, why, drawText, metrics, tags, eq, req, cost: gap, opts13: opts.map(o=>({id:o.id,amt:o.amt,name:o.name,ev:o.ev})) };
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
        higher?(d.toCall?'Avant de payer, cherche quelles mains moins fortes miseraient encore.':window.PKi18n?.lang?.()==='en'?'With a medium pair, a small pot suits you.':'Avec une paire moyenne, un petit pot te va bien.'):'Avec une seule paire, adapte la taille du pot aux mains moins fortes qui peuvent payer.'];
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
          k==='check'?(e>=.62?T('Avec une bonne main, checker peut laisser l’autre bluffer.','With a good hand, checking can let the other player bluff.'):e<.35||e<.6&&d.hole[0]>>2!==d.hole[1]>>2&&!d.hole.some(h=>d.board.some(b=>b>>2===h>>2))?e>=.5?T('Sans paire, garde un petit pot.','Without a pair, keep the pot small.'):T('Avec une main faible, inutile de bluffer à chaque fois.','With a weak hand, you don’t need to bluff every time.'):T('Avec une main moyenne, garde un petit pot.','With a medium hand, keep the pot small.')):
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
        'Tu parles en dernier. Tu peux voir la prochaine carte sans payer.'):(x.eq||0)>=.78&&d.street<3?(multi?'Ta main est forte. Checker laisse les autres miser, puis tu peux relancer.':'Ta main est forte. Checker laisse ton adversaire miser, puis tu peux relancer.'):(x.eq||0)>=.6&&d.street<3?(window.PKi18n?.lang?.()==='en'?'Your hand is good, but it can be beaten. Checking keeps the pot small.':'Ta main est bonne, mais elle peut être battue. Checker garde un petit pot.'):'Checker te permet de voir ce que '+(multi?'les autres font':'ton adversaire fait')+' avant d’engager plus de jetons.';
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
    const four142=d.street===0&&d.raiseCount===3&&d.canRaise&&d.opps.length===1&&!short&&!!spot142(d).th142;
    const locked=d.street===0 && d.raiseCount>0 && !d.canRaise && d.opps[0].stack>0 && d.stack>d.toCall;
    if (d.tournament) {
      x = skip('Cette structure de mises sort du modèle de cash game.', ['Confiance faible']);
      x.did=didText(d); x.situation=situationText(d);
    } else if (short || d.street===0 && (unusualPre&&!four142 || locked || d.opps.length>1&&sidePot)) {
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
      }else if(d.street&&d.street<3&&x.simple&&x.label!=='mixte'&&!d.toCall)x.simple+=' '+(window.PKi18n?.lang?.()==='en'?(button?'You act last.':'The button acts after you.'):button?'Tu es le dernier à parler.':'Le bouton joue après toi.');
    }
    refine10(d,x);
    shortWords13(d,x);
    knownWords13(d,x);
    theory139(d,x);
    if(d.street&&d.action.type==='check'&&x.plan95==='bet'&&['erreur','acceptable'].includes(x.label)&&/compte sur un abandon|relies on winning/.test(x.simple))x.simple=(d.street===3?(window.PKi18n?.lang?.()==='en'?'Your hand rarely wins at showdown. ':'Ta main gagne rarement si tu montres tes cartes. '):'')+(window.PKi18n?.lang?.()==='en'?'Here, a bet often makes them fold.':'Ici, une mise fait souvent coucher.');
    if(!d.street&&x.label==='mixte'&&/reste trop faible|peu de chances de bien/.test(x.simple))x.simple=pre139(d,x,fmt(d.toCall)+' bb');
    names139(d,x);
    close139(d,x);
    praise142(d,x);
    pre142txt(d,x);
    x.legalMoves=legalMoves;
    return x;
  }

  // Les tableaux distinguent mains standard et mains limites, sans fréquences solveur.
  function firstOpportunity(raws, results) {
    const d=raws[0];
    if (!d || d.street!==0 || results[0].label==='neutre' || !d.canRaise ||
        d.stack<20 || d.toCall>=.35*d.stack || d.raiseCount>1) return null;
    const spot=spot142(d), cls=handClassName(d.hole);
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
  function range13(o,d,model,prior){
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
      let w=0;if(prior)w=prior[i*52+j];else{w=.0015+P[ctx+CLASS13[i*52+j]];w*=w} // racine carrée stockée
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
  // La faiblesse doit être réelle (mesurée sur les habitudes de ce joueur) et le coup doit rapporter nettement plus que la théorie.
  function read142of(d,R,opts,i,j,P,focus){
    if(d.opps.some(o=>!o.profile||o.profile==='humain'))return null;
    const o=R[i],t=R[j],n=d.opps.length,top=Math.max(...R.map(x=>x.ev)),gain=o.ev-t.ev,L=READ142;
    if(!(gain>Math.max(L.bb,L.pot*P,L.nz*R.nz(i,j)))||o.ev<top-.04*P)return null;
    // Les deux façons de l'estimer doivent être d'accord sur le sens, pour ne pas féliciter un hasard.
    if(!(o.evs[0]-t.evs[0]>L.pot*P))return null;
    const up=o.amt!=null,df=up&&o.fA!=null&&o.fB!=null?o.fA-o.fB:0,de=R.eA-R.eB,bt=t.amt!=null&&t.fA!=null&&t.fB!=null?t.fA-t.fB:0;let k='';
    if(up&&o.cA<.5&&df>=L.f)k='folds';
    else if(up&&o.cA>=.5&&(df<=-L.f||o.cA-o.cB>=L.e))k='calls';
    else if(o.id==='call'&&t.id!=='call'&&de>=L.e)k='bluffs';
    else if(o.id==='fold'&&de<=-L.e&&gain>2*Math.max(L.bb,L.pot*P))k='strong';
    else if((o.id==='check'||o.id==='call')&&t.amt!=null&&t.cA<.5&&bt<=-L.f)k='calls';
    if(!k)return null;
    const who=focus.profile,lv=d.level||3;
    if(k==='bluffs'&&(n>1||who==='passif'||who==='serre'||o.id!=='call'||t.id==='raise'))return null;
    if(k==='strong')return null;
    if(k==='folds'&&(t.id==='call'||n===1&&who==='loose'))return null;
    if(k==='calls'&&(o.id==='check'||o.id==='call'||n>1||who==='serre'||who==='regulier'||lv===1||lv===3||gain<1.6*Math.max(L.bb,L.pot*P)))return null;
    const pr=d.toCall/(d.pot+d.toCall),em=(R.eA+R.eB)/2;
    if(o.id==='fold'&&Math.max(R.eA,R.eB,em)>=pr-.02)return null;
    if(o.id==='call'&&em<pr)return null;
    if(k==='calls'&&o.amt!=null&&Math.min(R.eA,em)<.5)return null;
    // Payer avec trop peu de chances n'est jamais une belle lecture.
    if(o.id==='call'&&R.eA<(d.street===3?1:.9)*d.toCall/(d.pot+d.toCall))return null;
    return{k,name:n===1||k==='bluffs'||k==='strong'?focus.name:'',plan:t.id,gain};
  }
  const READ142={bb:.4,pot:.1,nz:1.6,f:.1,e:.05};
  function pre142txt(d,x){
    const t=x.t142;if(!t)return;const en=window.PKi18n?.lang?.()==='en',jam=en?'Raise all-in':'Relancer à tapis',a=d.action;
    if(t.jam&&x.plan95==='raise'){x.amount95=d.maxTo;if(/^(Relancer|Raise)/.test(x.better||''))x.better='Relancer à tapis';
      if(a.type==='raise'&&a.to<d.maxTo-1e-9&&x.label==='bon'){x.label='mixte'}}
    if(!t.jam&&d.raiseCount===3&&x.plan95==='raise'&&/tapis|all-in/i.test(x.better||'')&&!a.allIn){const z=x.amount95&&x.amount95<d.maxTo-1e-9?x.amount95:Math.round(4.6*d.currentBet)/2;if(z<.8*d.maxTo)x.better='Relancer à '+fmt(z)+' bb'}
    if(a.type!=='raise'&&/^(Faire un [345]-bet|(Make a )?[345]-bet)$/.test(x.better||'')){const z=x.amount95||Math.min(d.maxTo,Math.round(2*d.currentBet*(d.raiseCount>=2?2.3:d.pos==='BB'||d.pos==='SB'&&d.n>2?4:3))/2);x.better='Relancer à '+fmt(z)+' bb'}
    if(t.bluff&&x.plan95==='raise'&&/assez forte pour relancer|strong enough|raise for value|parmi les meilleures possibles|one of the best you can have/.test(x.simple)){
      x.simple=en?'Raising often wins the pot right away. If someone calls, your hand still has good chances.':'Relancer gagne souvent le pot tout de suite. Si on te paie, ta main garde de vraies chances.';x.why=x.simple;if(/toutes meilleures mains|very best hands/.test(x.lesson||''))x.lesson=en?'Mix in a few bluffs, so your raises stay hard to read.':'Glisse quelques bluffs, pour que tes relances restent difficiles à lire.'}
  }
  function praise142(d,x){
    const r=x.read142;if(!r)return;
    const en=window.PKi18n?.lang?.()==='en',one=!!r.name,who=r.name||(en?'your opponents':'tes adversaires');
    const W={folds:[one?'se couche trop':'se couchent trop',one?'folds too much':'fold too much','Quand un joueur se couche trop, mise plus souvent.','When a player folds too much, bet more often.'],
      calls:[one?'paie trop':'paient trop',one?'calls too much':'call too much','Contre un joueur qui paie trop, mise tes bonnes mains et bluffe peu.','Against a player who calls too much, bet your good hands and bluff rarely.'],
      bluffs:['bluffe trop','bluffs too much','Contre un joueur qui bluffe trop, paie plus souvent.','Against a player who bluffs too much, call more often.'],
      strong:['ne mise que ses très bonnes mains','only bets very good hands','Quand un joueur prudent mise, couche tes mains moyennes.','When a careful player bets, fold your medium hands.']}[r.k];
    const P={fold:['on se couche','you fold'],call:['on paie','you call'],check:['on checke','you check'],bet:['on mise','you bet'],raise:['on relance','you raise']}[r.plan],wf=r.name||'tes adversaires',we=r.name||'your opponents';
    r.fr='Génial, tu as vu qu'+(/^[AEIOUHÉÈÊÎÔaeiouhéèêîô]/.test(wf)?'’':'e ')+wf+' '+W[0]+'\u00a0! En théorie, '+P[0]+' ici.';r.en='Great, you spotted that '+we+' '+W[1]+'! In theory, '+P[1]+' here.';
    x.simple=en?r.en:r.fr;
    x.lesson=en?W[3]:W[2];x.move139='';x.alt95='';
  }
  function theory139(d,x){
    const k=x.th139;if(!k||x.label!=='mixte'&&x.label!=='acceptable')return;
    const T=(fr,en)=>window.PKi18n?.lang?.()==='en'?en:fr,e=x.eq||0,set=(a,b,c,z)=>{x.simple=T(a,b);x.lesson=T(c,z)};
    if(k==='eq'){
      const a=x.act139,b=x.plan95,ok=x.label==="mixte";
      if(a==='fold')set(ok?'À ce prix, te coucher est un bon choix avec cette main.':'Te coucher se défend. Continuer rapporterait un peu plus ici.',ok?'At this price, folding this hand is a good choice.':'Folding is fine. Continuing would earn a little more here.',d.street===3?'À la dernière carte, garde tes meilleures mains pour payer.':'Il reste des cartes et peut-être des mises à payer\u00a0: continue surtout avec une main qui peut s’améliorer.',d.street===3?'On the last card, keep your best hands to call with.':'More cards and maybe more bets are coming: continue mostly with hands that can improve.');
      else if(a==='call')set(b==='raise'?'Payer est solide ici. Relancer gagne parfois plus.':'Payer se défend\u00a0: ta main bat ses bluffs.',b==='raise'?'Calling is solid here. Raising sometimes wins more.':'Calling is fine: your hand beats their bluffs.','Payer de temps en temps évite de te faire voler le pot.','Calling now and then stops others from stealing the pot.');
      else if(a==='check')set(d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n))?'Checker est un bon choix\u00a0: tu vois les cartes sans rien payer.':(x.eq||0)<.35?'Checker est un bon choix\u00a0: inutile de bluffer à chaque fois.':'Checker est un bon choix\u00a0: tu peux encore répondre s’il mise.',d.opps.every(o=>postflopRank(o.posIdx,d.n)<postflopRank(d.posIdx,d.n))?'Checking is a good choice: you see the cards for free.':(x.eq||0)<.35?'Checking is a good choice: no need to bluff every time.':'Checking is a good choice: you can still respond if they bet.',d.street===3?'À la dernière carte, mise surtout tes très bonnes mains et quelques bluffs.':'Mise surtout tes bonnes mains et tes meilleurs tirages, checke le reste.',d.street===3?'On the last card, bet mostly your very good hands and a few bluffs.':'Bet mostly your good hands and best draws, and check the rest.');
      else set((x.mval139?'Des mains moins fortes peuvent payer. ':'Ici, tu comptes surtout sur un abandon. ')+(!x.fine139?.includes(b)?'':b==='check'?'Checker se défend aussi.':b==='fold'?'Te coucher se défend aussi.':b==='call'?'Payer se défend aussi.':''),(x.mval139?'Weaker hands can call. ':'Here you mostly rely on a fold. ')+(!x.fine139?.includes(b)?'':b==='check'?'Checking is fine too.':b==='fold'?'Folding is fine too.':b==='call'?'Calling is fine too.':''),x.mval139?'Mise quand des mains moins fortes peuvent payer.':'Un bluff est rentable s’il fait coucher assez souvent de meilleures mains.',x.mval139?'Bet when weaker hands can call.':'A bluff pays off when it makes better hands fold often enough.');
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
    if(a==='call')return fold?T('Cette main est à la limite. Payer '+price+' se défend, te coucher aussi.','This hand sits on the line. Calling '+price+' is fine, and so is folding.'):raise?/^(AA|KK|QQ|AKs|AKo)$/.test(handClassName(d.hole))?T('Payer '+price+' se défend et cache ta force. Relancer marche bien aussi.','Calling '+price+' is fine and hides your strength. Raising also works well.'):T('Payer '+price+' se défend. Relancer marche bien aussi.','Calling '+price+' is fine. Raising also works well.'):T('Payer '+price+' se défend avec cette main.','Calling '+price+' is fine with this hand.');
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
    if(d.street&&d.opps.length<=2&&opts.length>1&&opts.every(o=>o.freq!=null)){
      const lv=d.exp13?d.level||3:4,P=d.pot,tb=Math.max(...opts.map(o=>o.evs[1])),F=o=>opts.reduce((s,z)=>s+(z.id===o.id?z.freq:0),0),fair=opts.filter(o=>o.amt==null||tb-o.evs[1]<=(lv>=4&&F(o)<.1?.015:lv>=3?.08:.2)*P),L=fair.length?fair:opts,b=L.reduce((x,y)=>y.safe>x.safe?y:x);
      const near=L.filter(o=>b.safe-o.safe<=(lv>=4?.05:lv>=3?.03:.01)*P),top=Math.max(...near.map(F));
      const r=near.filter(o=>F(o)>=top-1e-9).reduce((x,y)=>y.safe+.02*P*y.freq>x.safe+.02*P*x.freq?y:x),k=r.id==='raise'&&d.street<3&&d.opps.length===1&&opts.find(o=>o.id==='call');
      return k&&r.evs[1]-k.evs[1]<.01*P?k:r;
    }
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
  // Part du calcul théorique dans le conseil : plus les adversaires jouent bien, plus elle compte.
  const W142=d=>globalThis.WX142??(!d.exp13?1:(d.level||3)>=4?.85:(d.level||3)>=3?.5:.3);
  function deep13(raw,cs,opt={}){
    const d=canon13(raw),th142=opt.fast?null:theory142(raw,cs)||theory3(raw,cs),live142=!!(th142&&th142.every(Boolean)),th=live142?th142:opt.fast?null:river13(d,cs),eq139=!live142&&!!(th&&th.every(Boolean)),w=d.street&&!d.exp13?1:eq139?((d.level||3)>=4?.9:(d.level||3)>=3?.6:.5):d.street===3&&(d.level||3)>=4?.7:.5,a=mindEval(d,cs,{samples:1880,smart:1,...opt}),b=mindEval(d,cs,{samples:1316,smart:1,...opt,model:d.n===2?'m2':'m',balanced:true});
    const mix=(x,y)=>x==null?x:(1-w)*x+w*y;
    if(eq139)b.opts.forEach((o,i)=>{o.mev=o.ev;o.ev=th[i].ev;o.freq=th[i].freq});
    const opts=a.opts.map((o,i)=>({...o,ev:mix(o.ev,b.opts[i].ev),fold:mix(o.fold,b.opts[i].fold),eqC:mix(o.eqC,b.opts[i].eqC),evs:[o.ev,b.opts[i].ev],freq:b.opts[i].freq}));
    let real142=null;
    if(d.street&&!d.exp13&&!opt.fast){
      real142=a.opts.map((o,i)=>{const z=b.opts[i],m=(x,y)=>x==null||y==null?x??y:(x+y)/2;return{...o,ev:m(o.ev,z.mev??z.ev),evs:[o.ev,z.mev??z.ev],fold:m(o.fold,z.fold),fA:o.fold,fB:z.fold,cA:o.eqC,cB:z.eqC}});
      cal139(d,real142,(a.eq+b.eq)/2);real142.eA=a.eq;real142.eB=b.eq;real142.nz=(i,j)=>i===j?0:Math.hypot(a.noise(a.opts[i],a.opts[j]),b.noise(b.opts[i],b.opts[j]))/2;
    }
    const E13=mix(a.eq,b.eq),c13=d.toCall,Pc=d.pot+c13;
    if(d.street){const v=opts.map(o=>o.ev);cal139(d,opts,E13);if(w>.5)opts.forEach((o,i)=>{if(o.ev!=null){const k=(o.ev-v[i])*(1-2*(1-w));o.ev-=k;o.evs=o.evs.map(e=>e-k)}})}
    if(live142&&d.toCall&&(d.opps.length+(d.opps.length===1?(d.gone||[]).length:0)===2||d.street===1&&d.opps.length===1&&d.bet>0)){const f=cs.findIndex(c=>c.id==='fold'),k=cs.findIndex(c=>c.id==='call'),F=th[f],K=th[k];if(F&&K&&F.ev>=Math.max(...th.map(x=>x.ev))-1e-9&&K.ev<F.ev&&E13>c13/Pc+.05&&(F.freq<.35&&K.freq>=.5||K.ev>-.04*d.pot&&K.freq>=.25)){const m=(F.freq+K.freq)/2;th[f]={...F,freq:m};th[k]={...K,ev:F.ev+.002*d.pot,freq:m+1e-6}}}
    if(live142){const u=W142(d);opts.forEach((o,i)=>{o.ev=(1-u)*o.ev+u*th[i].ev;o.evs=[o.evs[0],th[i].ev];o.freq=th[i].freq})}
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
    return{opts,eq:kn?kn.E:mix(a.eq,b.eq),noise,seen,known:kn,th:eq139||live142?th:null,real:real142};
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
      x.simple=x.eff13>30?(en?'Your hand is one of the best you can have here. Put the chips in.':'Ta main est parmi les meilleures possibles ici. Mets tes jetons au milieu.'):en?'All-in, you can win the pot right away. If called, your hand still has real chances.':'À tapis, tu peux gagner le pot tout de suite. Si tu es payé, ta main garde de vraies chances.';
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
      if(b==='raise'){let t=x.amount95;if(!t){const m=/([\d,]+) bb/.exec(x.better||'');if(m)t=+m[1].replace(',','.')}return{type:'raise',amount:t||(d.raiseCount?Math.min(d.maxTo,Math.round(2*d.currentBet*(d.raiseCount>=2?2.3:d.pos==='BB'||d.pos==='SB'&&d.n>2?4:3))/2):2.5+d.limpers)}}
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
  // V14.2 · Calcul en direct : les deux jeux de mains possibles s'affrontent jusqu'à ce que plus aucun joueur ne gagne à changer de plan.
  // Rue en cours : chaque main à part, cartes bloquées comprises. Rues suivantes : vraies cartes à venir, forces voisines regroupées à la river.
  // q = {board, w:[mains du premier à parler, mains du dernier], P0, S, hero:0|1, hand, path:[[genre,mise]], mine:[mises], iters}
  // V14.2 · Petit réseau entraîné sur nos propres calculs : ce que vaut chaque type de main quand la rue se termine, carte suivante pas encore tirée.
  const NET142={1:null,2:null};
  function load142(st,b64,dims){ // poids sur 8 bits, une échelle par couche
    const bin=typeof b64==='string'?Uint8Array.from(atob(b64),c=>c.charCodeAt(0)):b64,dv=new DataView(bin.buffer,bin.byteOffset),L=[];let p=0;
    for(let k=0;k<dims.length-1;k++){const a=dims[k],b=dims[k+1],W=new Float32Array(a*b),B=new Float32Array(b),sc=new Float32Array(b);
      for(let j=0;j<b;j++){sc[j]=dv.getFloat32(p,true);p+=4}for(let j=0;j<b;j++){B[j]=dv.getFloat32(p,true);p+=4}
      for(let i=0;i<a;i++)for(let j=0;j<b;j++)W[i*b+j]=((bin[p++]<<24)>>24)*sc[j];L.push({a,b,W,B})}
    (st>10?NET3:NET142)[st>10?st-10:st]=L;
  }
  function fwd142(L,x){for(let k=0;k<L.length;k++){const{a,b,W,B}=L[k],y=Float32Array.from(B);for(let i=0;i<a;i++){const v=x[i];if(v===0)continue;const o=i*b;for(let j=0;j<b;j++)y[j]+=v*W[o+j]}
    if(k<L.length-1)for(let j=0;j<b;j++)if(y[j]<0)y[j]*=.05;x=y}return x}
  // Repères de chaque main sur ce tableau : force moyenne à la fin du coup et écart selon les cartes à venir.
  const FT142=new Map();
  function feat142(bd){
    const id=bd.join();if(FT142.has(id))return FT142.get(id);const k=bd.length,seen=new Uint8Array(52);for(const c of bd)seen[c]=1;
    const A=[],B=[];for(let a=0;a<51;a++)if(!seen[a])for(let b=a+1;b<52;b++)if(!seen[b]){A.push(a);B.push(b)}
    const n=A.length,s=new Float64Array(n),q=new Float64Array(n),m=new Uint16Array(n),rest=[];for(let c=0;c<52;c++)if(!seen[c])rest.push(c);
    const rng=mulberry32(77),R=k===4?rest.length:120,h=new Array(7),v=new Float64Array(n);for(let i=0;i<k;i++)h[2+i]=bd[i];
    for(let r=0;r<R;r++){const x=k===4?-1:rest[(rng()*rest.length)|0];let y=k===4?rest[r]:x;while(k===3&&y===x)y=rest[(rng()*rest.length)|0];if(k===3)h[5]=x;h[6]=y;
      let z=0;for(let i=0;i<n;i++){if(A[i]===x||B[i]===x||A[i]===y||B[i]===y)continue;h[0]=A[i];h[1]=B[i];v[z++]=evaluate(h)*2048+i}
      const o=v.subarray(0,z).sort();for(let i=0;i<z;){const e=Math.floor(o[i]/2048);let j=i;while(j<z&&Math.floor(o[j]/2048)===e)j++;const f=(i+j)/2/z;for(let y2=i;y2<j;y2++){const w=o[y2]%2048;s[w]+=f;q[w]+=f*f;m[w]++}i=j}}
    const S=k===4?[.04,.1,.18,.3]:[.1,.15,.2,.26],ix=new Map();
    for(let i=0;i<n;i++){const e=s[i]/m[i],sd=Math.sqrt(Math.max(0,q[i]/m[i]-e*e)),x=Math.pow(e,1.2)*39,a=Math.min(38,x|0),fa=x-a;let d=0;while(d<2&&sd>S[d+1])d++;const fd=Math.max(0,Math.min(1,(sd-S[d])/(S[d+1]-S[d])));ix.set(A[i]*52+B[i],[a*4+d,(1-fa)*(1-fd),fa*(1-fd),(1-fa)*fd,fa*fd])}
    const rc=new Array(13).fill(0),su=[0,0,0,0];let sm=0,pair=0,span=0;for(const c of bd){rc[c>>2]++;su[c&3]++;sm+=c>>2}for(const x of rc)if(x>1)pair=x-1;const mx=Math.max(...su);
    for(let i=0;i<10;i++){let z=0;for(let j=0;j<5;j++)z+=rc[(i+j+12)%13]>0?1:0;if(z>span)span=z}
    const o={ix,g:[pair,mx===2?1:0,mx>=3?1:0,mx>=4?1:0,span/4,sm/(k*12)]};FT142.set(id,o);if(FT142.size>12)FT142.delete(FT142.keys().next().value);return o;
  }
  // Calcul en direct à deux joueurs : regrets actualisés, mains de chaque joueur rangées à part.
  // Au flop, une carte de tournant tirée à chaque passage ; les plans du tournant et de la river sont partagés entre les cartes par force et par tirage.
  // La mise réellement jouée est toujours étudiée, même si le calcul ne la ferait jamais : au moins cette part des mains de l'adversaire.
  const SURP=.01;
  function solve142(q){
    const bd=q.board,s0=bd.length-2,P0=q.P0,S0=q.S,BK=s0===1?20:28,seen=new Uint8Array(52);for(const c of bd)seen[c]=1;
    const top=[0,1].map(p=>{let m=0;for(const x of q.w[p])if(x>m)m=x;return m});
    const hid=q.hand==null?-1:q.hand,H=[0,1].map(p=>{const C1=[],C2=[],W=[],K=[],at=new Int16Array(2704).fill(-1);let t=0;
      for(let a=0;a<51;a++)if(!seen[a])for(let b=a+1;b<52;b++)if(!seen[b]){const i=a*52+b,x=q.w[p][i]/top[p],ok=x>.012;if(ok||(q.me==null||q.me===p)&&(i===hid||q.extra&&q.extra.has(i))){at[i]=W.length;C1.push(a);C2.push(b);K.push(i);W.push(ok?x:0);if(ok)t+=x}}
      return{n:W.length,c1:Uint8Array.from(C1),c2:Uint8Array.from(C2),id:K,w:Float64Array.from(W.concat(0),x=>x/t),at,same:null,key:null,nk:0,gt:null}});
    for(let p=0;p<2;p++){const o=H[1-p];H[p].same=Int16Array.from(H[p].id,i=>o.at[i]<0?o.n:o.at[i])}
    // Au flop et au tournant, deux mains identiques à la couleur près partagent le même plan.
    if(s0<3){const perms=SUITS13.filter(p=>{const m=bd.slice(0,3).map(c=>(c>>2)*4+p[c&3]).sort((a,b)=>a-b).join(),o=bd.slice(0,3).slice().sort((a,b)=>a-b).join();return m===o&&bd.slice(3).every(c=>p[c&3]===(c&3))});
      for(const h of H){const ids=new Map();h.key=new Int16Array(h.n);for(let i=0;i<h.n;i++){let k=1e9;for(const p of perms){const a=(h.c1[i]>>2)*4+p[h.c1[i]&3],b=(h.c2[i]>>2)*4+p[h.c2[i]&3],z=a<b?a*52+b:b*52+a;if(z<k)k=z}if(!ids.has(k))ids.set(k,ids.size);h.key[i]=ids.get(k)}h.nk=ids.size}}
    else for(const h of H){h.key=Int16Array.from(h.id,(_,i)=>i);h.nk=h.n}
    // Arbre des mises. Genres : 0 décision, 1 abandon, 2 abattage, 3 rue suivante.
    const SZ={1:[.33,.75],2:[.5,1],3:[.4,.75,1.3]},LATER={2:[.4,1],3:[.75]};let at=null;
    const all=[],cut=(x,cap)=>x>=cap*.8?cap:x;
    const mk=(st,p,a,b,facing,nr,chk,pi)=>{
      const pot=P0+a+b,inv=[a,b],me=inv[p],op=inv[1-p],on=pi>=0&&st===s0,step=on?q.path[pi]:null,here=on&&pi===q.path.length;
      const N={t:0,p,st,a,b,k:[],id:[],R:null,A:null,cur:st===s0,na:0};if(here)at=N;all.push(N);
      const next=(x,y)=>{const z={t:x>=S0-1e-9||st===3?2:3,st,a:x,b:y,k:[]};if(z.t===3)z.k[0]=mk(st+1,0,x,y,false,0,false,-1);return z};
      const go=(id,mk2,hit)=>{if(hit)N.hit=N.k.length;N.id.push(id);N.k.push(mk2(hit?pi+1:-1))};
      const lift=(to,hit)=>go(to-0,i=>p?mk(st,0,a,to,true,nr+1,false,i):mk(st,1,to,b,true,nr+1,false,i),hit);
      let amts=[];
      if(here&&q.mine)amts=q.mine.slice();
      else if(!facing){for(const f of (st===s0?SZ:LATER)[st]){const x=cut(me+Math.max(1,pot*f),S0);if(!amts.includes(x))amts.push(x)}}
      else if(nr<(st===s0?3:2)&&op<S0-1e-9)amts=[cut(op+.85*(pot+op-me),S0)];
      if(step&&step[1]!=null&&(step[0]==='bet'||step[0]==='raise')){const v=Math.min(S0,step[1]);amts=amts.filter(x=>Math.abs(x-v)>.3*(v-op));amts.push(v)}
      if(!facing)go('check',i=>chk?next(a,b):mk(st,1-p,a,b,false,0,true,i),step&&step[0]==='check');
      else{go('fold',()=>({t:1,w:1-p,a,b}));go('call',i=>next(Math.max(a,b),Math.max(a,b)))}
      if(op<S0-1e-9||!facing)for(const x of amts)if(x>op+1e-9)lift(x,step&&(step[0]==='bet'||step[0]==='raise')&&Math.abs(x-Math.min(S0,step[1]))<1e-9);
      N.na=N.k.length;return N;
    };
    const root=mk(s0,0,0,0,false,0,false,0);if(!at)at=root;
    // Cartes à venir
    const rest=[];for(let c=0;c<52;c++)if(!seen[c])rest.push(c);
    const rng=mulberry32((q.seed||1)^0x142),mix=v=>{for(let i=v.length-1;i>0;i--){const j=(rng()*(i+1))|0,x=v[i];v[i]=v[j];v[j]=x}return v};
    // Toutes les mains, avec leur poids moyen, pour ranger les forces
    const U=[],uw=[];{const ix=new Map();for(const h of H){h.u=new Int16Array(h.n);for(let i=0;i<h.n;i++){const k=h.id[i];if(!ix.has(k)){ix.set(k,U.length);U.push(k);uw.push(0)}const z=ix.get(k);h.u[i]=z;uw[z]+=h.w[i]/2}}}
    const nu=U.length,u1=Uint8Array.from(U,k=>(k/52)|0),u2=Uint8Array.from(U,k=>k%52),so=new Float64Array(nu),gu=new Int16Array(nu),ev=new Float64Array(nu);
    const ranks=(b)=>{const h=[0,0].concat(b),dead=new Uint8Array(52);for(const c of b)dead[c]=1;let z=0;for(let i=0;i<nu;i++){if(dead[u1[i]]||dead[u2[i]]){ev[i]=-1;continue}h[0]=u1[i];h[1]=u2[i];ev[i]=evaluate(h);so[z++]=ev[i]*2048+i}so.subarray(0,z).sort();return z};
    // Les groupes sont plus petits en haut : après une relance, brelans et grosses paires ne doivent pas partager le même plan.
    const runout=(b,off)=>{ // groupes de force voisine sur un tableau complet
      const z=ranks(b);gu.fill(-1);let k=0,acc=0,last=-1;
      for(let y=0;y<z;y++){const i=so[y]%2048,v=ev[i];if(last>=0&&v!==last&&k<BK-1&&acc>=1-(1-(k+1)/BK)**1.6)k++;gu[i]=off+k;acc+=uw[i];last=v}
      return H.map(h=>{const g=new Int16Array(h.n);for(let i=0;i<h.n;i++)g[i]=gu[h.u[i]];return g});
    };
    const NTB=16,TB=NTB*4; // plans du tournant : force relative x tirage x genre de carte (couleur possible, tableau doublé, carte haute, autre)
    const turnB=b=>{
      const z=ranks(b);gu.fill(0);let acc=0;const su=[0,0,0,0];let rm=0;for(const c of b){su[c&3]++;rm|=1<<(c>>2)}
      for(let y=0;y<z;){const v=ev[so[y]%2048];let e=y,g=0;while(e<z&&ev[so[e]%2048]===v)g+=uw[so[e++]%2048];const k=Math.min(NTB-1,(NTB*(1-Math.max(0,1-acc-g/2)**(1/1.5)))|0);
        for(;y<e;y++){const i=so[y]%2048,x=u1[i],w=u2[i];let d=0;const s1=x&3,s2=w&3,fl=s1===s2?su[s1]+2:Math.max(su[s1],su[s2])+1,m=rm|1<<(x>>2)|1<<(w>>2),m2=(m<<1)|(m>>12&1);
          let o=0;for(let r=0;r<13&&o<2;r++)if(!(m>>r&1)){const q2=m2|1<<(r+1)|(r===12?1:0),bo=(rm<<1|rm>>12&1)|1<<(r+1)|(r===12?1:0);for(let l=0;l<10;l++)if((q2>>l&31)===31&&(bo>>l&31)!==31){o++;break}}
          d=fl===4?(o?3:2):o>1?2:o;
          gu[i]=k*4+d}
        acc+=g}
      return H.map(h=>{const g=new Int16Array(h.n);for(let i=0;i<h.n;i++)g[i]=gu[h.u[i]];return g});
    };
    const RV=s0===1?2:s0===2?rest.length:0,turns=[],hi=Math.max(...bd)>>2;
    const kind=t=>bd.concat(t).filter(c=>(c&3)===(t&3)).length>2?1:bd.some(c=>c>>2===t>>2)?2:t>>2>hi?3:0;
    // Groupe de chaque main sur chaque river (case BW = carte prise), et poids des rivers possibles
    const flat=sets=>({g:H.map((h,p)=>{const o=new Int16Array(h.n*RV);for(let i=0;i<h.n;i++)for(let j=0;j<RV;j++){const z=sets[j][p][i];o[i*RV+j]=z<0?RV*BK:z}return o}),f:H.map((h,p)=>{const f=new Float64Array(h.n);for(let i=0;i<h.n;i++){let c=0;for(const y of sets)if(y[p][i]>=0)c++;f[i]=c?(46/44)/c:0}return f})});
    if(s0===1)for(const t of mix(rest.slice())){const riv=mix(rest.filter(c=>c!==t)).slice(0,8),S=[];for(let j=0;j+RV<=riv.length;j+=RV)S.push(flat(riv.slice(j,j+RV).map((r,k)=>runout(bd.concat(t,r),k*BK))));const o=kind(t)*TB;turns.push({t,S,o,b:turnB(bd.concat(t)).map(g=>g.map(x=>x+o))})}
    else if(s0===2)turns.push({t:-1,S:[flat(rest.map((r,j)=>runout(bd.concat(r),j*BK)))]})
    const nt=turns.length;
    // Mémoire des regrets : une ligne par action
    for(const N of all){N.L=N.st===s0?H[N.p].nk:N.st===2?TB*4:s0===2?RV*BK:BK;N.R=new Float64Array(N.L*N.na);if(N.cur)N.A=new Float64Array(N.L*N.na)}
    let sv=null;if(s0===3){ranks(bd);sv=H.map(h=>{const v=Float64Array.from(h.u,z=>ev[z]),o=Int16Array.from(Array.from({length:h.n},(_,i)=>i).sort((x,y)=>v[x]-v[y]));return{v,o}})}
    const pool=[[],[]],take=p=>pool[p].pop()||new Float64Array(H[p].n+1),give=(p,x)=>{pool[p].push(x)};
    const BW=RV*BK,pb=[],tb=()=>pb.pop()||new Float64Array(BW+1),gb=x=>{pb.push(x)};
    const cc=new Float64Array(52),lc=new Float64Array(52),gc=new Float64Array(52);
    let T=null,Rv=null,wt=1,kw=1,acc=null;
    const removal=(o,op)=>{const{n,c1,c2}=H[o];cc.fill(0);let t=0;for(let i=0;i<n;i++){const x=op[i];if(x>0){t+=x;cc[c1[i]]+=x;cc[c2[i]]+=x}}return t};
    const foldU=(N,q0,op,u)=>{const mi=q0?N.b:N.a,ot=q0?N.a:N.b,v=N.w===q0?P0+ot:-mi,t=removal(1-q0,op),{n,c1,c2,same}=H[q0];for(let i=0;i<n;i++)u[i]=v*(t-cc[c1[i]]-cc[c2[i]]+op[same[i]])};
    const showU=(N,q0,op,u)=>{const mi=q0?N.b:N.a,ot=q0?N.a:N.b,t=removal(1-q0,op),h=H[q0],o=H[1-q0],a=sv[q0],b=sv[1-q0],n=h.n,m=o.n,W=P0+ot,E=(P0+ot-mi)/2;lc.fill(0);let l=0,j=0;
      for(let k=0;k<n;){const v=a.v[a.o[k]];
        while(j<m&&b.v[b.o[j]]<v){const i=b.o[j++],x=op[i];if(x>0){l+=x;lc[o.c1[i]]+=x;lc[o.c2[i]]+=x}}
        let g=0,e=j;while(e<m&&b.v[b.o[e]]===v){const i=b.o[e++],x=op[i];if(x>0){g+=x;gc[o.c1[i]]+=x;gc[o.c2[i]]+=x}}
        for(;k<n&&a.v[a.o[k]]===v;k++){const i=a.o[k],x=h.c1[i],y=h.c2[i],s=op[h.same[i]],al=t-cc[x]-cc[y]+s,lo=l-lc[x]-lc[y],eq=g-gc[x]-gc[y]+s;u[i]=lo*W+eq*E-(al-lo-eq)*mi}
        for(let z=j;z<e;z++){const i=b.o[z];gc[o.c1[i]]=0;gc[o.c2[i]]=0}}};
    // River regroupée, toutes les cartes à la fois
    const bshow=(N,q0,op,u)=>{const mi=q0?N.b:N.a,ot=q0?N.a:N.b,W=P0+ot,E=(P0+ot-mi)/2;
      for(let j=0;j<BW;j+=BK){let t=0;const z=j+BK;for(let i=j;i<z;i++)t+=op[i];if(N.t===1){const v=N.w===q0?t*W:-t*mi;for(let i=j;i<z;i++)u[i]=v;continue}
        let lo=0;for(let i=j;i<z;i++){const x=op[i];u[i]=lo*W+x*E-(t-lo-x)*mi;lo+=x}}};
    const bw=(N,q0,op,u)=>{
      if(N.t)return bshow(N,q0,op,u);
      const na=N.na,R=N.R,L=N.L,sg=[],sum=tb();sum.fill(0);
      for(let a=0;a<na;a++){const s=tb(),o=a*L;for(let i=0;i<L;i++){const x=R[o+i];s[i]=x;sum[i]+=x}sg.push(s)}
      for(let i=0;i<L;i++)sum[i]=sum[i]>1e-20?1/sum[i]:0;
      for(let a=0;a<na;a++){const s=sg[a];for(let i=0;i<L;i++)s[i]=sum[i]>0?s[i]*sum[i]:1/na;if(L<BW)for(let i=L;i<BW;i++)s[i]=s[i-L]}
      u.fill(0);
      if(N.p===q0){const us=[];for(let a=0;a<na;a++){const v=tb(),s=sg[a];bw(N.k[a],q0,op,v);us.push(v);for(let i=0;i<BW;i++)u[i]+=s[i]*v[i]}
        for(let a=0;a<na;a++){const v=us[a],o=a*L;if(L===BW)for(let i=0;i<L;i++){const x=R[o+i]+v[i]-u[i];R[o+i]=x>0?x:0}
          else for(let i=0;i<L;i++){let x=R[o+i];for(let j=i;j<BW;j+=L)x+=kw*(v[j]-u[j]);R[o+i]=x>0?x:0}gb(v)}
      }else{const o=tb(),v=tb();for(let a=0;a<na;a++){const s=sg[a];let z=0;for(let i=0;i<BW;i++)z+=o[i]=op[i]*s[i];if(z<1e-12)continue;bw(N.k[a],q0,o,v);for(let i=0;i<BW;i++)u[i]+=v[i]}gb(o);gb(v)}
      for(const s of sg)gb(s);gb(sum);
    };
    const toRiver=(N,q0,op,u)=>{
      const g=Rv.g[1-q0],y=Rv.g[q0],f=Rv.f[q0],o=tb(),v=tb(),h=H[1-q0],no=h.n,d1=h.c1,d2=h.c2,{n,c1,c2,same}=H[q0];cc.fill(0);o.fill(0);let t=0;
      if(RV===2)for(let i=0;i<no;i++){const x=op[i];if(x>0){t+=x;cc[d1[i]]+=x;cc[d2[i]]+=x;const z=i*2;o[g[z]]+=x;o[g[z+1]]+=x}}
      else for(let i=0;i<no;i++){const x=op[i];if(x>0){t+=x;cc[d1[i]]+=x;cc[d2[i]]+=x;for(let z=i*RV,e=z+RV;z<e;z++)o[g[z]]+=x}}
      if(!(t>1e-14)){u.fill(0);gb(o);gb(v);return}
      if(N.t===2)bshow(N,q0,o,v);else bw(N.k[0],q0,o,v);
      v[BW]=0;const k=1/t;
      if(RV===2)for(let i=0;i<n;i++){const x=t-cc[c1[i]]-cc[c2[i]]+op[same[i]];u[i]=(v[y[i*2]]+v[y[i*2+1]])*f[i]*x*k}
      else for(let i=0;i<n;i++){const x=t-cc[c1[i]]-cc[c2[i]]+op[same[i]];let w=0;for(let z=i*RV,e=z+RV;z<e;z++)w+=v[y[z]];u[i]=w*f[i]*x*k}
      gb(o);gb(v);
    };
    // Plan d'un noeud, ligne par ligne : part de chaque action
    const qs=[],tq=()=>qs.pop()||new Float64Array(QL),QL=Math.max(...all.filter(N=>N.st===s0||N.st===2).map(N=>N.L*N.na));
    const plan=N=>{const Q=tq(),na=N.na,R=N.R,L=N.L,k0=N.cur?0:T.o,k1=N.cur?L:k0+TB;if(na===2)for(let k=k0;k<k1;k++){let x=R[k],y=R[L+k];x=x>0?x:0;y=y>0?y:0;const t=x+y;if(t>1e-20){Q[k]=x/t;Q[L+k]=y/t}else Q[k]=Q[L+k]=.5}
      else for(let k=k0;k<k1;k++){let t=0;for(let a=0;a<na;a++){const x=R[a*L+k];if(x>0)t+=x}if(t>1e-20)for(let a=0;a<na;a++){const x=R[a*L+k];Q[a*L+k]=x>0?x/t:0}else for(let a=0;a<na;a++)Q[a*L+k]=1/na}
      return Q};
    const walk=(N,q0,my,op,u)=>{
      if(N.t===1)return foldU(N,q0,op,u);
      if(N.t===2&&s0===3)return showU(N,q0,op,u);
      if(N.t){
        if(N.st===1){ // prochaine carte : le tournant tiré pour ce passage
          const x=1-q0,o=take(x),t=T.t,h=H[x],g=H[q0];for(let i=0;i<h.n;i++)o[i]=h.c1[i]===t||h.c2[i]===t?0:op[i];
          if(N.t===2)toRiver(N,q0,o,u);else walk(N.k[0],q0,null,o,u);
          give(x,o);
          for(let i=0;i<g.n;i++)u[i]=g.c1[i]===t||g.c2[i]===t?0:u[i]*(49/45);return}
        return toRiver(N,q0,op,u);
      }
      const p=N.p,h=H[p],n=h.n,na=N.na,R=N.R,L=N.L,cur=N.cur,ix=cur?h.key:T.b[p],Q=plan(N);
      u.fill(0);
      if(p===q0){const us=[],m=cur?take(p):null,w=h.w;
        for(let a=0;a<na;a++){const v=take(p),o=a*L;if(cur){const A=N.A;for(let i=0;i<n;i++){const z=o+ix[i],y=Q[z];m[i]=my[i]*y;A[z]+=wt*(my[i]+1e-7)*y}}walk(N.k[a],q0,m,op,v);us.push(v);for(let i=0;i<n;i++)u[i]+=Q[o+ix[i]]*v[i]}
        if(cur)for(let a=0;a<na;a++){const v=us[a],o=a*L;for(let i=0;i<n;i++)R[o+ix[i]]+=v[i]-u[i]}
        else for(let a=0;a<na;a++){const v=us[a],o=a*L;for(let i=0;i<n;i++)R[o+ix[i]]+=kw*w[i]*(v[i]-u[i]);for(let k=o+T.o,e=k+TB;k<e;k++)if(R[k]<0)R[k]=0}
        if(N===at&&wt>0){const t=removal(1-q0,op),{c1,c2,same}=h,b=acc[bi];for(let i=0;i<n;i++)b.m[i]+=wt*(t-cc[c1[i]]-cc[c2[i]]+op[same[i]]);for(let a=0;a<na;a++){const v=us[a],z=b.v[a];for(let i=0;i<n;i++)z[i]+=wt*v[i]}}
        for(const v of us)give(p,v);if(m)give(p,m);
      }else{const o=take(p),v=take(q0),k=H[q0].n;for(let a=0;a<na;a++){const y=a*L;let z=0;for(let i=0;i<n;i++)z+=o[i]=op[i]*Q[y+ix[i]];if(a===N.hit){let t=0;for(let i=0;i<n;i++)t+=op[i];const f=SURP-z/t;if(f>0)for(let i=0;i<n;i++){const x=op[i]*f;z+=x;o[i]+=x}}if(z<1e-10)continue;walk(N.k[a],q0,my,o,v);for(let i=0;i<k;i++)u[i]+=v[i]}give(p,o);give(q0,v)}
      qs.push(Q);
    };
    let IT=q.iters||(s0===1?800:s0===2?160:260),IM=s0===1?150:s0===2?50:80,t0=q.ms?performance.now():0,bi=0;const NB=6,u=[take(0),take(1)];
    acc=Array.from({length:NB},()=>({m:new Float64Array(H[at.p].n),v:at.k.map(()=>new Float64Array(H[at.p].n))}));
    const zz=s0===1?.25:.15;
    for(let it=1;it<=IT;it++){
      if(nt){T=turns[(it-1)%nt];Rv=T.S[((it-1)/nt|0)%T.S.length]}
      kw=s0===1?it:1;wt=it<IT*zz?0:s0===1?(it/IT)**2:it/IT;bi=Math.min(NB-1,Math.max(0,((it/IT-zz)/(1-zz)*NB)|0));
      walk(root,0,H[0].w,H[1].w,u[0]);walk(root,1,H[1].w,H[0].w,u[1]);
      // Sur un appareil lent, on garde moins de passes plutôt que de faire attendre le joueur.
      if(q.ms&&(it===10||it===30))IT=Math.max(it+5,Math.min(IT,Math.max(IM,Math.round(it*q.ms/Math.max(1,performance.now()-t0)))));
      const dp=it/(it+(s0===1?1.5:1)),dn=s0===1?.83:.5; // les premiers passages, joués au hasard, s'oublient vite
      for(const N of all)if(N.cur){const R=N.R;for(let i=0;i<R.length;i++)R[i]*=R[i]>0?dp:dn}
    }
    // Résultat pour la main du joueur, valeurs comptées à partir d'un abandon à zéro.
    for(const N of all){N.R=null;if(N.st!==s0)N.k=[]}pool[0].length=pool[1].length=pb.length=0;turns.length=0;T=Rv=null;
    const me=H[at.p],mi=at.p?at.b:at.a,out={n:nu,at,nodes:all.length,it:IT};
    const strat=(N,i,a)=>{const z=H[N.p].key[i];let t=0;for(let k=0;k<N.na;k++)t+=N.A[k*N.L+z];return t>0?N.A[a*N.L+z]/t:1/N.na};
    const mates=i=>{const o=[];for(let j=0;j<me.n;j++)if(me.key[j]===me.key[i])o.push(j);return o};
    out.evs=i=>{const J=mates(i),E=at.k.map((_,a)=>{let v=0,m=0;const e=acc.map(b=>{let x=0,y=0;for(const j of J){x+=b.v[a][j];y+=b.m[j]}v+=x;m+=y;return[x,y]});return m>0?{ev:v/m+mi,b:e.map(([x,y])=>(y>0?x/y:v/m)+mi)}:null});if(!E.every(Boolean))return null; // jamais atteint : pas de résultat plutôt que des zéros
      return at.id.map((id,a)=>({id,ev:E[a].ev,freq:strat(at,i,a),b:E[a].b}))};
    out.of=h=>{const i=me.at[h];return i<0?null:out.evs(i)};
    out.hands=()=>me.id.map((h,i)=>i).filter(i=>me.w[i]>0).map(i=>({h:me.id[i],w:me.w[i],o:out.evs(i)}));
    out.range=path=>{ // mains encore possibles de chacun après une suite de mises sur cette rue
      const w=H.map(h=>h.w.slice());let N=root;
      for(const [k,v] of path){if(!N||N.t)break;let a=-1;
        if(k==='check'||k==='fold'||k==='call')a=N.id.indexOf(k);else{let m=1e9;N.id.forEach((x,j)=>{if(typeof x==='number'&&Math.abs(x-v)<m){m=Math.abs(x-v);a=j}})}
        // Une part de surprise : personne ne joue exactement l'équilibre, aucune main ne disparaît complètement après une mise.
        if(a<0)break;for(let i=0;i<H[N.p].n;i++)w[N.p][i]*=strat(N,i,a)+.08;N=N.k[a]}
      return w.map((v,p)=>{const o=new Float64Array(2704);for(let i=0;i<H[p].n;i++)o[H[p].id[i]]=v[i];return o});
    };
    return out;
  }
  // Suite exacte des décisions d'avant-flop des joueurs connus, dans l'ordre de parole. Rend, avant chaque décision, la situation vue par celui qui parle.
  function replay142(ps,n){
    const seat=new Map();for(const p of ps)if(p&&p.posIdx!=null&&!seat.has(p.posIdx))seat.set(p.posIdx,{p,q:(p.line||[]).filter(a=>a[0]===0),done:[],bet:p.pos==='SB'?.5:p.pos==='BB'?1:0,full:p.stack+(p.total??p.bet??0),acted:false,pre:p.pos==='SB'||p.pos==='BB'?'blind':null});
    const out=[];let cur=1,rc=0,lim=0,op=null,left=0,idle=0,k=n===2?0:3%n;for(const z of seat.values())left+=z.q.length;
    const pot0=()=>{let t=0,sb=0,bb=0;for(const z of seat.values()){t+=z.bet;if(z.p.pos==='SB')sb=1;if(z.p.pos==='BB')bb=1}return t+(sb?0:.5)+(bb?0:1)};
    for(let g=0;left>0&&g<400;g++,k=(k+1)%n){
      const z=seat.get(k);if(!z||!z.q.length||z.acted&&z.bet>=cur-1e-9&&idle<n){idle++;continue}
      idle=0;const e=z.q.shift();left--;const c=z.bet+e[4];
      // Une relance ou un appel d'un joueur dont on a perdu la trace
      if(c>cur+1e-9&&c>1){cur=c;rc++}const dead=e[3]-pot0(),lost=dead>.3?Math.max(1,Math.round(dead/cur)):0;
      const opps=[...seat.values()].filter(y=>y!==z).map(y=>({name:'',pos:y.p.pos,posIdx:y.p.posIdx,pre:y.pre,stack:y.full-y.bet,bet:y.bet,line:y.done.slice()}));
      for(let i=0;i<Math.min(3,lost);i++)opps.push({name:'',pos:'',posIdx:null,pre:rc?'caller':'limper',stack:0,bet:0,line:[]});
      out.push({who:z.p.posIdx,e,lost,d:{n,street:0,pos:z.p.pos,posIdx:z.p.posIdx,raiseCount:rc,limpers:rc?lim:lim+lost,currentBet:cur,toCall:e[4],pot:e[3],role:z.pre,opps,openerPos:op,stack:z.full-z.bet,bet:z.bet,line:z.done.slice()}});
      if(e[1]==='raise'){cur=e[2];rc++;if(rc===1){z.pre='opener';op=z.p.pos}else z.pre='aggr'}
      else if(e[1]==='call'){if(!rc){lim++;if(z.pre!=='blind')z.pre='limper'}else z.pre='caller'}
      z.bet=e[2];z.acted=true;z.done.push(e);
    }
    return left?null:out;
  }
  // Mains de départ d'un joueur : la vraie fréquence d'équilibre de chacune de ses décisions, une main après l'autre.
  // Situation absente des calculs (petits tapis, tailles rares, plusieurs payeurs…) : les tableaux simples du coach, comme avant.
  function pre142(x,y,d,raw){
    const w=new Float64Array(2704),n=d.n,own=(x.line||[]).filter(a=>a[0]===0),ys=[].concat(y,d.gone||[],d.past||[]);
    const model=()=>{if(raw)return null;const r=range13({profile:'regulier',pre:x.pre,line:own,pos:x.pos,posIdx:x.posIdx,stack:x.stack,bet:x.bet,total:x.total},{...d,hole:[],board:d.board.slice(0,3)},n===2?'m2':'m');const o=new Float64Array(2704);let m=0;r.hands.forEach((q,i)=>{const v=r.cdf[i]-(i?r.cdf[i-1]:0);o[q]=v;if(v>m)m=v});for(let i=0;i<2704;i++)o[i]/=m||1;return o};
    if(!own.length&&x.pos!=='BB')return model();
    const seq=replay142([x,...ys],n);if(!seq)return model();
    const P=new Map();for(const c of ALL13)P.set(c,1);
    for(const{who,e,d:v,lost}of seq){if(who!==x.posIdx)continue;
      let sp;try{sp=spot142(v)}catch{return model()}
      const t=lost&&v.raiseCount&&v.pos!=='BB'?null:sp.th142,R=sp.raise,C=sp.call,rf=t&&t.raise.f,cf=t&&C&&C.f;
      if(e[1]==='call'&&(!C||!v.raiseCount&&n>2&&!t))return model();
      for(const c of ALL13){const k=C?C.r.has(c)?1:C.e.has(c)?.5:0:0;let f=1;
        if(t){const r=rf.get(c);f=Math.max(.004,e[1]==='raise'?r:e[1]==='call'?(cf?cf.get(c):k*(1-r)):e[1]==='check'?1-r:1)}
        else{const r=R.r.has(c)?1:R.e.has(c)?.5:0;f=e[1]==='raise'?r||.004:e[1]==='call'?Math.max(.004,r===1?.12*(k?1.6:1):r?Math.max(k*.6,.35):k):e[1]==='check'?r===1?.1:r?.5:1:1}
        P.set(c,P.get(c)*f)}
    }
    let tot=0;P.forEach((v,c)=>{tot+=v*combosOf(c)});if(tot<14)return model();
    for(let i=0;i<51;i++)for(let j=i+1;j<52;j++)w[i*52+j]=P.get(NM142[CLASS13[i*52+j]])||0;
    return w;
  }
  const TH142=new Map(),LIM142={flop:800,turn:110,river:170,ms:0,off:0};
  function keep142(k,f){if(TH142.has(k)){const v=TH142.get(k);TH142.delete(k);TH142.set(k,v);return v}const v=f();TH142.set(k,v);if(TH142.size>14)TH142.delete(TH142.keys().next().value);return v}
  // Les couleurs n'ont pas de rang : on range d'abord les cartes communes dans un ordre unique, pour réutiliser un calcul déjà fait.
  function suits142(board){let best='',out=null;for(const p of SUITS13){const m=c=>(c>>2)*4+p[c&3],b=board.slice(0,3).map(m).sort((x,y)=>y-x).concat(board.slice(3).map(m)),k=b.map(x=>String.fromCharCode(48+x)).join('');if(!out||k<best){best=k;out={p,b}}}
    const p=out.p,inv=[0,0,0,0];p.forEach((x,i)=>{inv[x]=i});const go=q=>h=>{const a=(h/52)|0,b=h%52,x=(a>>2)*4+q[a&3],y=(b>>2)*4+q[b&3];return x<y?x*52+y:y*52+x},f=go(p),g=go(inv);
    const all=(w,h)=>{const o=new Float64Array(2704);for(let i=0;i<51;i++)for(let j=i+1;j<52;j++){const q=i*52+j;if(w[q])o[h(q)]=w[q]}return o};
    return{b:out.b,to:f,push:w=>all(w,f),back:w=>all(w,g)}}
  // Valeur théorique de chaque choix, en duel, après le flop.
  const sig142=d=>[].concat(d.gone||[],d.past||[]).map(p=>p.pos+(p.line||[]).filter(a=>a[0]===0).map(a=>a.join(':')).join(';')).join('+');
  function theory142(d,cs){
    if(LIM142.off)return null;
    if(!d.street||d.opps.length!==1||!d.line)return null;
    const o=d.opps[0];if(!o.line||!d.hole)return null;
    const ho=postflopRank(d.posIdx,d.n)<postflopRank(o.posIdx,d.n)?0:1,me={line:d.line,pre:d.role,pos:d.pos,posIdx:d.posIdx,stack:d.stack,bet:d.bet,total:d.total??d.bet},pl=ho?[o,me]:[me,o];
    const at=st=>{const L=pl.map(p=>p.line.filter(a=>a[0]===st)),r=[];for(let i=0,j=0;i+j<L[0].length+L[1].length;){const who=(i+j)%2,a=who?L[1][j++]:L[0][i++];if(!a)return null;r.push(a)}return r};
    const acts={};let duel=0; // première rue jouée à deux
    for(let st=1;st<=d.street;st++){const all=pl.flatMap(p=>p.line.filter(a=>a[0]===st));if(all.some(a=>(a[5]||1)>1)){duel=st;continue}const r=at(st);if(!r){if(st===d.street)return null;duel=st;continue}acts[st]=r}
    if(duel===d.street)return null;
    let S=Math.min(d.stack+d.bet,o.stack+o.bet);const pots={},cap={};
    for(let st=d.street;st>duel;st--){pots[st]=acts[st].length?acts[st][0][3]:d.pot;if(st<d.street)S+=Math.max(0,...acts[st].map(a=>a[2]));cap[st]=S}
    pots[d.street]=acts[d.street].length?acts[d.street][0][3]:d.pot;
    if(!(cap[d.street]>0)||!(pots[d.street]>0))return null;
    const n2=d.n===2?'m2':'m';let w;
    if(!duel)w=[pre142(pl[0],pl[1],d),pre142(pl[1],pl[0],d)];
    else w=pl.map(p=>{const r=range13({profile:'regulier',pre:p.pre,line:p.line.filter(a=>a[0]<=duel),pos:p.pos,posIdx:p.posIdx,stack:p.stack,bet:p.bet,total:p.total},{...d,hole:[],board:d.board.slice(0,duel+2)},n2,pre142(p,pl.filter(q=>q!==p),d,1)),v=new Float64Array(2704);r.hands.forEach((q,i)=>{v[q]=r.cdf[i]-(i?r.cdf[i-1]:0)});return v});
    const path=st=>acts[st].map(a=>[a[1],a[1]==='bet'||a[1]==='raise'?a[2]:null]);
    let key=duel+'|'+d.n+'|'+sig142(d)+'|'+pl.map(p=>p.pos+(p.line||[]).filter(a=>a[0]<=duel).map(a=>a.join(':')).join(';')).join('|');
    for(let st=duel+1;st<d.street;st++){
      const c=suits142(d.board.slice(0,st+2)),pt=path(st);key+='/'+c.b.join('.')+pt.join(';')+pots[st]+':'+cap[st];
      const prev=w;w=keep142(key,()=>solve142({board:c.b,w:prev.map(c.push),P0:pots[st],S:cap[st],path:pt,iters:Math.round((st===1?.5:.7)*LIM142[st===1?'flop':'turn']),ms:LIM142.ms&&LIM142.ms[st]*.7}).range(pt)).map(c.back);
      if(w.some(v=>{let t=0;for(const x of v)t+=x;return !(t>1e-9)}))return null;
    }
    const pt=path(d.street),std=[...new Set(cands13(d).filter(c=>c.amt!=null).map(c=>c.amt))],want=[...new Set(cs.filter(c=>c.amt!=null).map(c=>c.amt))];
    const mine=std.concat(want.filter(a=>!std.some(b=>Math.abs(a-b)<=.12*Math.max(1,b-d.currentBet)))),hand=Math.min(...d.hole)*52+Math.max(...d.hole);
    const cc=suits142(d.board),hc=cc.to(hand);key+='/'+cc.b.join('.')+pt.join(';')+pots[d.street]+':'+cap[d.street]+'>'+mine.join(',');
    let mw=0;for(const x of w[ho])if(x>mw)mw=x;const out=!(w[ho][hand]>.013*mw);if(out)key+='#'+hc;
    const r=keep142(key,()=>{const s=solve142({board:cc.b,w:w.map(cc.push),P0:pots[d.street],S:cap[d.street],path:pt,mine,me:ho,hand:out?hc:null,iters:LIM142[['','flop','turn','river'][d.street]],ms:LIM142.ms&&LIM142.ms[d.street]});return s.at.p===ho&&s.at.st===d.street?s:null});
    const v142=r&&r.of(hc);if(!v142)return null;
    return cs.map(c=>{let b=null;for(const x of v142)if(c.amt==null?x.id===c.id:typeof x.id==='number'&&(!b||Math.abs(x.id-c.amt)<Math.abs(b.id-c.amt)))b=x;return b&&{ev:b.ev,freq:b.freq,b:b.b}});
  }
  // V14.2 · Pots à 3 joueurs : le même calcul, avec trois jeux de mains. La river est calculée main par main.
  // Avant la river, deux petits réseaux estiment la suite (à 2 s'il y a eu un abandon, sinon à 3).
  const NET3={1:null,2:null};
  function solve3(q){
    const bd=q.board,s0=bd.length-2,P0=q.P0,S0=q.S,seen=new Uint8Array(52);for(const c of bd)seen[c]=1;
    const hid=q.hand==null?-1:q.hand,top=q.w.map(v=>{let m=0;for(const x of v)if(x>m)m=x;return m||1}),C1=[],C2=[],raw=[[],[],[]];
    for(let a=0;a<51;a++)if(!seen[a])for(let b=a+1;b<52;b++)if(!seen[b]){const i=a*52+b,v=q.w.map((w,p)=>w[i]/top[p]);if(v.some(x=>x>.012)||i===hid){C1.push(a);C2.push(b);v.forEach((x,p)=>raw[p].push(x>.012?x:0))}}
    const n=C1.length,c1=Uint8Array.from(C1),c2=Uint8Array.from(C2),r0=raw.map(v=>{let t=0;for(const x of v)t+=x;return Float64Array.from(v,x=>x/(t||1))});
    if(r0.some(v=>!(v.reduce((x,y)=>x+y,0)>.5)))return null;
    const SZ={1:[.33,.75],2:[.65],3:[.4,.85]},all=[];let at=null,bad=false;
    const live=f=>3-((f&1)+(f>>1&1)+(f>>2&1)),cut=(x,cap)=>x>=cap*.8?cap:x;
    const mk=(p0,inv,fold,acted,nr,pi)=>{
      const N={t:0,p:-1,fold,inv,k:[],id:[],R:null,A:null};
      if(live(fold)===1){N.t=1;return N}
      const mx=Math.max(...inv);let p=-1;for(let i=0;i<3;i++){const z=(p0+i)%3;if(fold>>z&1)continue;if(inv[z]>=S0-1e-9&&mx>=S0-1e-9)continue;if(!(acted>>z&1)||inv[z]<mx-1e-9){p=z;break}}
      if(p<0){N.t=s0===3||mx>=S0-1e-9?2:3;return N}
      N.p=p;all.push(N);const P=P0+inv[0]+inv[1]+inv[2],me=inv[p],step=pi>=0?q.path[pi]:null,here=pi===q.path.length;if(here)at=N;
      if(step&&step[2]!==p){bad=true;return N}
      const go=(id,f,hit)=>{N.id.push(id);N.k.push(f(hit?pi+1:-1))},put=v=>{const o=inv.slice();o[p]=v;return o};
      let amts=[];const face=mx>me+1e-9;
      if(here&&q.mine)amts=q.mine.slice();
      else if(!face){for(const f of SZ[s0]){const x=cut(me+Math.max(1,P*f),S0);if(!amts.includes(x))amts.push(x)}}
      else if(nr<(pi>=0?2:1)&&mx<S0-1e-9)amts=[cut(mx+.85*(P+mx-me),S0)];
      if(step&&step[1]!=null&&(step[0]==='bet'||step[0]==='raise')){const v=Math.min(S0,step[1]);amts=amts.filter(x=>Math.abs(x-v)>.3*(v-mx));amts.push(v)}
      if(face){go('fold',i=>mk(p+1,inv,fold|1<<p,acted|1<<p,nr,i),step&&step[0]==='fold');go('call',i=>mk(p+1,put(mx),fold,acted|1<<p,nr,i),step&&step[0]==='call')}
      else go('check',i=>mk(p+1,inv,fold,acted|1<<p,nr,i),step&&step[0]==='check');
      if(mx<S0-1e-9)for(const x of amts)if(x>mx+1e-9)go(x,i=>mk(p+1,put(Math.min(x,S0)),fold,1<<p,nr+(face?1:0),i),step&&(step[0]==='bet'||step[0]==='raise')&&Math.abs(x-Math.min(S0,step[1]))<1e-9);
      return N;
    };
    const root=mk(0,[0,0,0],0,0,0,0);if(!at||bad)return null;
    {let N=root;for(const[k,v]of q.path){let a=-1;if(k==='check'||k==='fold'||k==='call')a=N.id.indexOf(k);else{let m=1e9;N.id.forEach((x,j)=>{if(typeof x==='number'&&Math.abs(x-v)<m){m=Math.abs(x-v);a=j}})}if(a<0)break;N.hx=a;N=N.k[a]}}
    const usesNet=N=>N.k.some(k=>k.t===3||k.p>=0&&usesNet(k));if(s0<3&&(!NET142[s0]||!NET3[s0])&&usesNet(root))return null;
    for(const N of all){N.na=N.k.length;N.R=new Float32Array(n*N.na);N.A=new Float32Array(n*N.na)}
    const cc=new Float64Array(52),lc=new Float64Array(52),gc=new Float64Array(52),pool=[],take=()=>pool.pop()||new Float64Array(n),give=x=>{pool.push(x)};
    const mass=(op,o)=>{cc.fill(0);let t=0;for(let i=0;i<n;i++){const x=op[i];if(x){t+=x;cc[c1[i]]+=x;cc[c2[i]]+=x}}for(let i=0;i<n;i++)o[i]=t-cc[c1[i]]-cc[c2[i]]+op[i];return t};
    // Forces à l'abattage : la river elle-même, ou plusieurs fins de coup possibles si tout le tapis part avant.
    const runs=[];{const rest=[];for(let c=0;c<52;c++)if(!seen[c])rest.push(c);const rng=mulberry32(142),h=[0,0,0,0,0,0,0],K=s0===3?1:s0===2?24:36;
      for(let k=0;k<K;k++){const b=bd.slice();while(b.length<5){const c=rest[(rng()*rest.length)|0];if(!b.includes(c))b.push(c)}for(let j=0;j<5;j++)h[2+j]=b[j];const v=new Int32Array(n),o=[];for(let i=0;i<n;i++){if(b.includes(c1[i])||b.includes(c2[i])){v[i]=-1;continue}h[0]=c1[i];h[1]=c2[i];v[i]=evaluate(h);o.push(i)}o.sort((x,y)=>v[x]-v[y]);runs.push({v,o})}}
    const rank=(run,op,lo,eq)=>{const{v,o}=run;lc.fill(0);let l=0;for(let a=0;a<o.length;){let e=a,g=0;const x0=v[o[a]];gc.fill(0);while(e<o.length&&v[o[e]]===x0){const i=o[e++],x=op[i];if(x){g+=x;gc[c1[i]]+=x;gc[c2[i]]+=x}}
      for(let k=a;k<e;k++){const i=o[k];lo[i]=l-lc[c1[i]]-lc[c2[i]];eq[i]=g-gc[c1[i]]-gc[c2[i]]+op[i]}for(let k=a;k<e;k++){const i=o[k],x=op[i];lc[c1[i]]+=x;lc[c2[i]]+=x}l+=g;a=e}};
    let fI,fW,fg;if(s0<3&&NET142[s0]){const f=feat142(bd);fg=f.g;fI=new Uint8Array(n);fW=new Float32Array(n*4);for(let i=0;i<n;i++){const z=f.ix.get(c1[i]*52+c2[i]);fI[i]=z[0];for(let j=0;j<4;j++)fW[i*4+j]=z[j+1]}}
    const L1=take(),L2=take(),E1=take(),E2=take(),M1=take(),M2=take(),cn=take();let rk=0;
    const leaf=(N,z,o,u)=>{
      const a=(z+1)%3,b=(z+2)%3,P=P0+N.inv[0]+N.inv[1]+N.inv[2],mi=N.inv[z],out=N.fold>>z&1;
      mass(o[a],M1);mass(o[b],M2);
      if(out||N.t===1){const v=out?-mi:P-mi;for(let i=0;i<n;i++)u[i]=v*M1[i]*M2[i];return}
      const f1=N.fold>>a&1,f2=N.fold>>b&1;
      if(N.t===2){const K=s0===3?1:6;u.fill(0);cn.fill(0);for(let k=0;k<K;k++){const run=runs[(rk+k)%runs.length];if(!f1)rank(run,o[a],L1,E1);if(!f2)rank(run,o[b],L2,E2);
          for(const i of run.o){const A=f1?M1[i]:L1[i],E=f1?0:E1[i],B=f2?M2[i]:L2[i],F=f2?0:E2[i];cn[i]++;u[i]+=P*(A*B+(A*F+E*B)/2+E*F/3)-mi*M1[i]*M2[i]}}
        for(let i=0;i<n;i++)u[i]=cn[i]?u[i]/cn[i]:0;return}
      const lv=live(N.fold),NB=160,x=new Float32Array(8+lv*NB),spr=Math.max(.02,(S0-Math.max(...N.inv))/P);x[0]=Math.log(spr);x[1]=spr/(1+spr);for(let i=0;i<6;i++)x[2+i]=fg[i];
      let k=0,me=0;for(let p=0;p<3;p++){if(N.fold>>p&1)continue;if(p===z)me=k;let r=o[p],m=0;for(let i=0;i<n;i++)m+=r[i];if(!(m>1e-12)){r=r0[p];m=1}const s=20/m,h=8+k*NB;for(let i=0;i<n;i++){const v=r[i]*s;if(!v)continue;const j=h+fI[i],w=i*4;x[j]+=v*fW[w];x[j+4]+=v*fW[w+1];x[j+1]+=v*fW[w+2];x[j+5]+=v*fW[w+3]}k++}
      const y=fwd142((lv===2?NET142:NET3)[s0],x);let e=0;for(let i=0;i<lv*NB;i++)e+=y[i]*x[8+i]/20;e=(e-1)/lv;
      for(let i=0;i<n;i++){const j=me*NB+fI[i],w=i*4,v=y[j]*fW[w]+y[j+4]*fW[w+1]+y[j+1]*fW[w+2]+y[j+5]*fW[w+3]-e;u[i]=(v*P-mi)*M1[i]*M2[i]}
    };
    let wt=0;const acc={m:new Float64Array(n),v:at.k.map(()=>new Float64Array(n))};
    const walk=(N,z,o,u)=>{
      if(N.p<0||N.fold>>z&1)return leaf(N,z,o,u);
      const na=N.na,R=N.R,sg=[];for(let a=0;a<na;a++)sg.push(take());
      for(let i=0;i<n;i++){let t=0;const b=i*na;for(let a=0;a<na;a++){const x=R[b+a];if(x>0)t+=x}for(let a=0;a<na;a++){const x=R[b+a];sg[a][i]=t>0?(x>0?x/t:0):1/na}}
      if(N.hx!=null){const w=o[N.p],h=sg[N.hx];let F=0,T=0;for(let i=0;i<n;i++){T+=w[i];F+=w[i]*h[i]}F=T>0?F/T:0;if(F<.05){const e=(.05-F)/(1-F);for(let a=0;a<na;a++){const s=sg[a],z=a===N.hx?e:0;for(let i=0;i<n;i++)s[i]=s[i]*(1-e)+z}}}
      u.fill(0);const m=take(),oo=o.slice();oo[N.p]=m;
      if(N.p===z){const us=[];for(let a=0;a<na;a++){const v=take(),s=sg[a];for(let i=0;i<n;i++)m[i]=o[z][i]*s[i];walk(N.k[a],z,oo,v);us.push(v);for(let i=0;i<n;i++)u[i]+=s[i]*v[i]}
        for(let i=0;i<n;i++){const b=i*na;for(let a=0;a<na;a++){const r=R[b+a]+us[a][i]-u[i];R[b+a]=r>0?r:r*.5;N.A[b+a]+=wt*(o[z][i]+1e-7)*sg[a][i]}}
        if(N===at&&wt>0){mass(o[(z+1)%3],M1);mass(o[(z+2)%3],M2);for(let i=0;i<n;i++){acc.m[i]+=wt*M1[i]*M2[i];for(let a=0;a<na;a++)acc.v[a][i]+=wt*us[a][i]}}
        for(const v of us)give(v)}
      else{const v=take();for(let a=0;a<na;a++){const s=sg[a];let t=0;for(let i=0;i<n;i++)t+=m[i]=o[N.p][i]*s[i];if(t<1e-9)continue;walk(N.k[a],z,oo,v);for(let i=0;i<n;i++)u[i]+=v[i]}give(v)}
      give(m);for(const s of sg)give(s);
    };
    let IT=q.iters||120;const t0=q.ms?performance.now():0,u=take();
    for(let it=1;it<=IT;it++){wt=it<IT*.15?0:it/IT;rk=it*6;for(let z=0;z<3;z++)walk(root,z,r0,u);if(q.ms&&(it===6||it===20))IT=Math.max(it+5,Math.min(IT,Math.max(40,Math.round(it*q.ms/Math.max(1,performance.now()-t0)))))}
    const mi=at.inv[at.p],where=new Map();for(let i=0;i<n;i++)where.set(c1[i]*52+c2[i],i);
    return{at,n,of:h=>{const i=where.get(h);if(i==null||!(acc.m[i]>0))return null;let t=0;for(let a=0;a<at.na;a++)t+=at.A[i*at.na+a];return at.id.map((id,a)=>({id,ev:acc.v[a][i]/acc.m[i]+mi,freq:t>0?at.A[i*at.na+a]/t:1/at.na}))}};
  }
  function theory3(d,cs){
    // Un des trois a pu se coucher pendant cette rue : on le garde dans le calcul, avec sa mise.
    const gone=d.opps.length===1&&d.gone&&d.gone.length===1?d.gone:[];
    if(LIM142.off||!d.street||d.opps.length+gone.length!==2||!d.line||!d.hole)return null;
    if(d.opps.some(o=>!o.line||!(o.stack>0)))return null;
    const st=d.street,me={hero:1,line:d.line,pre:d.role,pos:d.pos,posIdx:d.posIdx,stack:d.stack,bet:d.bet,total:d.total??d.bet},pl=[me,...d.opps,...gone].sort((x,y)=>postflopRank(x.posIdx,d.n)-postflopRank(y.posIdx,d.n)),ho=pl.indexOf(me);
    // Suite des mises de la rue, dans l'ordre de parole
    const Q=pl.map(p=>p.line.filter(a=>a[0]===st).slice()),path=[];let bets=[0,0,0],acted=0,p=0,left=0;const count=Q.reduce((s,x)=>s+x.length,0);if(Q[ho].concat(Q[(ho+1)%3],Q[(ho+2)%3]).some(a=>(a[5]||2)>2))return null;
    for(let k=0;k<count;k++){let z=-1;const mx=Math.max(...bets);for(let i=0;i<3;i++){const y=(p+i)%3;if(left>>y&1)continue;if(!(acted>>y&1)||bets[y]<mx-1e-9){z=y;break}}if(z<0||!Q[z].length)return null;const a=Q[z].shift();path.push([a[1],a[1]==='bet'||a[1]==='raise'?a[2]:null,z]);if(a[1]==='bet'||a[1]==='raise'){acted=0}if(a[1]==='fold')left|=1<<z;else bets[z]=a[2];acted|=1<<z;p=z+1}
    const pot=d.pot-pl.reduce((s,x)=>s+x.bet,0),S=Math.min(d.stack+d.bet,Math.max(...d.opps.map(o=>o.stack+o.bet)));if(!(pot>0))return null;
    const w=pl.map(x=>{const r=range13({profile:'regulier',pre:x.pre,line:x.line.filter(a=>a[0]<st),pos:x.pos,posIdx:x.posIdx,stack:x.stack,bet:x.bet,total:x.total},{...d,hole:[],board:d.board.slice()},'m',pre142(x,pl.filter(q=>q!==x),d,1)),v=new Float64Array(2704);r.hands.forEach((h,i)=>{v[h]=r.cdf[i]-(i?r.cdf[i-1]:0)});return v});
    const std=[...new Set(cands13(d).filter(c=>c.amt!=null).map(c=>c.amt))],want=[...new Set(cs.filter(c=>c.amt!=null).map(c=>c.amt))],mine=std.concat(want.filter(a=>!std.some(b=>Math.abs(a-b)<=.12*Math.max(1,b-d.currentBet))));
    const cc=suits142(d.board),hc=cc.to(Math.min(...d.hole)*52+Math.max(...d.hole)),key='3|'+sig142(d)+'|'+cc.b.join('.')+path.join(';')+pot+':'+S+'>'+mine.join(',')+'|'+pl.map(x=>x.pos+(x.line||[]).map(a=>a.join(':')).join(';')).join('|');
    let mw=0;for(const x of w[ho])if(x>mw)mw=x;const inn=[...d.hole],hw=w[ho][Math.min(...inn)*52+Math.max(...inn)],out=!(hw>.013*mw);
    const r=keep142(out?key+'#'+hc:key,()=>{const Q3={board:cc.b,w:w.map(cc.push),P0:pot,S,path,mine,hand:out?hc:null,iters:LIM142['t'+st]||[0,90,110,130][st],ms:LIM142.ms&&LIM142.ms[st]*1.2};const s=solve3(Q3);return s&&s.at.p===ho?s:null});
    let v=r&&r.of(hc);if(!v)return null;
    // Au flop à 3, l'estimation de la suite flatte un peu les relances (mesuré contre un calcul complet) : on garde une marge de prudence.
    if(st===1&&d.toCall){const k=v.findIndex(x=>x.id==='call'),q=.1*d.pot;if(k>=0){let s=0;v=v.map(x=>typeof x.id==='number'?(s+=x.freq/2,{...x,ev:x.ev-q,freq:x.freq/2}):{...x});v[k].freq+=s}}
    return cs.map(c=>{let b=null;for(const x of v)if(c.amt==null?x.id===c.id:typeof x.id==='number'&&(!b||Math.abs(x.id-c.amt)<Math.abs(b.id-c.amt)))b=x;return b&&{ev:b.ev,freq:b.freq}});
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
    parseRange, shareOf, chartOpen, chartVsOpen, chartVs3bet, isEarlyPos, rangeLabel, preSpot, makeSamplerCoach, jamSampler, BOTM, prewarm, hasJudge139, seedJudge139, otherJudge139, cands13, LEAKS13, theory142, theory3, load142, LIM142, judge13: judge
  };
})();
if (typeof globalThis !== 'undefined') globalThis.Poker = Poker;

Object.assign(Poker.LIM142,{turn:130,river:260,ms:{1:2800,2:1600,3:900}});
self.onmessage=(e)=>{const {id,d,lang,warm}=e.data||{},v='14.3';
  if(e.data.nets){const N=e.data.nets;for(const k in N)Poker.load142(+k,N[k][0],N[k][1]);return}
  try{if(warm){Poker.theory142(d,Poker.cands13(d))||Poker.theory3(d,Poker.cands13(d));self.postMessage({id,v,w:1});return}
    L139=lang==='en'?'en':'fr';self.postMessage({id,v,x:Poker.judge13(d)});L139=L139==='en'?'fr':'en';self.postMessage({id,v,o:Poker.judge13(d)})}catch(err){self.postMessage({id,v,bad:1})}};
