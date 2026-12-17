/*
 * swiss-law-verifier — Localized Finding Messages (EN / DE / FR / IT)
 * Loaded after engine.js; uses Swiss Standard German (ss, no ß).
 */
(function (root) {
  'use strict';

  const SEV_LABELS = {
    en: { high: 'High', medium: 'Medium' },
    de: { high: 'Hoch', medium: 'Mittel' },
    fr: { high: 'Élevée', medium: 'Moyenne' },
    it: { high: 'Alta', medium: 'Media' },
  };

  const MSG = {
    impossible_date_num: {
      en: p => ({
        title: `Calendar-impossible date: "${p.raw}" (${p.L})`,
        explanation: `The date ${p.raw} does not exist in the Gregorian calendar (month ${p.mo} of ${p.y} has ${p.maxD} days).`,
      }),
      de: p => ({
        title: `Unmögliches Kalenderdatum: «${p.raw}» (${p.L})`,
        explanation: `Das Datum ${p.raw} existiert im gregorianischen Kalender nicht (Monat ${p.mo} des Jahres ${p.y} hat ${p.maxD} Tage).`,
      }),
      fr: p => ({
        title: `Date impossible dans le calendrier : « ${p.raw} » (${p.L})`,
        explanation: `La date ${p.raw} n'existe pas dans le calendrier grégorien (le mois ${p.mo} de l'année ${p.y} compte ${p.maxD} jours).`,
      }),
      it: p => ({
        title: `Data impossibile nel calendario: «${p.raw}» (${p.L})`,
        explanation: `La data ${p.raw} non esiste nel calendario gregoriano (il mese ${p.mo} dell'anno ${p.y} ha ${p.maxD} giorni).`,
      }),
    },
    impossible_date_named: {
      en: p => ({
        title: `Calendar-impossible date: "${p.raw}" (${p.L})`,
        explanation: `"${p.raw}" does not exist in the Gregorian calendar (${p.monthName}${p.y ? ' ' + p.y : ''} has at most ${p.maxD} days).`,
      }),
      de: p => ({
        title: `Unmögliches Kalenderdatum: «${p.raw}» (${p.L})`,
        explanation: `«${p.raw}» existiert im gregorianischen Kalender nicht (${p.monthName}${p.y ? ' ' + p.y : ''} hat höchstens ${p.maxD} Tage).`,
      }),
      fr: p => ({
        title: `Date impossible dans le calendrier : « ${p.raw} » (${p.L})`,
        explanation: `« ${p.raw} » n'existe pas dans le calendrier grégorien (${p.monthName}${p.y ? ' ' + p.y : ''} compte au maximum ${p.maxD} jours).`,
      }),
      it: p => ({
        title: `Data impossibile nel calendario: «${p.raw}» (${p.L})`,
        explanation: `«${p.raw}» non esiste nel calendario gregoriano (${p.monthName}${p.y ? ' ' + p.y : ''} ha al massimo ${p.maxD} giorni).`,
      }),
    },
    repeated_word: {
      en: p => ({
        title: `Repeated consecutive word: "${p.word} ${p.word}" (${p.L})`,
        explanation: `Possible drafting typo: "${p.word}" is repeated consecutively without punctuation.`,
      }),
      de: p => ({
        title: `Doppelt geschriebenes Wort: «${p.word} ${p.word}» (${p.L})`,
        explanation: `Möglicher Redaktionsfehler: Das Wort «${p.word}» steht ohne Satzzeichen zweimal hintereinander.`,
      }),
      fr: p => ({
        title: `Mot répété consécutivement : « ${p.word} ${p.word} » (${p.L})`,
        explanation: `Possible faute de rédaction : le mot « ${p.word} » est répété deux fois de suite sans ponctuation.`,
      }),
      it: p => ({
        title: `Parola ripetuta consecutivamente: «${p.word} ${p.word}» (${p.L})`,
        explanation: `Possibile errore redazionale: la parola «${p.word}» è ripetuta due volte di seguito senza punteggiatura.`,
      }),
    },
    repealed_sr: {
      en: p => ({
        title: `Reference to repealed federal act SR ${p.sr} (${p.L})`,
        explanation: `SR ${p.sr} was repealed${p.d ? ' on ' + p.d : ''}${p.t ? ' (' + p.t + ')' : ''}. Verify whether this citation should point to the successor act or is an intentional transitional reference.`,
      }),
      de: p => ({
        title: `Verweis auf aufgehobenen Bundeserlass SR ${p.sr} (${p.L})`,
        explanation: `SR ${p.sr} wurde${p.d ? ' am ' + p.d : ''} aufgehoben${p.t ? ' (' + p.t + ')' : ''}. Bitte prüfen, ob auf den Nachfolgeerlass verwiesen werden muss oder ob es sich um eine bewusste Übergangsbestimmung handelt.`,
      }),
      fr: p => ({
        title: `Renvoi à un acte fédéral abrogé RS ${p.sr} (${p.L})`,
        explanation: `Le RS ${p.sr} a été abrogé${p.d ? ' le ' + p.d : ''}${p.t ? ' (' + p.t + ')' : ''}. Veuillez vérifier s'il convient de renvoyer à l'acte qui lui succède ou s'il s'agit d'une disposition transitoire voulue.`,
      }),
      it: p => ({
        title: `Rinvio a un atto federale abrogato RS ${p.sr} (${p.L})`,
        explanation: `La RS ${p.sr} è stata abrogata${p.d ? ' il ' + p.d : ''}${p.t ? ' (' + p.t + ')' : ''}. Verificare se il rinvio debba puntare all'atto successivo o se si tratti di una disposizione transitoria intenzionale.`,
      }),
    },
    superseded_sr: {
      en: p => ({
        title: `Outdated enactment date for SR ${p.sr}: ${p.iso} (${p.L})`,
        explanation: `${p.note}. Cited text uses enactment date ${p.iso}.`,
      }),
      de: p => ({
        title: `Veraltetes Erlassdatum für SR ${p.sr}: ${p.iso} (${p.L})`,
        explanation: `${p.note}. Der zitierte Text nennt das Erlassdatum ${p.iso}.`,
      }),
      fr: p => ({
        title: `Date d'adoption obsolète pour le RS ${p.sr} : ${p.iso} (${p.L})`,
        explanation: `${p.note}. Le texte cité indique la date d'adoption ${p.iso}.`,
      }),
      it: p => ({
        title: `Data di adozione obsoleta per la RS ${p.sr}: ${p.iso} (${p.L})`,
        explanation: `${p.note}. Il testo citato riporta la data di adozione ${p.iso}.`,
      }),
    },
    missing_art: {
      en: p => ({
        title: `Missing ${p.art} in ${p.missing}`,
        explanation: `${p.art} is present in ${p.present} but missing in ${p.missing}.`,
      }),
      de: p => ({
        title: `${p.art} fehlt auf ${p.missing}`,
        explanation: `${p.art} ist in der Fassung ${p.present} vorhanden, fehlt jedoch auf ${p.missing}.`,
      }),
      fr: p => ({
        title: `${p.art} manquant en ${p.missing}`,
        explanation: `${p.art} figure dans la version ${p.present}, mais manque en ${p.missing}.`,
      }),
      it: p => ({
        title: `${p.art} mancante in ${p.missing}`,
        explanation: `${p.art} è presente nella versione ${p.present}, ma manca in ${p.missing}.`,
      }),
    },
    missing_para: {
      en: p => ({
        title: `Missing paragraph ${p.para} in ${p.art} (${p.missing})`,
        explanation: `Paragraph ${p.para} of ${p.art} appears in ${p.present} but is missing in ${p.missing}.`,
      }),
      de: p => ({
        title: `Absatz ${p.para} in ${p.art} fehlt (${p.missing})`,
        explanation: `Absatz ${p.para} von ${p.art} ist in ${p.present} vorhanden, fehlt jedoch auf ${p.missing}.`,
      }),
      fr: p => ({
        title: `Alinéa ${p.para} manquant à l'${p.art} (${p.missing})`,
        explanation: `L'alinéa ${p.para} de l'${p.art} figure en ${p.present}, mais manque en ${p.missing}.`,
      }),
      it: p => ({
        title: `Capoverso ${p.para} mancante nell'${p.art} (${p.missing})`,
        explanation: `Il capoverso ${p.para} dell'${p.art} figura in ${p.present}, ma manca in ${p.missing}.`,
      }),
    },
    monetary_mismatch: {
      en: p => ({
        title: `Monetary mismatch (${p.summary})`,
        explanation: `Different monetary amounts appear across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Abweichender Geldbetrag (${p.summary})`,
        explanation: `In ${p.loc} weichen die Geldbeträge zwischen den Sprachfassungen voneinander ab: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Divergence de montant (${p.summary})`,
        explanation: `Des montants différents figurent selon la langue dans ${p.loc} : ${p.summary}.`,
      }),
      it: p => ({
        title: `Importo divergente (${p.summary})`,
        explanation: `In ${p.loc} compaiono importi monetari diversi tra le versioni linguistiche: ${p.summary}.`,
      }),
    },
    pct_mismatch: {
      en: p => ({
        title: `Percentage mismatch (${p.summary})`,
        explanation: `Different percentages appear across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Abweichender Prozentsatz (${p.summary})`,
        explanation: `In ${p.loc} weichen die Prozentsätze zwischen den Sprachfassungen voneinander ab: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Divergence de pourcentage (${p.summary})`,
        explanation: `Des pourcentages différents figurent selon la langue dans ${p.loc} : ${p.summary}.`,
      }),
      it: p => ({
        title: `Percentuale divergente (${p.summary})`,
        explanation: `In ${p.loc} compaiono percentuali diverse tra le versioni linguistiche: ${p.summary}.`,
      }),
    },
    duration_mismatch: {
      en: p => ({
        title: `Duration / time-unit mismatch (${p.summary})`,
        explanation: `Different durations or time units appear across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Abweichende Dauer / Zeiteinheit (${p.summary})`,
        explanation: `In ${p.loc} weichen die Zeitangaben oder Zeiteinheiten zwischen den Sprachfassungen voneinander ab: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Divergence de durée / d'unité de temps (${p.summary})`,
        explanation: `Des durées ou des unités de temps différentes figurent selon la langue dans ${p.loc} : ${p.summary}.`,
      }),
      it: p => ({
        title: `Durata / unità di tempo divergente (${p.summary})`,
        explanation: `In ${p.loc} compaiono durate o unità di tempo diverse tra le versioni linguistiche: ${p.summary}.`,
      }),
    },
    working_vs_calendar: {
      en: p => ({
        title: `Working days vs. calendar days (${p.workLangs} vs. ${p.plainLangs})`,
        explanation: `${p.workLangs} specifies working days (Arbeitstage / jours ouvrables / giorni lavorativi), while ${p.plainLangs} specifies plain calendar days.`,
      }),
      de: p => ({
        title: `Arbeitstage vs. Kalendertage (${p.workLangs} vs. ${p.plainLangs})`,
        explanation: `${p.workLangs} nennt ausdrücklich Arbeitstage, während ${p.plainLangs} gewöhnliche Tage (Kalendertage) nennt.`,
      }),
      fr: p => ({
        title: `Jours ouvrables vs jours civils (${p.workLangs} vs ${p.plainLangs})`,
        explanation: `${p.workLangs} mentionne expressément des jours ouvrables, tandis que ${p.plainLangs} indique des jours ordinaires (jours civils).`,
      }),
      it: p => ({
        title: `Giorni lavorativi vs giorni di calendario (${p.workLangs} vs ${p.plainLangs})`,
        explanation: `${p.workLangs} indica espressamente giorni lavorativi, mentre ${p.plainLangs} indica giorni ordinari (di calendario).`,
      }),
    },
    minmax_flip: {
      en: p => ({
        title: `Min vs. Max inversion (${p.summary})`,
        explanation: `One language sets a lower bound (MIN / at least) while another sets an upper bound (MAX / at most) in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Umkehrung Minimum vs. Maximum (${p.summary})`,
        explanation: `In ${p.loc} legt eine Sprachfassung eine Untergrenze (MIN / mindestens) und eine andere eine Obergrenze (MAX / höchstens) fest: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Inversion minimum vs maximum (${p.summary})`,
        explanation: `Dans ${p.loc}, une langue fixe une limite inférieure (MIN / au moins) tandis qu'une autre fixe une limite supérieure (MAX / au plus) : ${p.summary}.`,
      }),
      it: p => ({
        title: `Inversione minimo vs massimo (${p.summary})`,
        explanation: `In ${p.loc}, una lingua fissa un limite inferiore (MIN / almeno) mentre un'altra fissa un limite superiore (MAX / al massimo): ${p.summary}.`,
      }),
    },
    strict_boundary: {
      en: p => ({
        title: `Strict (>${p.num}) vs. inclusive (≥${p.num}) boundary flip`,
        explanation: `${p.gtLangs} sets a strict bound (> ${p.num}), while ${p.geLangs} sets an inclusive bound (≥ ${p.num}).`,
      }),
      de: p => ({
        title: `Strikte (>${p.num}) vs. einschliessende (≥${p.num}) Grenze`,
        explanation: `${p.gtLangs} legt eine strikte Grenze (> ${p.num}) fest, während ${p.geLangs} eine einschliessende Grenze (≥ ${p.num}) verwendet.`,
      }),
      fr: p => ({
        title: `Seuil strict (>${p.num}) vs inclusif (≥${p.num})`,
        explanation: `${p.gtLangs} fixe un seuil strict (> ${p.num}), tandis que ${p.geLangs} fixe un seuil inclusif (≥ ${p.num}).`,
      }),
      it: p => ({
        title: `Soglia stretta (>${p.num}) vs inclusiva (≥${p.num})`,
        explanation: `${p.gtLangs} fissa una soglia stretta (> ${p.num}), mentre ${p.geLangs} fissa una soglia inclusiva (≥ ${p.num}).`,
      }),
    },
    modal_flip: {
      en: p => ({
        title: `Deontic modal flip (${p.summary})`,
        explanation: `The obligation/permission/prohibition strength differs across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Abweichendes Modalverb (${p.summary})`,
        explanation: `In ${p.loc} unterscheidet sich die Verbindlichkeit (Pflicht / Erlaubnis / Verbot) zwischen den Sprachfassungen: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Divergence de modalité (${p.summary})`,
        explanation: `Dans ${p.loc}, le degré d'obligation (devoir / pouvoir / interdiction) diffère selon la langue : ${p.summary}.`,
      }),
      it: p => ({
        title: `Divergenza modale (${p.summary})`,
        explanation: `In ${p.loc}, il grado di vincolatività (obbligo / facoltà / divieto) differisce tra le versioni linguistiche: ${p.summary}.`,
      }),
    },
    and_or_flip: {
      en: p => ({
        title: `Cumulative (AND) vs. alternative (OR) flip (${p.summary})`,
        explanation: `Explicit cumulative vs. alternative connector differs across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Kumulativ (UND) vs. alternativ (ODER) (${p.summary})`,
        explanation: `In ${p.loc} weicht die Verknüpfung (kumulativ vs. alternativ) zwischen den Sprachfassungen ab: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Cumulatif (ET) vs alternatif (OU) (${p.summary})`,
        explanation: `Dans ${p.loc}, le lien logique (cumulatif vs alternatif) diffère selon la langue : ${p.summary}.`,
      }),
      it: p => ({
        title: `Cumulativo (E) vs alternativo (O) (${p.summary})`,
        explanation: `In ${p.loc}, il connettivo logico (cumulativo vs alternativo) differisce tra le lingue: ${p.summary}.`,
      }),
    },
    gross_net: {
      en: p => ({
        title: `Gross vs. Net swap (${p.summary})`,
        explanation: `Gross and net qualifiers disagree across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Brutto vs. Netto vertauscht (${p.summary})`,
        explanation: `In ${p.loc} widersprechen sich die Angaben zu brutto und netto zwischen den Sprachfassungen: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Inversion brut vs net (${p.summary})`,
        explanation: `Dans ${p.loc}, les mentions brut et net divergent selon la langue : ${p.summary}.`,
      }),
      it: p => ({
        title: `Inversione lordo vs netto (${p.summary})`,
        explanation: `In ${p.loc}, le indicazioni lordo e netto divergono tra le lingue: ${p.summary}.`,
      }),
    },
    incl_excl: {
      en: p => ({
        title: `Inclusive vs. Exclusive flip (${p.summary})`,
        explanation: `Inclusive vs. exclusive wording disagrees across languages in ${p.loc}: ${p.summary}.`,
      }),
      de: p => ({
        title: `Inklusive vs. exklusive vertauscht (${p.summary})`,
        explanation: `In ${p.loc} widersprechen sich einschliessende und ausschliessende Formulierungen: ${p.summary}.`,
      }),
      fr: p => ({
        title: `Inversion inclus vs exclu (${p.summary})`,
        explanation: `Dans ${p.loc}, les formulations inclusives et exclusives divergent selon la langue : ${p.summary}.`,
      }),
      it: p => ({
        title: `Inversione incluso vs escluso (${p.summary})`,
        explanation: `In ${p.loc}, le formulazioni inclusive ed esclusive divergono tra le lingue: ${p.summary}.`,
      }),
    },
  };

  function formatFinding(f, uiLang) {
    const lang = ['en', 'de', 'fr', 'it'].includes(uiLang) ? uiLang : 'en';
    const entry = f.tKey && MSG[f.tKey];
    const fn = entry && (entry[lang] || entry.en);
    const localized = fn ? fn(f.params || {}) : { title: f.title, explanation: f.explanation };
    return {
      title: localized.title,
      explanation: localized.explanation,
      severityLabel: (SEV_LABELS[lang] && SEV_LABELS[lang][f.severity]) || f.severity,
    };
  }

  function formatMarkdown(result, uiLang) {
    const lang = ['en', 'de', 'fr', 'it'].includes(uiLang) ? uiLang : 'en';
    const H = {
      en: { h1: 'Swiss Law Verifier — Quality Assurance Report', date: 'Date', langs: 'Languages checked', units: 'Aligned units checked', count: 'Findings', high: 'high', med: 'medium', none: 'No deterministic defects or cross-language discrepancies detected.', loc: 'Location', cls: 'Check class', exp: 'Explanation' },
      de: { h1: 'Swiss Law Verifier — Qualitätsprüfbericht', date: 'Datum', langs: 'Geprüfte Sprachen', units: 'Geprüfte Einheiten', count: 'Hinweise', high: 'hoch', med: 'mittel', none: 'Keine deterministischen Fehler oder sprachlichen Abweichungen gefunden.', loc: 'Stelle', cls: 'Prüfklasse', exp: 'Erläuterung' },
      fr: { h1: 'Swiss Law Verifier — Rapport de contrôle qualité', date: 'Date', langs: 'Langues vérifiées', units: 'Unités vérifiées', count: 'Anomalies', high: 'élevée(s)', med: 'moyenne(s)', none: 'Aucune anomalie déterministe ni divergence linguistique détectée.', loc: 'Passage', cls: 'Catégorie', exp: 'Explication' },
      it: { h1: 'Swiss Law Verifier — Rapporto di verifica qualità', date: 'Data', langs: 'Lingue verificate', units: 'Unità verificate', count: 'Segnalazioni', high: 'alta', med: 'media', none: 'Nessuna anomalia deterministica o divergenza linguistica rilevata.', loc: 'Punto', cls: 'Categoria', exp: 'Spiegazione' },
    }[lang];
    const lines = [
      `# ${H.h1}`,
      '',
      `- **${H.date}:** ${new Date().toISOString().slice(0, 10)}`,
      `- **${H.langs}:** ${result.languages.map(l => l.toUpperCase()).join(', ') || '—'}`,
      `- **${H.units}:** ${result.units_checked}`,
      `- **${H.count}:** ${result.counts.total} (${result.counts.high} ${H.high}, ${result.counts.medium} ${H.med})`,
      '',
    ];
    if (result.findings.length === 0) {
      lines.push(H.none);
      return lines.join('\n');
    }
    for (const f of result.findings) {
      const lf = formatFinding(f, lang);
      lines.push(`## [${lf.severityLabel.toUpperCase()}] ${f.id} — ${lf.title}`);
      lines.push(`- **${H.loc}:** ${f.location}`);
      lines.push(`- **${H.cls}:** \`${f.code}\``);
      lines.push(`- **${H.exp}:** ${lf.explanation}`);
      for (const [sl, txt] of Object.entries(f.snippets || {})) {
        lines.push(`  - **${sl.toUpperCase()}:** ${txt}`);
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  const api = { formatFinding, formatMarkdown, SEV_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SwissLawI18n = api;
})(typeof window !== 'undefined' ? window : globalThis);
