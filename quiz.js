// Controlador Dedicado: Central de Quizzes & Desafios (19 Mapas, Clicar no Mapa, 4 Opções, Capitais, Globo 3D e Histórico)
(function () {
  'use strict';

  const {
    MAP_CATALOG, ALL_MAPS, MAP_BOOKMARKS, escapeHtml, shuffleArray, createMapEngine
  } = window.GeoCore;

  const TEAMS_META = [
    { name: 'Equipe Azul', icon: '🔵', bg: '#dbeafe', text: '#1e40af' },
    { name: 'Equipe Vermelha', icon: '🔴', bg: '#fee2e2', text: '#991b1b' },
    { name: 'Equipe Verde', icon: '🟢', bg: '#dcfce7', text: '#166534' }
  ];

  const qState = {
    active: false,
    finished: false,
    type: 'find', // 'find' | 'choice' | 'capital'
    teamCount: 1,
    teamScores: [0, 0, 0],
    currentTeamIdx: 0,
    pool: [],
    round: 0,
    totalRounds: 10,
    score: 0,
    correctCount: 0,
    streak: 0,
    bestStreak: 0,
    target: null,
    attemptsLeft: 3,
    hintUsed: false,
    answeredSet: new Set(),
    history: [], // { feat, ok, pts }
    wrongFlashUid: null,
    wrongFlashUntil: 0,
    revealTargetUntil: 0,
    locked: false
  };

  const quizMapSelect = document.getElementById('quizMapSelect');
  const quizScopeSelect = document.getElementById('quizScopeSelect');
  const quizRoundsSelect = document.getElementById('quizRoundsSelect');
  const tooltipEl = document.getElementById('mapTooltip');

  const engine = createMapEngine({
    initialMap: 'mapa_brasil',

    getFeatureFill(feat, eng) {
      const isDark = eng.theme === 'dark';
      const now = performance.now();
      if (qState.active) {
        if (qState.wrongFlashUid === feat.uid && now < qState.wrongFlashUntil) return '#ef4444';
        if (qState.target && qState.target.uid === feat.uid) {
          if (qState.type === 'choice' || now < qState.revealTargetUntil) return '#f59e0b';
        }
        if (qState.answeredSet.has(feat.uid)) return isDark ? '#15803d' : '#86efac';
        return isDark ? '#1e293b' : '#f1f5f9';
      }
      return isDark ? '#1e293b' : '#e2e8f0';
    },

    getHighlightFeature() {
      if (qState.active && qState.type === 'choice') return qState.target;
      if (!qState.active) return engine.selectedFeature;
      return null;
    },

    needsContinuousRender(now) {
      return qState.active && (now < qState.wrongFlashUntil || now < qState.revealTargetUntil);
    },

    shouldDrawLabel(feat) {
      if (qState.active) return qState.answeredSet.has(feat.uid);
      return true;
    },

    isLabelForced(feat) {
      return qState.answeredSet.has(feat.uid);
    },

    getLabelText(feat) {
      return feat.nomePt;
    },

    onPointerMove(sx, sy, feat, eng) {
      // Never spoil territory names via tooltip during an active round unless already answered!
      if (!feat || (qState.active && !qState.answeredSet.has(feat.uid))) {
        tooltipEl.classList.add('hidden');
        return;
      }
      tooltipEl.classList.remove('hidden');
      tooltipEl.innerHTML = `<strong>${escapeHtml(feat.nomePt)}</strong>${feat.capital ? `<span class="tooltip-sub">Capital: ${escapeHtml(feat.capital)}</span>` : ''}`;
      eng.positionTooltip(sx, sy);
    },

    onMapClick(hit) {
      if (qState.active) {
        handleQuizMapClick(hit);
      }
    },

    onMapLoaded(mapKey) {
      quizMapSelect.value = mapKey;
      document.getElementById('btnQuizGlobe').classList.toggle('hidden', mapKey !== 'mapa_mundo');
      syncQuizGlobeBtn();
      populateScopeOptions(mapKey);

      const withCapitals = engine.features.filter(f => Boolean(f.capital));
      const hasEnoughCapitals = withCapitals.length >= 4;
      const btnCap = document.getElementById('btnQuizCapitals');
      btnCap.classList.toggle('hidden', !hasEnoughCapitals);
      if (!hasEnoughCapitals && qState.type === 'capital') {
        qState.type = 'find';
        document.querySelectorAll('#quizTypeSegmented .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.qtype === 'find'));
      }

      updateBestRecordUI();
      startNewQuiz();
    }
  });

  // ==================== RECORDS ====================
  function getRecordKey() {
    return `geoaula_rec_${engine.currentMapKey}_${qState.type}`;
  }

  function updateBestRecordUI() {
    let best = null;
    try { best = localStorage.getItem(getRecordKey()); } catch (e) {}
    document.getElementById('bestRecordLabel').textContent = best ? `${best} pts` : 'Sem recorde ainda';
  }

  function saveBestRecordIfHigher(score) {
    try {
      const prev = parseInt(localStorage.getItem(getRecordKey()) || '0', 10);
      if (score > prev) localStorage.setItem(getRecordKey(), String(score));
    } catch (e) {}
    updateBestRecordUI();
  }

  // ==================== QUIZ FLOW ====================
  function populateScopeOptions(mapKey) {
    const block = document.getElementById('quizScopeBlock');
    const lbl = document.getElementById('quizScopeLabel');
    if (mapKey === 'mapa_mundo') {
      block.classList.remove('hidden');
      lbl.textContent = '3. Recorte do Mapa-Múndi';
      quizScopeSelect.innerHTML = `
        <option value="major">Principais Países do Mundo (Recomendado)</option>
        <option value="América do Sul">Apenas América do Sul</option>
        <option value="América do Norte">Apenas América do Norte e Central</option>
        <option value="Europa">Apenas Europa</option>
        <option value="África">Apenas África</option>
        <option value="Ásia">Apenas Ásia</option>
        <option value="Oceania">Apenas Oceania</option>
        <option value="all">Todos os 246 territórios (Difícil)</option>
      `;
    } else if (ALL_MAPS[mapKey] && ALL_MAPS[mapKey].hasRegions) {
      block.classList.remove('hidden');
      lbl.textContent = '3. Recorte por Região (IBGE)';
      quizScopeSelect.innerHTML = `
        <option value="all">Brasil Inteiro (27 UFs)</option>
        <option value="Norte">Região Norte (7 UFs)</option>
        <option value="Nordeste">Região Nordeste (9 UFs)</option>
        <option value="Centro-Oeste">Região Centro-Oeste (4 UFs)</option>
        <option value="Sudeste">Região Sudeste (4 UFs)</option>
        <option value="Sul">Região Sul (3 UFs)</option>
      `;
    } else {
      block.classList.add('hidden');
      quizScopeSelect.innerHTML = `<option value="all">Mapa Inteiro</option>`;
    }
  }

  function getQuizPool() {
    let list = engine.features.slice();
    if (qState.type === 'capital') {
      list = list.filter(f => Boolean(f.capital));
    }
    const scope = quizScopeSelect.value;
    if (engine.currentMapKey === 'mapa_mundo') {
      if (scope === 'major' && qState.type !== 'capital') {
        list = list.slice().sort((a, b) => b.area - a.area).slice(0, Math.min(95, list.length));
      } else if (scope !== 'all' && scope !== 'major') {
        list = list.filter(f => f.continente === scope);
        if (list.length > 25 && qState.type !== 'capital') {
          list = list.slice().sort((a, b) => b.area - a.area).slice(0, Math.max(22, Math.round(list.length * 0.75)));
        }
      }
    } else if (ALL_MAPS[engine.currentMapKey] && ALL_MAPS[engine.currentMapKey].hasRegions && scope !== 'all') {
      list = list.filter(f => f.regiao === scope);
    }
    return shuffleArray(list);
  }

  function startNewQuiz() {
    const totalReq = parseInt(quizRoundsSelect.value, 10) || 10;
    const pool = getQuizPool();
    if (pool.length < 2) return;

    qState.active = true;
    qState.finished = false;
    qState.pool = pool;
    qState.round = 0;
    qState.totalRounds = Math.min(totalReq, pool.length);
    qState.score = 0;
    qState.teamCount = parseInt(document.getElementById('quizTeamModeSelect').value, 10) || 1;
    qState.teamScores = [0, 0, 0];
    qState.currentTeamIdx = 0;
    qState.correctCount = 0;
    qState.streak = 0;
    qState.bestStreak = 0;
    qState.answeredSet.clear();
    qState.history = [];
    qState.wrongFlashUid = null;
    qState.wrongFlashUntil = 0;
    qState.revealTargetUntil = 0;
    qState.locked = false;

    document.getElementById('quizSummaryCard').classList.add('hidden');
    document.getElementById('quizBanner').classList.remove('hidden');
    renderHistoryList();
    updateBestRecordUI();

    const scope = quizScopeSelect.value;
    if (engine.currentMapKey === 'mapa_mundo') {
      const bm = (MAP_BOOKMARKS.mapa_mundo || []).find(b => b.label === scope);
      if (engine.isGlobeActive()) {
        if (bm && bm.globeCenter) engine.flyGlobeTo(bm.globeCenter[0], bm.globeCenter[1], 1.25);
        else engine.flyGlobeTo(engine.worldCenterLon, 0, 1.0);
      } else if (bm && bm.box) {
        engine.fitWorldBox(engine.computeWorldBoxFromLonLat(bm.box[0], bm.box[1], bm.box[2], bm.box[3]), true);
      } else {
        engine.fitWorldBox(engine.getDefaultWorldBox('mapa_mundo', engine.features), true);
      }
    } else if (ALL_MAPS[engine.currentMapKey].hasRegions && scope !== 'all') {
      const sub = engine.features.filter(f => f.regiao === scope);
      if (sub.length) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        sub.forEach(f => { if (f.bbox[0] < x0) x0 = f.bbox[0]; if (f.bbox[1] < y0) y0 = f.bbox[1]; if (f.bbox[2] > x1) x1 = f.bbox[2]; if (f.bbox[3] > y1) y1 = f.bbox[3]; });
        engine.fitWorldBox([x0, y0, x1, y1], true);
      }
    } else {
      engine.fitWorldBox(engine.getDefaultWorldBox(engine.currentMapKey, engine.features), true);
    }

    nextQuestion();
  }

  function nextQuestion() {
    if (qState.round >= qState.totalRounds) {
      finishQuiz();
      return;
    }

    qState.target = qState.pool[qState.round];
    qState.currentTeamIdx = (qState.teamCount > 1) ? (qState.round % qState.teamCount) : 0;
    qState.round += 1;
    qState.attemptsLeft = 3;
    qState.hintUsed = false;
    qState.locked = false;

    updateHeaderUI();

    const qText = document.getElementById('quizQuestionText');
    const choicesEl = document.getElementById('quizChoices');
    const feedbackEl = document.getElementById('quizFeedback');
    feedbackEl.textContent = '';
    feedbackEl.className = 'quiz-feedback';

    if (qState.type === 'find') {
      choicesEl.classList.add('hidden');
      choicesEl.innerHTML = '';
      qText.innerHTML = `Clique no mapa onde fica: <strong>${escapeHtml(qState.target.nomePt)}</strong>`;
      if (engine.isGlobeActive()) {
        const [, , vis] = engine.lonLatToScreen(qState.target.labelLon, qState.target.labelLat);
        if (!vis) engine.flyGlobeTo(qState.target.labelLon + (Math.random() * 40 - 20), qState.target.labelLat * 0.5, 1.0);
      }
    } else if (qState.type === 'capital') {
      choicesEl.classList.add('hidden');
      choicesEl.innerHTML = '';
      qText.innerHTML = `Clique no território cuja capital é: <strong>${escapeHtml(qState.target.capital || qState.target.nomePt)}</strong>`;
    } else {
      qText.innerHTML = `Qual é o nome do território destacado em <strong>dourado</strong>?`;
      renderMultipleChoices(qState.target);
      const qb = document.getElementById('quizBanner');
      const topOffset = qb ? Math.min(210, qb.offsetHeight + 18) : 175;
      engine.focusFeature(qState.target, 2.7, topOffset);
    }

    engine.requestRender();
  }

  function renderMultipleChoices(target) {
    const choicesEl = document.getElementById('quizChoices');
    choicesEl.classList.remove('hidden');
    choicesEl.innerHTML = '';

    const distractors = shuffleArray(engine.features.filter(f => f.uid !== target.uid)).slice(0, 3);
    const options = shuffleArray([target, ...distractors]);

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = opt.nomePt;
      btn.addEventListener('click', () => handleChoiceAnswer(opt, btn));
      choicesEl.appendChild(btn);
    });
  }

  function handleChoiceAnswer(chosen, btnEl) {
    if (!qState.active || qState.locked) return;
    qState.locked = true;

    const feedbackEl = document.getElementById('quizFeedback');
    const allBtns = document.querySelectorAll('#quizChoices .choice-btn');
    allBtns.forEach(b => { b.disabled = true; });

    if (chosen.uid === qState.target.uid) {
      btnEl.classList.add('correct');
      const pts = qState.hintUsed ? 70 : 100;
      qState.score += pts;
      qState.teamScores[qState.currentTeamIdx] += pts;
      qState.correctCount += 1;
      qState.streak += 1;
      if (qState.streak > qState.bestStreak) qState.bestStreak = qState.streak;
      qState.answeredSet.add(qState.target.uid);
      qState.history.unshift({ feat: qState.target, ok: true, pts });
      feedbackEl.textContent = `✅ Correto! ${qState.target.nomePt} (+${pts} pts)`;
      feedbackEl.className = 'quiz-feedback ok';
      updateHeaderUI();
      renderHistoryList();
      engine.requestRender();
      setTimeout(nextQuestion, 1050);
    } else {
      btnEl.classList.add('wrong');
      allBtns.forEach(b => { if (b.textContent === qState.target.nomePt) b.classList.add('correct'); });
      qState.streak = 0;
      qState.answeredSet.add(qState.target.uid);
      qState.history.unshift({ feat: qState.target, ok: false, pts: 0 });
      feedbackEl.textContent = `❌ Era ${qState.target.nomePt}!`;
      feedbackEl.className = 'quiz-feedback err';
      updateHeaderUI();
      renderHistoryList();
      engine.requestRender();
      setTimeout(nextQuestion, 1650);
    }
  }

  function handleQuizMapClick(clickedFeat) {
    if (!qState.active || qState.locked || (qState.type !== 'find' && qState.type !== 'capital') || !clickedFeat) return;
    const feedbackEl = document.getElementById('quizFeedback');
    const ansDesc = (qState.type === 'capital' && qState.target.capital)
      ? `${qState.target.nomePt} (Capital: ${qState.target.capital})`
      : qState.target.nomePt;

    if (clickedFeat.uid === qState.target.uid) {
      qState.locked = true;
      const basePts = qState.attemptsLeft === 3 ? 100 : (qState.attemptsLeft === 2 ? 70 : 40);
      const pts = Math.max(20, basePts - (qState.hintUsed ? 20 : 0));
      qState.score += pts;
      qState.teamScores[qState.currentTeamIdx] += pts;
      qState.correctCount += 1;
      qState.streak += 1;
      if (qState.streak > qState.bestStreak) qState.bestStreak = qState.streak;
      qState.answeredSet.add(qState.target.uid);
      qState.history.unshift({ feat: qState.target, ok: true, pts });

      feedbackEl.textContent = `✅ Acertou! ${ansDesc} (+${pts} pts)`;
      feedbackEl.className = 'quiz-feedback ok';
      updateHeaderUI();
      renderHistoryList();
      engine.requestRender();
      setTimeout(nextQuestion, 950);
    } else {
      qState.attemptsLeft -= 1;
      qState.wrongFlashUid = clickedFeat.uid;
      qState.wrongFlashUntil = performance.now() + 650;
      const clickDesc = (qState.type === 'capital' && clickedFeat.capital)
        ? `${clickedFeat.nomePt} (${clickedFeat.capital})`
        : clickedFeat.nomePt;

      if (qState.attemptsLeft > 0) {
        feedbackEl.textContent = `❌ Você clicou em ${clickDesc}. Restam ${qState.attemptsLeft} tentativa(s)!`;
        feedbackEl.className = 'quiz-feedback err';
        engine.requestRender();
      } else {
        qState.locked = true;
        qState.streak = 0;
        qState.revealTargetUntil = performance.now() + 1900;
        qState.answeredSet.add(qState.target.uid);
        qState.history.unshift({ feat: qState.target, ok: false, pts: 0 });
        feedbackEl.textContent = `📍 Veja no mapa onde fica ${ansDesc}!`;
        feedbackEl.className = 'quiz-feedback info';
        updateHeaderUI();
        renderHistoryList();
        const qb = document.getElementById('quizBanner');
        engine.focusFeature(qState.target, 3.0, qb ? qb.offsetHeight + 16 : 140);
        setTimeout(nextQuestion, 1950);
      }
    }
  }

  function giveHint() {
    if (!qState.active || qState.locked || !qState.target) return;
    qState.hintUsed = true;
    const feedbackEl = document.getElementById('quizFeedback');
    if (qState.type === 'find' || qState.type === 'capital') {
      const qb = document.getElementById('quizBanner');
      engine.focusFeature(qState.target, 5.0, qb ? qb.offsetHeight + 16 : 140);
      const extra = qState.target.continente
        ? ` (${qState.target.continente})`
        : (qState.target.regiao ? ` (Região ${qState.target.regiao})` : (qState.target.code ? ` [Sigla: ${qState.target.code}]` : ''));
      feedbackEl.textContent = `💡 Dica: câmera aproximada da área${extra}!`;
      feedbackEl.className = 'quiz-feedback info';
    } else {
      const hintTxt = qState.target.capital
        ? `Capital: ${qState.target.capital}`
        : (qState.target.code ? `Código/Sigla: ${qState.target.code}` : `Começa com "${qState.target.nomePt.charAt(0)}"`);
      feedbackEl.textContent = `💡 Dica: ${hintTxt}`;
      feedbackEl.className = 'quiz-feedback info';
    }
  }

  function updateHeaderUI() {
    document.getElementById('quizRoundLabel').textContent = `Rodada ${qState.round}/${qState.totalRounds}`;
    document.getElementById('quizScoreLabel').textContent = `${qState.score} pts`;
    document.getElementById('quizStreakLabel').textContent = `🔥 ${qState.streak}`;

    const sb = document.getElementById('teamScoreboard');
    if (qState.teamCount <= 1) {
      sb.classList.add('hidden');
      sb.innerHTML = '';
    } else {
      sb.classList.remove('hidden');
      sb.innerHTML = TEAMS_META.slice(0, qState.teamCount).map((tm, idx) => {
        const isTurn = idx === qState.currentTeamIdx;
        return `<span class="team-pill${isTurn ? ' active-turn' : ''}" style="background:${tm.bg};color:${tm.text}">${tm.icon} ${isTurn ? 'Vez: ' : ''}${tm.name}: ${qState.teamScores[idx]} pts</span>`;
      }).join('');
    }
  }

  function renderHistoryList() {
    const wrap = document.getElementById('quizHistoryList');
    if (!qState.history.length) {
      wrap.innerHTML = `<div class="helper-text" style="padding:6px;text-align:center;">As rodadas respondidas aparecerão aqui.</div>`;
      return;
    }
    wrap.innerHTML = '';
    qState.history.forEach(item => {
      const row = document.createElement('div');
      row.className = 'rank-row';
      row.style.gridTemplateColumns = '22px 1fr auto';
      row.innerHTML = `
        <span>${item.ok ? '✅' : '❌'}</span>
        <span><strong>${escapeHtml(item.feat.nomePt)}</strong>${item.feat.capital ? ` <small style="color:var(--text-soft)">(${escapeHtml(item.feat.capital)})</small>` : ''}</span>
        <span class="rank-val" style="color:${item.ok ? '#16a34a' : '#dc2626'}">${item.ok ? `+${item.pts}` : '0'}</span>
      `;
      row.addEventListener('click', () => {
        engine.selectedFeature = item.feat;
        engine.focusFeature(item.feat, 2.5);
      });
      wrap.appendChild(row);
    });
  }

  function finishQuiz() {
    qState.active = false;
    qState.finished = true;
    document.getElementById('quizBanner').classList.add('hidden');
    saveBestRecordIfHigher(qState.score);

    const pct = Math.round((qState.correctCount / qState.totalRounds) * 100);
    let medal = '🏅 Bom trabalho!';
    if (pct >= 90) medal = '🏆 Excelente! Domínio total!';
    else if (pct >= 70) medal = '🥈 Mandou muito bem!';
    else if (pct < 40) medal = '🧭 Continue praticando!';

    let teamSummaryHtml = '';
    if (qState.teamCount > 1) {
      const activeTeams = TEAMS_META.slice(0, qState.teamCount).map((tm, idx) => ({ ...tm, pts: qState.teamScores[idx] })).sort((a, b) => b.pts - a.pts);
      medal = activeTeams[0].pts === activeTeams[1].pts
        ? '🤝 Empate entre as Equipes!'
        : `🏆 Vitória da ${activeTeams[0].icon} ${activeTeams[0].name}!`;
      teamSummaryHtml = `<div style="margin:8px 0;font-size:0.83rem;">${activeTeams.map(t => `<div>${t.icon} <strong>${t.name}:</strong> ${t.pts} pts</div>`).join('')}</div>`;
    }

    const card = document.getElementById('quizSummaryCard');
    card.classList.remove('hidden');
    card.innerHTML = `
      <h3>${medal}</h3>
      <div class="summary-score">${qState.score} pts totais</div>
      ${teamSummaryHtml}
      <p class="helper-text" style="margin-bottom:10px;">
        Acertos: <strong>${qState.correctCount} de ${qState.totalRounds}</strong> (${pct}%)<br/>
        Maior sequência: <strong>🔥 ${qState.bestStreak}</strong>
      </p>
      <button id="btnReplayQuiz" class="primary-btn">🔄 Jogar Novamente</button>
    `;
    document.getElementById('btnReplayQuiz').addEventListener('click', startNewQuiz);
    engine.requestRender();
  }

  function syncQuizGlobeBtn() {
    const gOn = engine.isGlobeActive();
    document.getElementById('btnQuizGlobe').classList.toggle('active', gOn);
    document.getElementById('quizGlobeLabel').textContent = gOn ? '🗺️ Mapa Plano' : '🌍 Globo 3D';
  }

  // ==================== INIT UI ====================
  MAP_CATALOG.forEach(group => {
    const og = document.createElement('optgroup');
    og.label = group.group;
    group.items.forEach(it => og.appendChild(new Option(`${it.title} — ${it.subtitle}`, it.key)));
    quizMapSelect.appendChild(og);
  });

  quizMapSelect.addEventListener('change', () => engine.openMap(quizMapSelect.value, false));

  document.querySelectorAll('#quizTypeSegmented .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      qState.type = btn.dataset.qtype;
      document.querySelectorAll('#quizTypeSegmented .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      startNewQuiz();
    });
  });

  quizScopeSelect.addEventListener('change', startNewQuiz);
  quizRoundsSelect.addEventListener('change', startNewQuiz);
  document.getElementById('quizTeamModeSelect').addEventListener('change', startNewQuiz);
  document.getElementById('btnStartQuiz').addEventListener('click', startNewQuiz);
  document.getElementById('btnQuizHint').addEventListener('click', giveHint);
  document.getElementById('btnQuizSkip').addEventListener('click', () => {
    if (!qState.active || qState.locked || !qState.target) return;
    qState.streak = 0;
    qState.answeredSet.add(qState.target.uid);
    qState.history.unshift({ feat: qState.target, ok: false, pts: 0 });
    renderHistoryList();
    nextQuestion();
  });

  document.getElementById('btnQuizGlobe').addEventListener('click', () => {
    if (engine.currentMapKey !== 'mapa_mundo') return;
    engine.globeMode = !engine.globeMode;
    syncQuizGlobeBtn();
    engine.updateStatusTitle();
    engine.requestRender();
  });

  // URL Deep-link parameters
  const params = new URLSearchParams(window.location.search);
  const startMap = (params.get('map') && ALL_MAPS[params.get('map')]) ? params.get('map') : 'mapa_brasil';
  const startType = params.get('type');
  if (startType && ['find', 'choice', 'capital'].includes(startType)) {
    qState.type = startType;
    document.querySelectorAll('#quizTypeSegmented .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.qtype === startType));
  }

  engine.openMap(startMap, false);
})();
