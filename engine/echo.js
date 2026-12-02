'use strict';

const NovaEcho = (() => {
  const day = 86400000;
  const complexDimensions = new Set(['Anwendung', 'Transfer', 'Problemlösung', 'Erklärung']);
  const hiddenStatuses = new Set(['rejected', 'archived', 'needs_review']);
  const kinds = new Set(['Faktenwissen', 'Begriffswissen', 'Vokabular', 'Regel', 'Verfahren', 'Zusammenhang', 'Kommunikation', 'Problemlösung', 'Kompetenz']);
  const relationTypes = new Set(['Voraussetzung', 'Anwendung', 'Gemeinsames Prinzip', 'Analogie', 'Kontrast', 'Ursache und Wirkung', 'Zusammensetzung', 'Fachübergreifende Verbindung']);
  const nonempty = text => typeof text === 'string' && text.trim().length > 0;
  const normalized = text => text.normalize('NFC').trim().toLocaleLowerCase('de').replace(/\s+/g, ' ');
  const independentlyCorrect = attempt => attempt.score === 1 && !attempt.hint && (attempt.weight ?? 1) >= .9 && (attempt.uncertainty ?? 0) <= .25;
  const qualifies = attempt => independentlyCorrect(attempt) &&
    (complexDimensions.has(attempt.dimension) || attempt.dimension === 'Abruf' || attempt.kind === 'repair');

  function validate(content, nodes) {
    const errors = [];
    if (content?.version !== 1 || !Array.isArray(content.activities) || !Array.isArray(content.links)) return ['ECHO: Paketversion oder Listen fehlen.'];
    const index = new Map(nodes.map(node => [node.id, node]));
    const links = new Map();
    const pairs = new Set();
    for (const link of content.links) {
      const pair = JSON.stringify([link?.from, link?.to, link?.type]);
      const from = index.get(link?.from), to = index.get(link?.to);
      if (!nonempty(link?.id) || links.has(link.id) || pairs.has(pair) || !from || !to || from.id === to.id || from.subject === to.subject || hiddenStatuses.has(from.status) || hiddenStatuses.has(to.status) || !relationTypes.has(link.type) || !nonempty(link.reason) || (link.type === 'Analogie' && !nonempty(link.limit))) {
        errors.push('ECHO: ungültige oder doppelte Transferbeziehung ' + (link?.id || ''));
        continue;
      }
      links.set(link.id, link);
      pairs.add(pair);
    }
    const ids = new Set(), prompts = new Set(), families = new Set();
    for (const activity of content.activities) {
      const relation = links.get(activity?.link);
      const prompt = nonempty(activity?.prompt) && normalized(activity.prompt);
      const alternatives = activity?.alternatives ?? [];
      const answers = [activity?.answer].concat(alternatives);
      const type = activity?.type || 'number';
      const validAnswer = Array.isArray(alternatives) && answers.every(nonempty) &&
        (type !== 'number' || answers.every(answer => /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(answer) && Number.isFinite(Number(answer.replace(',', '.')))));
      const verifies = activity?.verifies ?? [];
      if (!relation || activity.node !== relation.from || !nonempty(activity.id) || ids.has(activity.id) || !nonempty(activity.family) || families.has(activity.family) || !prompt || prompts.has(prompt) || !nonempty(activity.context) || !nonempty(activity.title) || !nonempty(activity.hint) || !nonempty(activity.explanation) || !Number.isInteger(activity.minutes) || activity.minutes < 1 || activity.minutes > 10 || !kinds.has(activity.knowledge) || !['free', 'number'].includes(type) || !validAnswer || !Array.isArray(verifies) || !verifies.every(nonempty)) {
        errors.push('ECHO: ungültige oder doppelte Aktivität ' + (activity?.id || ''));
        continue;
      }
      ids.add(activity.id);
      families.add(activity.family);
      prompts.add(prompt);
    }
    return errors;
  }

  function grade(engine, activity, response) {
    if (!activity || typeof response !== 'string') return null;
    const type = activity.type || 'number';
    const clean = text => type === 'free' ? text.trim().replace(/[.?!]+$/, '').trim() : text;
    return engine.grade({
      type,
      answers: [activity.answer, ...(activity.alternatives || [])].map(clean),
      strictAnswer: false
    }, clean(response));
  }

  function reviewSteps(engine, state, nodes, nodeIndex, now, includeCards, resolveItem) {
    // FSRS remains the single scheduler for recall items and studied cards.
    const dated = engine.due(state, nodes, Number.MAX_SAFE_INTEGER);
    const review = [];
    for (const record of dated) {
      const node = nodeIndex.get(record.node);
      const item = node.items.find(candidate => candidate.id === record.item || candidate.reviewKey === record.item) ||
        resolveItem?.(node, record.item);
      if (!item) continue;
      review.push({
        id: 'review-' + item.id, kind: 'review', node: node.id, item: item.id, title: node.title, minutes: 2,
        due: record.due, knowledge: item.dimension === 'Abruf' ? 'Faktenwissen' : 'Verfahren',
        estimate: engine.recall(record, now), reason: 'Wiederholung aus MEMORY. Die Abrufwahrscheinlichkeit ist eine Modellschätzung.'
      });
    }
    if (includeCards) {
      const cardIndex = new Map(nodes.flatMap(node => (node.flashcards || []).map(card => [card.id, { node, card }])));
      const paused = new Set(state.paused);
      for (const [id, record] of Object.entries(state.flashcardReviews || {})) {
        const entry = cardIndex.get(id);
        if (!entry || paused.has(record.node) || entry.node.id !== record.node || entry.node.version !== record.version) continue;
        review.push({
          id: 'flashcard-' + id, kind: 'flashcard', node: record.node, item: id, title: entry.card.front, minutes: 1,
          due: record.due, knowledge: entry.card.vocabulary ? 'Vokabular' : 'Begriffswissen',
          estimate: engine.recall(record, now), reason: 'Geplante Kartenwiederholung aus MEMORY.'
        });
      }
    }
    return review;
  }

  function collectAttempts(state, nodes, activities, now) {
    const history = new Map(), ids = new Set();
    for (const attempt of state.attempts) {
      const at = Date.parse(attempt.at);
      const node = nodes.get(attempt.node);
      if (ids.has(attempt.id) || !Number.isFinite(at) || at > now || !node || (attempt.version ?? node.version) !== node.version) continue;
      ids.add(attempt.id);
      const activity = activities.get(attempt.activity || attempt.item);
      if (!history.has(node.id)) history.set(node.id, []);
      history.get(node.id).push({ attempt, at, activity });
    }
    return history;
  }

  function transferSteps(state, nodeIndex, content, now, goalNodes, preferred, onlyActivities) {
    const paused = new Set(state.paused);
    const links = new Map(content.links.map(link => [link.id, link]));
    const activities = new Map(content.activities.map(activity => [activity.id, activity]));
    const history = collectAttempts(state, nodeIndex, activities, now);
    const perNode = new Map();
    for (const activity of activities.values()) {
      if (!links.has(activity.link) || (onlyActivities && !onlyActivities.has(activity.id))) continue;
      const link = links.get(activity.link);
      if (paused.has(activity.node) || paused.has(link.to) || !nodeIndex.has(link.to)) continue;
      if (!perNode.has(activity.node)) perNode.set(activity.node, []);
      perNode.get(activity.node).push({ activity, link });
    }
    const result = [];
    for (const [id, candidates] of perNode) {
      const events = (history.get(id) || []).sort((a, b) => b.at - a.at);
      const evidence = events.find(({ attempt }) => qualifies(attempt));
      if (!evidence) continue;
      const latestTransfer = events.find(event => event.activity?.node === id && event.attempt.score !== null);
      const lastApplication = events.find(({ attempt }) =>
        independentlyCorrect(attempt) && complexDimensions.has(attempt.dimension));
      const firstEvidence = events.findLast(({ attempt }) => qualifies(attempt));
      const latestProblem = events.find(({ attempt }) => attempt.score === 0 && !attempt.hint &&
        (complexDimensions.has(attempt.dimension) || attempt.kind === 'repair'));
      const priorRepair = events.find(({ attempt }) => attempt.kind === 'repair' && independentlyCorrect(attempt));
      const repairCleared = priorRepair && events.some(({ attempt, activity, at }) =>
        activity && at - priorRepair.at >= day && activity.family !== priorRepair.attempt.family &&
        activity.context !== priorRepair.attempt.context && independentlyCorrect(attempt) &&
        (!priorRepair.attempt.profile || activity.verifies?.includes(priorRepair.attempt.profile)));
      const verifyRepair = Boolean(priorRepair && !repairCleared);
      const lastTransferAt = latestTransfer?.at ?? firstEvidence.at;
      const scheduledFrom = Math.max(lastTransferAt, latestProblem?.at ?? -Infinity, verifyRepair ? priorRepair.at : -Infinity);
      const visitedContexts = new Set(events.filter(({ attempt, activity }) => activity || independentlyCorrect(attempt))
        .map(({ attempt, activity }) => attempt.context || activity?.context || attempt.node));
      const visitedFamilies = new Set(events.filter(({ attempt, activity }) => activity || independentlyCorrect(attempt))
        .map(({ attempt, activity }) => activity?.family || attempt.family));
      const currentContext = evidence.attempt.context || evidence.activity?.context || evidence.attempt.node;
      const spacedContexts = new Set();
      let previousVerification = null;
      for (let i = events.length - 1; i >= 0; i--) {
        const { at, attempt, activity } = events[i];
        if (!independentlyCorrect(attempt)) continue;
        if (activity && previousVerification !== null && at - previousVerification >= day) spacedContexts.add(activity.context);
        previousVerification = at;
      }
      const spacedChecks = spacedContexts.size;
      const nextDay = verifyRepair || latestProblem?.at === scheduledFrom ||
        (latestTransfer?.at === scheduledFrom && latestTransfer.attempt.hint);
      const interval = nextDay ? 1 : spacedChecks >= 2 ? 30 : spacedChecks === 1 ? 14 : 7;
      const due = scheduledFrom + interval * day;
      const recentItems = new Map();
      for (const event of events) if (event.activity && !recentItems.has(event.activity.id)) recentItems.set(event.activity.id, event.at);
      let eligible = candidates;
      if (verifyRepair && priorRepair.attempt.profile && !onlyActivities) {
        const matching = candidates.filter(({ activity }) => activity.verifies?.includes(priorRepair.attempt.profile));
        if (matching.length) eligible = matching;
      }
      const ranked = eligible.map(({ activity, link }) => {
        const independent = !visitedFamilies.has(activity.family) && !visitedContexts.has(activity.context) && activity.context !== currentContext;
        const relevance = goalNodes.has(link.to) || goalNodes.has(link.from);
        const attemptedAt = recentItems.get(activity.id) ?? -Infinity;
        return { activity, link, independent, relevance, attemptedAt };
      }).sort((a, b) => Number(b.independent) - Number(a.independent) ||
        Number(preferred.has(b.activity.id)) - Number(preferred.has(a.activity.id)) ||
        Number(b.relevance) - Number(a.relevance) || a.attemptedAt - b.attemptedAt || a.activity.id.localeCompare(b.activity.id));
      const { activity, link, independent, relevance } = ranked[0];
      const returnAfterBreak = now - scheduledFrom >= 30 * day;
      result.push({
        id: activity.id, kind: 'echo', node: id, item: activity.id, title: activity.title, minutes: activity.minutes,
        due: new Date(due).toISOString(), knowledge: activity.knowledge, context: activity.context, family: activity.family,
        dimension: independent ? 'Transfer' : 'Anwendung', transferTarget: link.to,
        uncertainty: 'Für komplexe Kompetenzen gibt es hier nur einen geplanten Prüfzeitpunkt und historische Nachweise.',
        reason: verifyRepair && independent ? 'Prüfe die bearbeitete Schwierigkeit zeitversetzt in einem anderen Kontext.' :
          returnAfterBreak ? 'Nutze eine kurze Anwendung zum Wiedereinstieg nach längerer Pause.' :
            independent ? 'Wende das Prinzip in einem bisher nicht nachgewiesenen Kontext an.' :
              'Frische das Prinzip in einem bekannten Kontext auf.',
        independent, relevance, returnAfterBreak, verifyRepair, lastCheck: new Date(scheduledFrom).toISOString(),
        lastSuccessfulCheck: evidence.attempt.at, lastIndependentApplication: lastApplication?.attempt.at ?? null,
        spacedContexts: spacedContexts.size
      });
    }
    return result;
  }

  function plan({ engine, state, nodes, content, now = Date.now(), minutes = state.minutes, goalNodes = [], includeCards = true,
    preferred = [], onlyActivities = null, resolveItem = null }) {
    const activeNodes = nodes.filter(node => !hiddenStatuses.has(node.status));
    const nodeIndex = new Map(activeNodes.map(node => [node.id, node]));
    const goals = new Set(goalNodes);
    const entries = reviewSteps(engine, state, activeNodes, nodeIndex, now, includeCards, resolveItem)
      .concat(transferSteps(state, nodeIndex, content, now, goals, new Set(preferred), onlyActivities && new Set(onlyActivities)));
    const priority = task => Math.min(7, Math.max(0, (now - Date.parse(task.due)) / day)) +
      (task.verifyRepair ? 3 : 0) + (task.relevance || goals.has(task.node) ? 2 : 0) + (task.independent ? 1 : 0);
    const queue = entries.filter(entry => Date.parse(entry.due) <= now)
      .sort((a, b) => priority(b) - priority(a) || a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
    const future = entries.filter(entry => Date.parse(entry.due) > now)
      .sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
    const session = [];
    const selected = new Set();
    const selectedIds = new Set();
    // Try one activity per node first, then fill remaining time with other due activities.
    let remaining = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
    for (const diversify of [true, false]) {
      for (const task of queue) {
        if (selectedIds.has(task.id) || task.minutes > remaining || (diversify && selected.has(task.node))) continue;
        session.push(task);
        selectedIds.add(task.id);
        selected.add(task.node);
        remaining -= task.minutes;
      }
    }
    return { queue, future, session };
  }

  const related = (content, nodeId) => content.links.filter(link => link.from === nodeId || link.to === nodeId);

  return { validate, grade, plan, related };
})();

if (typeof module !== 'undefined') module.exports = NovaEcho;
