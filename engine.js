/*
 * swiss-law-verifier — Deterministic Trilingual Swiss Legislative QA Engine
 * 100% offline, zero external dependencies, zero network calls.
 * Works in browser (window.SwissLawVerifier) and Node.js (module.exports).
 */
(function (root) {
  'use strict';

  const WHITELIST_REPEATS = new Set([
    // DE
    'die','der','das','den','dem','des','sie','wir','ihr','es','er','man','sich','bis','ter','quater',
    // FR
    'nous','vous','en','lui','elle','elles','ils','ce','ci','là','faire',
    // IT
    'via','che','non',
    // Shared abbreviations
    'art','abs','al','cpv','lit','let','ziff','bst','ch','nr','no','sr','rs','chf','fr','eur',
    'ii','iii','iv','st','dr','prof','ag','sa','gmbh','etc','usw','bzw','ca','vgl','cf',
  ]);

  const MONTHS = {
    januar:1, februar:2, märz:3, maerz:3, april:4, mai:5, juni:6, juli:7, august:8, september:9, oktober:10, november:11, dezember:12,
    janvier:1, février:2, fevrier:2, mars:3, avril:4, juin:6, juillet:7, août:8, aout:8, septembre:9, octobre:10, novembre:11, décembre:12, decembre:12,
    gennaio:1, febbraio:2, marzo:3, aprile:4, maggio:5, giugno:6, luglio:7, agosto:8, settembre:9, ottobre:10, novembre:11, dicembre:12,
  };

  const NUM_WORDS = {
    ein:1, eine:1, einem:1, einen:1, einer:1, eines:1, eins:1, zwei:2, drei:3, vier:4, fünf:5, fuenf:5, sechs:6, sieben:7, acht:8, neun:9, zehn:10, elf:11, zwölf:12, zwoelf:12,
    un:1, une:1, deux:2, trois:3, quatre:4, cinq:5, six:6, sept:7, huit:8, neuf:9, dix:10, onze:11, douze:12,
    uno:1, una:1, due:2, tre:3, quattro:4, cinque:5, sei:6, sette:7, otto:8, nove:9, dieci:10, undici:11, dodici:12,
  };

  function isLeap(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  function maxDaysInMonth(y, m) {
    const arr = [0, 31, (y && isLeap(y)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return arr[m] || 0;
  }

  /**
   * If input looks like Fedlex Akoma Ntoso XML, extract clean structured plain text
   * preserving Art. N and paragraph numbers. Otherwise return normalized plain text.
   */
  function normalizeInput(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<') && /<(?:akomaNtoso|act|article|paragraph)\b/i.test(trimmed)) {
      const noNotes = trimmed.replace(/<authorialNote\b[\s\S]*?<\/authorialNote>/gi, '');
      const articles = [];
      const artRe = /<article\b[^>]*>([\s\S]*?)<\/article>/gi;
      let am;
      while ((am = artRe.exec(noNotes)) !== null) {
        const body = am[1];
        const numM = body.match(/<num\b[^>]*>([\s\S]*?)<\/num>/i);
        const artNum = numM ? numM[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
        const paras = [];
        const pRe = /<paragraph\b[^>]*>([\s\S]*?)<\/paragraph>/gi;
        let pm;
        while ((pm = pRe.exec(body)) !== null) {
          const pTxt = pm[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
          if (pTxt) paras.push(pTxt);
        }
        if (paras.length > 0) {
          articles.push(`${artNum}\n${paras.join('\n')}`);
        } else {
          const plain = body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
          if (plain) articles.push(plain);
        }
      }
      if (articles.length > 0) return articles.join('\n\n');
    }
    return trimmed.replace(/\r\n/g, '\n');
  }

  /**
   * Parse text into structured segments: Map<key, { art, para, text }>
   * Supports multi-article texts ("Art. 1", "Article 2", "§ 3") and numbered paragraphs ("1 ...", "2 ...").
   * If no Art. header is present, treats the entire block as a single aligned unit ("Text::1").
   */
  function parseStructure(text) {
    const units = new Map();
    const articles = new Map(); // artKey -> Set<paraKey>
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return { units, articles, hasArtHeaders: false };

    let curArt = null;
    let curPara = null;
    let buf = [];
    let hasArtHeaders = false;

    const flush = () => {
      if (!buf.length) return;
      const aKey = curArt || 'Text';
      const pKey = curPara || '1';
      const full = buf.join(' ').replace(/\s+/g, ' ').trim();
      if (!full) return;
      const key = `${aKey}::${pKey}`;
      units.set(key, { art: aKey, para: pKey, text: full });
      if (!articles.has(aKey)) articles.set(aKey, new Set());
      articles.get(aKey).add(pKey);
      buf = [];
    };

    for (const line of lines) {
      const artM = line.match(/^(?:Art\.?|Article|Articolo|Artikel|§)\s*(\d+[a-z]?(?:\s*(?:bis|ter|quater|quinquies))?)\b[:.]?\s*(.*)$/i);
      if (artM) {
        flush();
        hasArtHeaders = true;
        curArt = 'Art. ' + artM[1].replace(/\s+/g, '').toLowerCase();
        curPara = null;
        const rest = artM[2].trim();
        if (rest) {
          const pM = rest.match(/^(\d+[a-z]?)\s+(.+)$/);
          if (pM && !/^\d{4}\b/.test(pM[1])) {
            curPara = pM[1];
            buf.push(pM[2].trim());
          } else {
            buf.push(rest);
          }
        }
        continue;
      }
      const pM = line.match(/^(\d+[a-z]?)\s+(.+)$/);
      if (pM && Number(pM[1].replace(/[a-z]/g, '')) >= 1 && Number(pM[1].replace(/[a-z]/g, '')) <= 40 && !/^(?:Jahre|ans|anni|Tage|jours|giorni|Monate|mois|mesi|CHF|Fr\.|%)/i.test(pM[2])) {
        flush();
        curPara = pM[1];
        buf.push(pM[2].trim());
        continue;
      }
      buf.push(line);
    }
    flush();

    return { units, articles, hasArtHeaders };
  }

  function parseNumberToken(s) {
    if (!s) return NaN;
    const low = s.toLowerCase().trim();
    if (NUM_WORDS[low] !== undefined) return NUM_WORDS[low];
    return parseFloat(low.replace(/['’\u202f\u00a0\s]/g, '').replace(',', '.'));
  }

  function extractMoney(t) {
    const vals = new Set();
    const re = /(?:CHF|Fr\.|CHF\.|francs?|franchi|Franken)\s*(\d{1,3}(?:['’\u202f\u00a0]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)|(\d{1,3}(?:['’\u202f\u00a0]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:CHF|Fr\.|francs?|franchi|Franken)\b/gi;
    let m;
    while ((m = re.exec(t)) !== null) {
      const n = parseNumberToken(m[1] || m[2]);
      if (!isNaN(n) && n > 0) vals.add(n);
    }
    return [...vals].sort((a, b) => a - b);
  }

  function extractPercent(t) {
    const vals = new Set();
    const re = /(\d+(?:[.,]\d+)?)\s*(?:%|Prozent|pour\s+cent|per\s+cento)\b/gi;
    let m;
    while ((m = re.exec(t)) !== null) {
      const n = parseFloat(m[1].replace(',', '.'));
      if (!isNaN(n)) vals.add(n);
    }
    return [...vals].sort((a, b) => a - b);
  }

  function extractDurations(t) {
    const out = [];
    const re = /\b(\d+|ein(?:e|em|en|er|es)?|eins|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwoelf|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)\s+(?:weitere\s+|zusätzliche\s+|autres\s+|altri\s+)?(Arbeitstagen?|Arbeitstag|Kalendertagen?|Tagen?|Tag|Wochen?|Monaten?|Monat|Jahren?|Jahr|jours?\s+ouvrables?|jours?\s+civils?|jours?|semaines?|mois|ans?|années?|giorni\s+lavorativi|giorni|giorno|settimane?|settimana|mesi|mese|anni|anno)\b/gi;
    let m;
    while ((m = re.exec(t)) !== null) {
      const n = parseNumberToken(m[1]);
      if (isNaN(n)) continue;
      const u = m[2].toLowerCase();
      let unit = 'day';
      let isWork = false;
      if (/arbeitstag|ouvrable|lavorativ/.test(u)) { unit = 'day'; isWork = true; }
      else if (/tag|jour|giorn/.test(u)) unit = 'day';
      else if (/woche|semaine|settiman/.test(u)) unit = 'week';
      else if (/monat|mois|mes/.test(u)) unit = 'month';
      else if (/jahr|an|ann/.test(u)) unit = 'year';
      out.push({ n, unit, isWork, raw: m[0] });
    }
    return out;
  }

  function extractStrictBounds(t, lang) {
    const gt = new Set(), ge = new Set();
    if (lang === 'de') {
      for (const m of t.matchAll(/\b(?:mehr\s+als|über)\s+(\d+(?:['’]\d{3})*)\b/gi)) gt.add(m[1].replace(/['’]/g, ''));
      for (const m of t.matchAll(/\b(?:mindestens|ab)\s+(\d+(?:['’]\d{3})*)\b/gi)) ge.add(m[1].replace(/['’]/g, ''));
    } else if (lang === 'fr') {
      for (const m of t.matchAll(/(?<!égale\s+ou\s+)(?<!égal\s+ou\s+)\b(?:plus\s+de|supérieur(?:e|s)?\s+à|au-delà\s+de)\s+(\d+(?:['’\s]\d{3})*)\b/gi)) gt.add(m[1].replace(/['’\s]/g, ''));
      for (const m of t.matchAll(/\b(?:au\s+moins|dès|à\s+partir\s+de|égale?\s+ou\s+supérieure?\s+à)\s+(\d+(?:['’\s]\d{3})*)\b/gi)) ge.add(m[1].replace(/['’\s]/g, ''));
    } else {
      for (const m of t.matchAll(/(?<!pari\s+o\s+)\b(?:più\s+di|oltre|superiore\s+a)\s+(\d+(?:['’]\d{3})*)\b/gi)) gt.add(m[1].replace(/['’]/g, ''));
      for (const m of t.matchAll(/\b(?:almeno|a\s+partire\s+da|pari\s+o\s+superiore\s+a)\s+(\d+(?:['’]\d{3})*)\b/gi)) ge.add(m[1].replace(/['’]/g, ''));
    }
    return { gt, ge };
  }

  function classifyMinMax(t, lang) {
    let hasMin = false, hasMax = false;
    if (lang === 'de') {
      hasMin = /\b(?:mindestens|wenigstens|nicht\s+unter)\b/i.test(t);
      hasMax = /\b(?:höchstens|maximal|längstens|bis\s+zu|nicht\s+über)\b/i.test(t);
    } else if (lang === 'fr') {
      hasMin = /\b(?:au\s+moins|au\s+minimum|minimale?|non\s+inférieur)\b/i.test(t);
      hasMax = /\b(?:au\s+plus(?!\s+tard)|au\s+maximum|maximale?|jusqu['’]à)\b/i.test(t);
    } else {
      hasMin = /\b(?:almeno|al\s+minimo|non\s+inferiore)\b/i.test(t);
      hasMax = /\b(?:al\s+massimo|al\s+più|sino\s+a|fino\s+a|non\s+superiore)\b/i.test(t);
    }
    if (hasMin && !hasMax) return 'MIN';
    if (hasMax && !hasMin) return 'MAX';
    return null;
  }

  function classifyModality(t, lang) {
    if (t.length > 320 || (t.match(/;/g) || []).length >= 2) return null;
    let obl = false, perm = false, proh = false;
    if (lang === 'de') {
      if (/\b(?:darf|dürfen|kann|können)\b[^.]{0,35}\bnicht\b|\bverboten\b|\bunzulässig\b/i.test(t)) proh = true;
      else if (/\b(?:muss|müssen|ist\s+verpflichtet|sind\s+verpflichtet|hat\s+zu)\b/i.test(t)) obl = true;
      else if (/\b(?:kann|können|darf|dürfen)\b/i.test(t)) perm = true;
    } else if (lang === 'fr') {
      if (/\bne\s+(?:peut|peuvent|doit|doivent)\s+pas\b|\binterdit(?:e|s)?\b/i.test(t)) proh = true;
      else if (/\b(?:doit|doivent|est\s+tenu|sont\s+tenus)\b/i.test(t)) obl = true;
      else if (/\b(?:peut|peuvent)\b/i.test(t)) perm = true;
    } else {
      if (/\bnon\s+(?:può|possono|deve|devono)\b|\bvietat[oaie]\b/i.test(t)) proh = true;
      else if (/\b(?:deve|devono|è\s+tenut[oa]|sono\s+tenut[ei])\b/i.test(t)) obl = true;
      else if (/\b(?:può|possono)\b/i.test(t)) perm = true;
    }
    if (proh) return 'PROHIBITION';
    if (obl) return 'OBLIGATION';
    if (perm) return 'PERMISSION';
    return null;
  }

  function classifyGrossNet(t, lang) {
    let g = false, n = false;
    if (lang === 'de') { g = /\bbrutto/i.test(t); n = /\bnetto/i.test(t); }
    else if (lang === 'fr') { g = /\bbrut(?:e|s|es)?\b/i.test(t); n = /\bnet(?:te|s|tes)?\b/i.test(t) && !/\b(?:internet|cabinet|carnet|robinet|bonnet)\b/i.test(t); }
    else { g = /\blord[oaie]\b/i.test(t); n = /\bnett[oaie]\b/i.test(t) && !/\b(?:internet|biglietto)\b/i.test(t); }
    if (g && !n) return 'GROSS';
    if (n && !g) return 'NET';
    return null;
  }

  function classifyInclExcl(t, lang) {
    let inc = false, exc = false;
    if (lang === 'de') {
      exc = /\b(?:exklusive|nicht\s+inbegriffen|nicht\s+eingeschlossen|ausgeschlossen|mit\s+Ausnahme\s+von|ausgenommen)\b/i.test(t);
      inc = /\b(?:einschliesslich|inklusive)\b/i.test(t) || (/\binbegriffen\b/i.test(t) && !/\bnicht\s+inbegriffen\b/i.test(t));
    } else if (lang === 'fr') {
      exc = /\b(?:à\s+l['’]exception\s+d|hors\s+(?:TVA|taxe|impôt)|non\s+compris|non\s+inclus|exclus(?:e|es)?)\b/i.test(t);
      inc = /\b(?:y\s+compris|inclus(?:e|es)?)\b/i.test(t) && !/\bnon\s+(?:compris|inclus)/i.test(t);
    } else {
      exc = /\b(?:esclus[oaie]|non\s+compres[oaie]|non\s+inclus[oaie]|ad\s+eccezione\s+d|eccettuat[oaie])\b/i.test(t);
      inc = /\b(?:compres[oaie]|inclus[oaie])\b/i.test(t) && !/\bnon\s+(?:compres|inclus)/i.test(t);
    }
    if (inc && !exc) return 'INCL';
    if (exc && !inc) return 'EXCL';
    return null;
  }

  function classifyAndOr(t, lang) {
    // Only check explicit cumulative vs alternative markers or short single-conjunction lists
    if (lang === 'de') {
      if (/\bkumulativ\b|\bsowohl\b[^.]{1,60}\bals\s+auch\b/i.test(t)) return 'AND';
      if (/\balternativ\b|\bentweder\b[^.]{1,60}\boder\b/i.test(t)) return 'OR';
    } else if (lang === 'fr') {
      if (/\bcumulativement\b|\bcumulatives?\b/i.test(t)) return 'AND';
      if (/\balternativement\b|\bsoit\b[^.]{1,60}\bsoit\b/i.test(t)) return 'OR';
    } else {
      if (/\bcumulativamente\b|\bcumulativ[ei]\b/i.test(t)) return 'AND';
      if (/\balternativamente\b|\bo\b[^.]{1,60}\boppure\b/i.test(t)) return 'OR';
    }
    return null;
  }

  function escapeLean(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
  }

  /**
   * Main entry point: verify up to 3 language versions ({ de, fr, it }).
   */
  function verify(inputs, opts) {
    const repealedMap = (opts && opts.repealedMap) || (typeof root !== 'undefined' && root.SWISS_REPEALED_SR) || {};
    const supersededMap = (opts && opts.supersededMap) || (typeof root !== 'undefined' && root.SWISS_SUPERSEDED_SR) || {};

    const clean = {
      de: normalizeInput(inputs.de),
      fr: normalizeInput(inputs.fr),
      it: normalizeInput(inputs.it),
    };
    const activeLangs = ['de', 'fr', 'it'].filter(l => clean[l].length > 0);
    const parsed = {};
    for (const l of activeLangs) parsed[l] = parseStructure(clean[l]);

    const findings = [];
    let seq = 1;
    const add = (f) => {
      const id = `DRAFT-${String(seq++).padStart(3, '0')}`;
      findings.push({ id, ...f });
    };

    // ==================== SINGLE-LANGUAGE CHECKS ====================
    for (const lang of activeLangs) {
      const L = lang.toUpperCase();
      const text = clean[lang];
      const flat = text.replace(/\s+/g, ' ');

      // 1. Impossible calendar dates (DD.MM.YYYY)
      for (const m of flat.matchAll(/\b(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\b/g)) {
        const d = +m[1], mo = +m[2], y = +m[3];
        if (y < 1800 || y > 2200 || mo < 1 || mo > 12) continue;
        if (d > maxDaysInMonth(y, mo) && d <= 31) {
          add({
            code: 'impossible_date',
            tKey: 'impossible_date_num',
            params: { raw: m[0], L, mo, y, maxD: maxDaysInMonth(y, mo) },
            severity: 'high',
            title: `Calendar-impossible date: "${m[0]}" (${L})`,
            location: L,
            explanation: `The date ${m[0]} does not exist in the Gregorian calendar (month ${mo} of ${y} has ${maxDaysInMonth(y, mo)} days).`,
            snippets: { [lang]: flat.slice(Math.max(0, m.index - 70), m.index + 100) },
            lean: `theorem check_${seq - 1} : verifyFinding (.impossibleDate ⟨"DRAFT", ⟨${y}, ${mo}, ${d}⟩⟩) = true := by decide`,
          });
        }
      }
      // Named months
      for (const m of flat.matchAll(/\b(\d{1,2})(?:er|°)?\.?\s+(januar|februar|märz|maerz|april|mai|juni|juli|august|september|oktober|november|dezember|janvier|février|fevrier|mars|avril|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)(?:\s+(\d{4}))?\b/gi)) {
        const d = +m[1], mo = MONTHS[m[2].toLowerCase()], y = m[3] ? +m[3] : null;
        if (!mo) continue;
        if (mo === 2 && d === 29 && !y) continue; // generic Feb 29 allowed
        const maxD = maxDaysInMonth(y || 2023, mo);
        if (d > maxD && d <= 31) {
          add({
            code: 'impossible_date',
            tKey: 'impossible_date_named',
            params: { raw: m[0], L, monthName: m[2], y: y || '', maxD },
            severity: 'high',
            title: `Calendar-impossible date: "${m[0]}" (${L})`,
            location: L,
            explanation: `"${m[0]}" does not exist in the Gregorian calendar (${m[2]} ${y || ''} has at most ${maxD} days).`,
            snippets: { [lang]: flat.slice(Math.max(0, m.index - 70), m.index + 100) },
            lean: `theorem check_${seq - 1} : verifyFinding (.impossibleDate ⟨"DRAFT", ⟨${y || 2023}, ${mo}, ${d}⟩⟩) = true := by decide`,
          });
        }
      }

      // 2. Repeated consecutive words (length >= 2 so "de de" / "la la" / "zu zu" are caught)
      const seenRep = new Set();
      for (const m of flat.matchAll(/(?:^|[\s(«„'])([a-zA-ZäöüÄÖÜßéèêëàâîïôùûçìò]{2,})\s+\1(?=[\s.,;:!?»“)']|$)/gi)) {
        const w = m[1].toLowerCase();
        if (WHITELIST_REPEATS.has(w) || seenRep.has(w)) continue;
        if (m[1] === m[1].toUpperCase()) continue; // skip acronyms
        seenRep.add(w);
        add({
          code: 'repeated_word',
          tKey: 'repeated_word',
          params: { word: m[1], L },
          severity: 'medium',
          title: `Repeated consecutive word: "${m[1]} ${m[1]}" (${L})`,
          location: L,
          explanation: `Possible drafting typo: "${m[1]}" is repeated consecutively without punctuation.`,
          snippets: { [lang]: flat.slice(Math.max(0, m.index - 60), m.index + 90) },
          lean: `theorem check_${seq - 1} : verifyFinding (.repeatedWord ⟨"DRAFT", "${escapeLean(m[1])}", "${escapeLean(m[1])}"⟩) = true := by decide`,
        });
      }

      // 3. Repealed federal SR / RS citations
      const seenSr = new Set();
      for (const m of flat.matchAll(/\b(?:SR|RS)\s+(\d{3}(?:\.\d+)*)\b/g)) {
        const sr = m[1];
        if (seenSr.has(sr)) continue;
        const ctx = flat.slice(Math.max(0, m.index - 100), m.index + 120);
        if (/\b(?:RSG|RSV|RSF|RSJU|RSN|RS\/|canton|kantonal|aufgehoben|Aufhebung|abrog|bisherig|altrechtlich|ancien)\b/i.test(ctx)) continue;
        if (repealedMap[sr]) {
          seenSr.add(sr);
          const info = repealedMap[sr];
          add({
            code: 'repealed_sr',
            tKey: 'repealed_sr',
            params: { sr, L, d: info.d || '', t: info.t || '' },
            severity: 'high',
            title: `Reference to repealed federal act SR ${sr} (${L})`,
            location: L,
            explanation: `SR ${sr} was repealed${info.d ? ' on ' + info.d : ''}${info.t ? ' (' + info.t + ')' : ''}. Verify whether this citation should point to the successor act or is an intentional transitional reference.`,
            snippets: { [lang]: ctx },
            lean: `theorem check_${seq - 1} : verifyFinding (.brokenRef ⟨"DRAFT", "DRAFT", "${L}", "${sr}", none, .repealedUndated, ⟨2026, 12, 17⟩, false⟩) = true := by decide`,
          });
        }
      }

      // 3b. Superseded dated federal SR citations (e.g. DSG vom 19. Juni 1992, EnG vom 26. Juni 1998)
      for (const m of flat.matchAll(/(?:vom|du|del)\s+(\d{1,2})(?:er|°)?\.?\s+(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|janvier|février|fevrier|mars|avril|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\s+(\d{4})[^.;]{0,70}?\b(?:SR|RS)\s+(\d{3}(?:\.\d+)*)\b/gi)) {
        const iso = `${m[3]}-${String(MONTHS[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
        const sr = m[4];
        const sup = supersededMap[sr];
        if (sup && iso < sup.oldBefore && !seenSr.has(sr + ':' + iso)) {
          seenSr.add(sr + ':' + iso);
          const ctx = flat.slice(Math.max(0, m.index - 80), m.index + 120);
          if (/aufgehoben|abrog|bisherig|altrechtlich|ancien/i.test(ctx)) continue;
          add({
            code: 'repealed_sr',
            tKey: 'superseded_sr',
            params: { sr, iso, L, note: sup.note },
            severity: 'high',
            title: `Outdated enactment date for SR ${sr}: ${iso} (${L})`,
            location: L,
            explanation: `${sup.note}. Cited text uses enactment date ${iso}.`,
            snippets: { [lang]: ctx },
            lean: `theorem check_${seq - 1} : verifyFinding (.brokenRef ⟨"DRAFT", "DRAFT", "${L}", "${sr}", none, .repealedUndated, ⟨2026, 12, 17⟩, false⟩) = true := by decide`,
          });
        }
      }
    }

    // ==================== MULTILINGUAL CHECKS (2 or 3 languages) ====================
    if (activeLangs.length >= 2) {
      // 4. Structural mismatches (missing articles or paragraphs)
      const allAnyArts = new Set();
      const anyHasHeaders = activeLangs.some(l => parsed[l].hasArtHeaders);
      if (anyHasHeaders) {
        for (const l of activeLangs) for (const a of parsed[l].articles.keys()) allAnyArts.add(a);
        for (const art of [...allAnyArts].sort()) {
          if (art === 'Text') continue;
          const present = activeLangs.filter(l => parsed[l].articles.has(art));
          const missing = activeLangs.filter(l => !parsed[l].articles.has(art));
          if (missing.length > 0 && present.length > 0) {
            add({
              code: 'structural_missing',
              tKey: 'missing_art',
              params: { art, present: present.map(x => x.toUpperCase()).join('/'), missing: missing.map(x => x.toUpperCase()).join(', ') },
              severity: 'high',
              title: `Missing ${art} in ${missing.map(x => x.toUpperCase()).join(', ')}`,
              location: art,
              explanation: `${art} is present in ${present.map(x => x.toUpperCase()).join('/')} but missing in ${missing.map(x => x.toUpperCase()).join('/')}.`,
              snippets: Object.fromEntries(present.map(l => [l, [...parsed[l].units.values()].find(u => u.art === art)?.text.slice(0, 180) || ''])),
              lean: `theorem check_${seq - 1} : verifyFinding (.multilingualDivergence ⟨"DRAFT", ["${escapeLean(art)}"], []⟩) = true := by decide`,
            });
          } else if (present.length >= 2) {
            // Check missing paragraphs inside the same article
            const allParas = new Set();
            for (const l of present) for (const p of parsed[l].articles.get(art)) allParas.add(p);
            if (allParas.size >= 2) {
              for (const p of [...allParas].sort((a, b) => Number(a) - Number(b))) {
                const pPres = present.filter(l => parsed[l].articles.get(art).has(p));
                const pMiss = present.filter(l => !parsed[l].articles.get(art).has(p));
                if (pMiss.length > 0 && pPres.length > 0) {
                  add({
                    code: 'structural_missing',
                    tKey: 'missing_para',
                    params: { para: p, art, present: pPres.map(x => x.toUpperCase()).join('/'), missing: pMiss.map(x => x.toUpperCase()).join(', ') },
                    severity: 'high',
                    title: `Missing paragraph ${p} in ${art} (${pMiss.map(x => x.toUpperCase()).join(', ')})`,
                    location: `${art}, Abs. ${p}`,
                    explanation: `Paragraph ${p} of ${art} appears in ${pPres.map(x => x.toUpperCase()).join('/')} but is missing in ${pMiss.map(x => x.toUpperCase()).join('/')}.`,
                    snippets: Object.fromEntries(pPres.map(l => [l, parsed[l].units.get(`${art}::${p}`)?.text.slice(0, 180) || ''])),
                    lean: `theorem check_${seq - 1} : verifyFinding (.multilingualDivergence ⟨"DRAFT", ["${escapeLean(art)}::${p}"], []⟩) = true := by decide`,
                  });
                }
              }
            }
          }
        }
      }

      // Collect all aligned unit keys present in >= 2 languages
      const allKeys = new Set();
      for (const l of activeLangs) for (const k of parsed[l].units.keys()) allKeys.add(k);

      for (const key of allKeys) {
        const segs = {};
        const langsHere = [];
        for (const l of activeLangs) {
          const u = parsed[l].units.get(key);
          if (u) { segs[l] = u.text; langsHere.push(l); }
        }
        if (langsHere.length < 2) continue;
        const loc = key.startsWith('Text::') ? `Paragraph ${key.split('::')[1]}` : key.replace('::', ', Abs. ');

        // 5a. Monetary mismatches
        const moneyByLang = Object.fromEntries(langsHere.map(l => [l, extractMoney(segs[l])]));
        const withMoney = langsHere.filter(l => moneyByLang[l].length > 0);
        if (withMoney.length >= 2) {
          const sigs = new Set(withMoney.map(l => moneyByLang[l].join(',')));
          if (sigs.size > 1) {
            const summary = withMoney.map(l => `${l.toUpperCase()}: CHF ${moneyByLang[l].join(', ')}`).join(' vs. ');
            add({
              code: 'numeric_monetary_mismatch',
              tKey: 'monetary_mismatch',
              params: { summary, loc },
              severity: 'high',
              title: `Monetary mismatch (${summary})`,
              location: loc,
              explanation: `Different monetary amounts appear across languages in ${loc}: ${summary}.`,
              snippets: segs,
              lean: `theorem check_${seq - 1} : verifyFinding (.numericDivergence ⟨"DRAFT", "chf", ${Math.round(moneyByLang[withMoney[0]][0])}, ${Math.round(moneyByLang[withMoney[withMoney.length - 1]][0])}⟩) = true := by decide`,
            });
          }
        }

        // 5b. Percentage mismatches
        const pctByLang = Object.fromEntries(langsHere.map(l => [l, extractPercent(segs[l])]));
        const withPct = langsHere.filter(l => pctByLang[l].length > 0);
        if (withPct.length >= 2) {
          const sigs = new Set(withPct.map(l => pctByLang[l].join(',')));
          if (sigs.size > 1) {
            const summary = withPct.map(l => `${l.toUpperCase()}: ${pctByLang[l].join('%, ')}%`).join(' vs. ');
            add({
              code: 'numeric_monetary_mismatch',
              tKey: 'pct_mismatch',
              params: { summary, loc },
              severity: 'high',
              title: `Percentage mismatch (${summary})`,
              location: loc,
              explanation: `Different percentages appear across languages in ${loc}: ${summary}.`,
              snippets: segs,
              lean: `theorem check_${seq - 1} : verifyFinding (.numericDivergence ⟨"DRAFT", "pct", ${Math.round(pctByLang[withPct[0]][0])}, ${Math.round(pctByLang[withPct[withPct.length - 1]][0])}⟩) = true := by decide`,
            });
          }
        }

        // 6. Duration / time-unit mismatches
        const durByLang = Object.fromEntries(langsHere.map(l => [l, extractDurations(segs[l])]));
        const withDur = langsHere.filter(l => durByLang[l].length > 0);
        if (withDur.length >= 2) {
          const sigs = new Set(withDur.map(l => durByLang[l].map(d => `${d.n}${d.unit}`).sort().join(',')));
          if (sigs.size > 1) {
            const summary = withDur.map(l => `${l.toUpperCase()}: ${durByLang[l].map(d => d.raw).join(', ')}`).join(' vs. ');
            add({
              code: 'duration_unit_mismatch',
              tKey: 'duration_mismatch',
              params: { summary, loc },
              severity: 'high',
              title: `Duration / time-unit mismatch (${summary})`,
              location: loc,
              explanation: `Different durations or time units appear across languages in ${loc}: ${summary}.`,
              snippets: segs,
              lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "${escapeLean(durByLang[withDur[0]][0].raw)}", "${escapeLean(durByLang[withDur[withDur.length - 1]][0].raw)}"⟩) = true := by decide`,
            });
          }

          // 7. Working days vs. calendar days
          const hasWork = withDur.filter(l => durByLang[l].some(d => d.isWork));
          const hasPlainDay = withDur.filter(l => durByLang[l].some(d => d.unit === 'day' && !d.isWork) && !durByLang[l].some(d => d.isWork));
          if (hasWork.length > 0 && hasPlainDay.length > 0) {
            add({
              code: 'working_vs_calendar_days',
              tKey: 'working_vs_calendar',
              params: { workLangs: hasWork.map(x => x.toUpperCase()).join('/'), plainLangs: hasPlainDay.map(x => x.toUpperCase()).join('/') },
              severity: 'high',
              title: `Working days vs. calendar days (${hasWork.map(x => x.toUpperCase()).join('/')} vs. ${hasPlainDay.map(x => x.toUpperCase()).join('/')})`,
              location: loc,
              explanation: `${hasWork.map(x => x.toUpperCase()).join('/')} specifies working days (Arbeitstage / jours ouvrables / giorni lavorativi), while ${hasPlainDay.map(x => x.toUpperCase()).join('/')} specifies plain calendar days.`,
              snippets: segs,
              lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "working_days", "calendar_days"⟩) = true := by decide`,
            });
          }
        }

        // 8a. Min vs. Max inversion
        const mmByLang = Object.fromEntries(langsHere.map(l => [l, classifyMinMax(segs[l], l)]));
        const withMm = langsHere.filter(l => mmByLang[l] !== null);
        if (withMm.length >= 2 && new Set(withMm.map(l => mmByLang[l])).size > 1) {
          const summary = withMm.map(l => `${l.toUpperCase()}: ${mmByLang[l]}`).join(' vs. ');
          add({
            code: 'minmax_boundary_flip',
            tKey: 'minmax_flip',
            params: { summary, loc },
            severity: 'high',
            title: `Min vs. Max inversion (${summary})`,
            location: loc,
            explanation: `One language sets a lower bound (MIN / at least) while another sets an upper bound (MAX / at most) in ${loc}: ${summary}.`,
            snippets: segs,
            lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "MIN", "MAX"⟩) = true := by decide`,
          });
        }

        // 8b. Strict (>) vs. Non-Strict (>=) boundary flip on same number
        const bByLang = Object.fromEntries(langsHere.map(l => [l, extractStrictBounds(segs[l], l)]));
        const allGt = new Set(langsHere.flatMap(l => [...bByLang[l].gt]));
        const allGe = new Set(langsHere.flatMap(l => [...bByLang[l].ge]));
        for (const num of allGt) {
          if (allGe.has(num) && Number(num) >= 2) {
            const gtLangs = langsHere.filter(l => bByLang[l].gt.has(num) && !bByLang[l].ge.has(num));
            const geLangs = langsHere.filter(l => bByLang[l].ge.has(num) && !bByLang[l].gt.has(num));
            if (gtLangs.length > 0 && geLangs.length > 0) {
              add({
                code: 'minmax_boundary_flip',
                tKey: 'strict_boundary',
                params: { num, gtLangs: gtLangs.map(x => x.toUpperCase()).join('/'), geLangs: geLangs.map(x => x.toUpperCase()).join('/') },
                severity: 'medium',
                title: `Strict (>${num}) vs. inclusive (≥${num}) boundary flip`,
                location: loc,
                explanation: `${gtLangs.map(x => x.toUpperCase()).join('/')} sets a strict bound (> ${num}), while ${geLangs.map(x => x.toUpperCase()).join('/')} sets an inclusive bound (≥ ${num}).`,
                snippets: segs,
                lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "STRICT (>${num})", "INCLUSIVE (>=${num})"⟩) = true := by decide`,
              });
              break;
            }
          }
        }

        // 9a. Deontic modal flip (may vs must vs must not)
        const modByLang = Object.fromEntries(langsHere.map(l => [l, classifyModality(segs[l], l)]));
        const withMod = langsHere.filter(l => modByLang[l] !== null);
        if (withMod.length >= 2 && new Set(withMod.map(l => modByLang[l])).size > 1) {
          const summary = withMod.map(l => `${l.toUpperCase()}: ${modByLang[l]}`).join(' vs. ');
          add({
            code: 'modal_logic_flip',
            tKey: 'modal_flip',
            params: { summary, loc },
            severity: 'high',
            title: `Deontic modal flip (${summary})`,
            location: loc,
            explanation: `The obligation/permission/prohibition strength differs across languages in ${loc}: ${summary}.`,
            snippets: segs,
            lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "${modByLang[withMod[0]]}", "${modByLang[withMod[withMod.length - 1]]}"⟩) = true := by decide`,
          });
        }

        // 9b. Explicit AND vs OR logic flip
        const aoByLang = Object.fromEntries(langsHere.map(l => [l, classifyAndOr(segs[l], l)]));
        const withAo = langsHere.filter(l => aoByLang[l] !== null);
        if (withAo.length >= 2 && new Set(withAo.map(l => aoByLang[l])).size > 1) {
          const summary = withAo.map(l => `${l.toUpperCase()}: ${aoByLang[l]}`).join(' vs. ');
          add({
            code: 'modal_logic_flip',
            tKey: 'and_or_flip',
            params: { summary, loc },
            severity: 'high',
            title: `Cumulative (AND) vs. alternative (OR) flip (${summary})`,
            location: loc,
            explanation: `Explicit cumulative vs. alternative connector differs across languages in ${loc}: ${summary}.`,
            snippets: segs,
            lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "AND", "OR"⟩) = true := by decide`,
          });
        }

        // 10a. Gross vs Net
        const gnByLang = Object.fromEntries(langsHere.map(l => [l, classifyGrossNet(segs[l], l)]));
        const withGn = langsHere.filter(l => gnByLang[l] !== null);
        if (withGn.length >= 2 && new Set(withGn.map(l => gnByLang[l])).size > 1) {
          const summary = withGn.map(l => `${l.toUpperCase()}: ${gnByLang[l]}`).join(' vs. ');
          add({
            code: 'gross_net_incl_excl',
            tKey: 'gross_net',
            params: { summary, loc },
            severity: 'high',
            title: `Gross vs. Net swap (${summary})`,
            location: loc,
            explanation: `Gross and net qualifiers disagree across languages in ${loc}: ${summary}.`,
            snippets: segs,
            lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "GROSS", "NET"⟩) = true := by decide`,
          });
        }

        // 10b. Inclusive vs Exclusive
        const ieByLang = Object.fromEntries(langsHere.map(l => [l, classifyInclExcl(segs[l], l)]));
        const withIe = langsHere.filter(l => ieByLang[l] !== null);
        if (withIe.length >= 2 && new Set(withIe.map(l => ieByLang[l])).size > 1) {
          const summary = withIe.map(l => `${l.toUpperCase()}: ${ieByLang[l]}`).join(' vs. ');
          add({
            code: 'gross_net_incl_excl',
            tKey: 'incl_excl',
            params: { summary, loc },
            severity: 'medium',
            title: `Inclusive vs. Exclusive flip (${summary})`,
            location: loc,
            explanation: `Inclusive vs. exclusive wording disagrees across languages in ${loc}: ${summary}.`,
            snippets: segs,
            lean: `theorem check_${seq - 1} : verifyFinding (.modalContradiction ⟨"DRAFT", "INCL", "EXCL"⟩) = true := by decide`,
          });
        }
      }
    }

    // Sort: high -> medium -> info
    const rank = { high: 0, medium: 1, info: 2 };
    findings.sort((a, b) => (rank[a.severity] ?? 3) - (rank[b.severity] ?? 3));

    const totalUnits = activeLangs.reduce((m, l) => Math.max(m, parsed[l].units.size), 0);
    return {
      languages: activeLangs,
      units_checked: totalUnits,
      repealed_sr_catalog_size: Object.keys(repealedMap).length,
      counts: {
        total: findings.length,
        high: findings.filter(f => f.severity === 'high').length,
        medium: findings.filter(f => f.severity === 'medium').length,
      },
      findings,
    };
  }

  function toMarkdown(result) {
    const lines = [
      '# Swiss Law Verifier — Quality Assurance Report',
      '',
      `- **Date:** ${new Date().toISOString().slice(0, 10)}`,
      `- **Languages checked:** ${result.languages.map(l => l.toUpperCase()).join(', ') || 'None'}`,
      `- **Aligned units checked:** ${result.units_checked}`,
      `- **Findings:** ${result.counts.total} (${result.counts.high} high, ${result.counts.medium} medium)`,
      '',
    ];
    if (result.findings.length === 0) {
      lines.push('No deterministic defects or cross-language discrepancies detected.');
      return lines.join('\n');
    }
    for (const f of result.findings) {
      lines.push(`## [${f.severity.toUpperCase()}] ${f.id} — ${f.title}`);
      lines.push(`- **Location:** ${f.location}`);
      lines.push(`- **Check class:** \`${f.code}\``);
      lines.push(`- **Explanation:** ${f.explanation}`);
      for (const [lang, txt] of Object.entries(f.snippets || {})) {
        lines.push(`  - **${lang.toUpperCase()}:** ${txt}`);
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  const SAMPLES = {
    mstg: {
      label: 'SR 321.0 Art. 162 — Min vs. Max Sentencing Flip',
      de: 'Art. 162\n1 Wer vorsätzlich und in verbrecherischer Absicht durch Sprengstoffe oder giftige Gase Leib und Leben von Menschen oder fremdes Eigentum in Gefahr bringt, wird mit Freiheitsstrafe nicht unter einem Jahr bestraft.',
      fr: 'Art. 162\n1 Celui qui, intentionnellement et dans un dessein délictueux, aura exposé à un danger la vie ou l’intégrité corporelle des personnes ou la propriété d’autrui en faisant usage d’explosifs ou de gaz toxiques sera puni d’une peine privative de liberté d’un an au moins.',
      it: 'Art. 162\n1 Chiunque, intenzionalmente e per fine delittuoso, mette in pericolo la vita o l’integrità delle persone o la proprietà altrui con materie esplosive o gas velenosi, è punito con una pena detentiva sino a tre anni o con una pena pecuniaria.',
    },
    timeunit: {
      label: 'SR 131.231 Art. 119 — Months vs. Years Swap',
      de: 'Art. 119\n1 Innerhalb von vier Monaten nach seinem Amtsantritt legt der Staatsrat dem Grossen Rat ein Legislaturprogramm vor.',
      fr: 'Art. 119\n1 Dans les quatre mois qui suivent son entrée en fonction, le Conseil d’Etat soumet au Grand Conseil un programme de législature.',
      it: 'Art. 119\n1 Nei quattro anni dopo la sua entrata in funzione, il Consiglio di Stato presenta al Gran Consiglio un programma di legislatura.',
    },
    gr_fine: {
      label: 'GR 496.100 & Modal / Boundary Sample (Multi-defect)',
      de: 'Art. 1\n1 Das Pflücken geschützter Pflanzen wird mit Busse von CHF 100 bestraft.\n2 Die Bewilligung gilt ab 25 kg Gewicht.\n3 Die Stellungnahme kann innert 10 Arbeitstagen eingereicht werden.\n4 Das Verfahren richtet sich nach dem Ordnungsbussengesetz vom 24. Juni 1970 (SR 741.03).',
      fr: 'Art. 1\n1 La cueillette de plantes protégées est punie d’une amende de CHF 100.\n2 L’autorisation s’applique d’un poids supérieur à 25 kg.\n3 La prise de position doit être déposée dans les 10 jours.\n4 La procédure est régie par la loi sur les amendes d’ordre du 24 juin 1970 (RS 741.03).',
      it: 'Art. 1\n1 La raccolta di piante protette è punita con una multa di CHF 400.\n2 L’autorizzazione si applica per un peso superiore a 25 kg.\n3 La presa di posizione può essere presentata entro 10 giorni lavorativi.\n4 La stagione di riscaldamento termina il 31 settembre.',
    },
    missing_para: {
      label: 'SR 220 Art. 644 — Missing Paragraph + Typo',
      de: 'Art. 644\n1 Die Gesellschaft erwirbt das Recht der Persönlichkeit erst durch die Eintragung in das Handelsregister.\n2 Das Recht der Persönlichkeit wird durch die Eintragung auch dann erworben, wenn die Voraussetzungen der Eintragung tatsächlich nicht vorhanden waren.',
      fr: 'Art. 644\n1 La société n’acquiert la personnalité que par son inscription au registre du commerce.\n2 Elle l’acquiert même si les conditions de de l’inscription n’étaient en fait pas remplies.',
      it: 'Art. 644\n1 La società acquista la personalità soltanto con l’iscrizione nel registro di commercio.',
    },
    clean: {
      label: 'Clean Draft (0 Defects — incl. Italian "via via")',
      de: 'Art. 1\n1 Der Beitrag beträgt mindestens CHF 500 und wird innert 30 Tagen ausbezahlt.\n2 Die Behörde kann die Frist um höchstens 15 Tage verlängern.',
      fr: 'Art. 1\n1 La contribution s’élève au moins à CHF 500 et est versée dans les 30 jours.\n2 L’autorité peut prolonger le délai de 15 jours au plus.',
      it: 'Art. 1\n1 Il contributo ammonta almeno a CHF 500 ed è versato via via entro 30 giorni.\n2 L’autorità può prorogare il termine di 15 giorni al massimo.',
    },
  };

  const api = { verify, normalizeInput, parseStructure, toMarkdown, SAMPLES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SwissLawVerifier = api;
})(typeof window !== 'undefined' ? window : globalThis);
