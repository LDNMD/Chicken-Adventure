'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const saveKey = 'chick-odyssey-v1';
  const dialog = $('dialog');
  const dialogBody = $('dialog-body');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const actions = [
    { id: 'basic', name: '普通攻击', icon: 'swords', detail: '近距离挥剑' },
    { id: 'guard', name: '防御', icon: 'shield', tone: 'blue', detail: '按住减伤 65%' },
  ];
  const keyInputs = {
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', KeyW: 'jump', ArrowUp: 'jump',
    ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'basic', Digit1: 'basic', KeyK: 'skill1', Digit2: 'skill1',
    KeyL: 'skill2', Digit3: 'skill2', KeyS: 'guard', ArrowDown: 'guard', Digit4: 'guard',
    KeyU: 'arrows', Digit5: 'arrows',
  };
  const keyboard = new Map();
  const pointers = new Map();
  const queued = new Set();
  let state = restore();
  let dialogKind;
  let selectedZone = state.zone;
  let mapAccess;
  let selectedSlot = 0;
  let audioContext;
  let running = false;
  let animationFrame;
  let previousFrame;
  let frameRemainder = 0;
  let lastCheckpoint = 0;
  let actionSignature;
  let hudSignature;
  let lastLog;
  let toastTimer;

  function restore() {
    try {
      const { resetFile, resetId } = document.currentScript?.dataset ?? {};
      if (resetId && location.protocol === 'file:' && location.pathname === resetFile) {
        const resetKey = `${saveKey}-last-reset`;
        if (localStorage.getItem(resetKey) !== resetId) {
          localStorage.removeItem(saveKey);
          localStorage.setItem(resetKey, resetId);
        }
      }
      const saved = Rules.restore(JSON.parse(localStorage.getItem(saveKey)));
      if (saved) return saved;
    } catch {
      // The page also runs in browsers that block this storage origin.
    }
    return Rules.fresh();
  }

  function save() {
    const indicator = $('save-status');
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
      if (indicator.hasAttribute('data-failed')) {
        indicator.textContent = '自动存档';
        indicator.removeAttribute('data-failed');
        $('game-save-note').textContent = '进度保存在当前浏览器';
      }
    } catch {
      if (!indicator.hasAttribute('data-failed')) {
        indicator.textContent = '临时进度';
        indicator.setAttribute('data-failed', '');
        $('game-save-note').textContent = '当前浏览器无法写入存档，关闭页面后进度会丢失';
      }
    }
  }

  function icon(name, className = '') {
    return `<canvas width="24" height="24" data-icon="${name}" class="${className}" aria-hidden="true"></canvas>`;
  }

  function paintIcons(root = document) {
    for (const canvas of root.querySelectorAll('canvas[data-icon]')) PixelArt.icon(canvas, canvas.dataset.icon);
  }

  function meter(id, value, max) {
    const el = $(id);
    el.setAttribute('aria-valuemin', '0');
    el.setAttribute('aria-valuenow', value);
    el.setAttribute('aria-valuemax', max);
    el.firstElementChild.style.width = `${100 * value / max}%`;
  }

  function notify(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  function playSound(type) {
    if (!state.sound) return;
    const Constructor = window.AudioContext || window.webkitAudioContext;
    if (!Constructor) return;
    try {
      audioContext ||= new Constructor();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const tones = { click: [530], hit: [420, 275], guard: [250, 360], win: [440, 554, 659, 880], loss: [392, 311, 220] };
      tones[type].forEach((frequency, index) => {
        const time = audioContext.currentTime + index * .075;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.075, time);
        gain.gain.exponentialRampToValueAtTime(.001, time + .14);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(time);
        oscillator.stop(time + .145);
      });
    } catch {
      // Audio can be disabled at the browser level.
    }
  }

  function renderSound() {
    const sound = $('sound-button');
    const label = state.sound ? '关闭音效' : '开启音效';
    sound.setAttribute('aria-label', label);
    sound.title = label;
    sound.setAttribute('aria-pressed', state.sound);
    sound.firstElementChild.dataset.icon = state.sound ? 'sound' : 'mute';
    paintIcons(sound);
  }

  function renderCharacter() {
    const form = Rules.form(state.level);
    const totals = Rules.totals(state);
    $('form-name').textContent = Rules.forms[form];
    $('player-level').textContent = `LV. ${state.level}`;
    const max = state.level === Rules.maxLevel;
    const needed = Rules.xpNeeded(state.level);
    $('xp-text').textContent = max ? '等级已满' : `${state.xp} / ${needed}`;
    meter('xp-meter', max ? needed : state.xp, needed);
    $('mini-stats').innerHTML = Rules.stats.map(stat => `<div><dt>${icon(stat.icon)}${stat.name}</dt><dd>${totals[stat.id]}${stat.id === 'crit' ? '%' : ''}</dd></div>`).join('');
    $('stat-dot').hidden = state.statPoints === 0;
    $('skill-dot').hidden = state.skillPoints === 0;
    $('attributes-button').setAttribute('aria-label', `属性加点，剩余 ${state.statPoints} 点`);
    $('skills-button').setAttribute('aria-label', `技能配置，剩余 ${state.skillPoints} 技能点`);
    $('gold-count').textContent = `${state.gold} 金币`;
    $('npc-dot').hidden = !Rules.npcs.some(npc => Rules.npcAvailable(state, npc)
      && (npc.id === 'zhang' && !state.guidance || npc.id === 'chiang' && ['locked', 'ready'].includes(state.xuzhou)
        || npc.id === 'ding' && ['locked', 'ready'].includes(state.snowQuest)));
    const buffs = Rules.npcs.flatMap(npc => {
      if (npc.id === 'zhang' && state.guidance) return [{ ...npc, status: '攻击 +100%' }];
      if (npc.id === 'ding') {
        if (state.leopard) return [{ icon: 'paw', status: '雪豹跟随中' }];
        if (state.aids.ding || Rules.activeAid(state, 'ding')) return [{ icon: 'paw', status: `雪豹助力 · 余 ${state.aids.ding} 场` }];
        return [];
      }
      if (!npc.cost || (!state.aids[npc.id] && !Rules.activeAid(state, npc.id))) return [];
      const battles = state.aids[npc.id];
      const active = Rules.activeAid(state, npc.id) && state.battle.started;
      const label = npc.dodge ? `闪避 +${npc.dodge}%` : '雪豹助力';
      return [{ ...npc, status: `${label} · ${active ? `本场生效，余 ${battles} 场` : `余 ${battles} 场`}` }];
    });
    const list = $('buff-list');
    list.hidden = !buffs.length;
    list.innerHTML = buffs.map(buff => `<li>${icon(buff.icon)}${buff.status}</li>`).join('');
    PixelArt.portrait($('portrait'), form);
    paintIcons($('mini-stats'));
    paintIcons(list);
  }

  function renderMap() {
    const canvas = $('map-art');
    const pins = $('map-pins');
    if (!pins.firstElementChild) {
      pins.innerHTML = Rules.routes.map((route, zone) => {
        const { x, y, side } = PixelArt.mapLocations[zone];
        return `<button class="map-pin" type="button" data-route="${zone}" aria-controls="map-detail"${side ? ' data-side' : ''} style="left:${100 * x / canvas.width}%;top:${100 * y / canvas.height}%">
          <span class="map-pin-icon">${icon(route.icon)}<canvas class="map-pin-badge" width="24" height="24" aria-hidden="true" hidden></canvas></span>
          <span class="map-pin-label">${route.name}</span></button>`;
      }).join('');
      paintIcons(pins);
    }

    const unlocked = Rules.routes.map((_, zone) => !Rules.routeLock(state, zone));
    const visible = Rules.routes.map((_, zone) => Rules.mapVisible(state, zone));
    const signature = `${unlocked.join()}/${visible.join()}`;
    if (signature !== mapAccess) {
      PixelArt.worldMap(canvas, unlocked, visible);
      mapAccess = signature;
    }
    Rules.routes.forEach((route, zone) => {
      const pin = pins.children[zone];
      pin.hidden = !visible[zone];
      if (pin.hidden) return;
      const complete = Rules.cleared(state, zone);
      const current = state.zone === zone;
      const status = !unlocked[zone] ? '未解锁' : complete ? '已通关' : `${state.clears[zone]} / ${route.foes.length} 已击败`;
      pin.setAttribute('aria-label', `${route.name}，${zone < Rules.chapters.length ? '主线' : '支线'}，${status}`);
      pin.setAttribute('aria-pressed', selectedZone === zone);
      if (current) pin.setAttribute('aria-current', 'location');
      else pin.removeAttribute('aria-current');
      pin.toggleAttribute('data-locked', !unlocked[zone]);
      const badge = pin.querySelector('.map-pin-badge');
      const marker = !unlocked[zone] ? 'lock' : complete ? 'check' : '';
      badge.hidden = !marker;
      if (marker && badge.dataset.marker !== marker) {
        PixelArt.icon(badge, marker);
        badge.dataset.marker = marker;
      }
    });

    const objective = Rules.mainObjective(state);
    const chapterCount = Rules.chapters.length;
    $('map-progress').textContent = `主线 ${objective?.zone ?? chapterCount} / ${chapterCount} 章`;
    renderMapDetails();
  }

  function renderMapDetails() {
    const route = Rules.routes[selectedZone];
    const locked = Rules.routeLock(state, selectedZone);
    const camp = Rules.atCamp(state);
    $('map-route-type').textContent = route.label ? `主线 · ${route.label}` : '支线';
    $('map-route-name').textContent = route.name;
    $('map-route-status').textContent = locked || `推荐 Lv. ${route.level} · 已击败 ${state.clears[selectedZone]} / ${route.foes.length}`;
    $('map-travel-note').hidden = camp;
    renderRiverEvent(route, locked);
    $('map-stages').innerHTML = route.foes.map((_, stage) => {
      const enemy = Rules.foeAt(state, selectedZone, stage);
      const current = state.zone === selectedZone && state.stage === stage && state.battle.result === 'active';
      const requirement = Rules.stageLock(state, selectedZone, stage);
      const replay = state.clears[selectedZone] > stage;
      const label = requirement ? '锁定' : current && !camp ? '返回' : replay && !current ? '重打' : '进入';
      const status = requirement || `${enemy.name} · ${enemy.hp} 生命`;
      const symbol = requirement ? 'lock' : replay ? 'check' : enemy.elite ? 'crown' : 'swords';
      return `<li><button class="map-stage" type="button" data-stage="${stage}"${requirement || (!camp && !current) ? ' disabled' : ''}>
        ${icon(symbol)}<span><strong>${enemy.site}</strong><small>${status}</small></span><span class="map-stage-action">${label}</span></button></li>`;
    }).join('');
    PixelArt.landscape($('map-route-art'), route.art);
    paintIcons($('map-stages'));
  }

  function renderRiverEvent(route, locked) {
    const event = $('route-event');
    event.hidden = route.id !== 'river' || !!locked;
    if (event.hidden) return;
    const choice = Rules.riverChoice(state);
    const title = '<h3 id="route-event-title">河湾涨水</h3>';
    if (choice) {
      event.innerHTML = `${title}<p>已选择${choice.name}。${choice.outcome}</p>`;
      return;
    }
    event.innerHTML = `${title}<p>水漫过了木桥，商队的箱子卡在浅滩。选择一条路线，此次选择会记入存档。</p>
      <div class="route-event-choices">${Rules.riverChoices.map(option => `<button type="button" class="quiet-button" data-river="${option.id}"${!Rules.atCamp(state) || state.gold < option.cost ? ' disabled' : ''}>
        <strong>${option.name}${option.cost ? ` · ${option.cost} 金币` : ''}</strong><small>${option.outcome}</small></button>`).join('')}</div>`;
  }

  function showView(view) {
    const map = view === 'map';
    if (map) pauseCombat();
    $('world-view').hidden = !map;
    $('battle-view').hidden = map;
    $('map-view-button').setAttribute('aria-pressed', map);
    $('battle-view-button').setAttribute('aria-pressed', !map);
    if (map) renderMap();
    else renderEncounter();
  }

  function scrollTo(element) {
    element.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function focusMapDetails(focus) {
    const detail = $('map-detail');
    const bounds = detail.getBoundingClientRect();
    if (focus) $('map-route-name').focus({ preventScroll: true });
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) scrollTo(detail);
  }

  function renderQuest() {
    const objective = Rules.mainObjective(state);
    if (!objective) {
      $('quest-name').textContent = '星火归来';
      $('quest-detail').textContent = '小浣熊已击败，主线任务全部完成。';
      return;
    }
    const { zone, stage } = objective;
    const route = Rules.routes[zone];
    const enemy = route.foes[stage];
    const lock = Rules.stageLock(state, zone, stage);
    $('quest-name').textContent = route.quest;
    $('quest-detail').textContent = lock || `${route.name} · ${enemy.site} · 击败${enemy.name}`;
  }

  function drawArena(effects, attack) {
    if ($('battle-view').hidden) return;
    const canvas = $('arena-art');
    const arena = $('arena');
    if (!arena.clientHeight) return;
    const width = Math.round(arena.clientWidth * Combat.height / arena.clientHeight);
    if (canvas.width !== width || canvas.height !== Combat.height) {
      canvas.width = width;
      canvas.height = Combat.height;
    }
    const field = Combat.fieldFor(state);
    const picture = effects ? { ...field, effects, player: { ...field.player, attack } } : field;
    PixelArt.arena(canvas, $('landscape-art'), Rules.routes[state.zone].art, Rules.form(state.level), state, picture, reducedMotion.matches);
  }

  function fadeFinalEffects(battle, effects, attack, startedAt) {
    if (!effects.length && !attack) return;
    drawArena(effects, attack);
    function fade(now) {
      if (state.battle !== battle || $('battle-view').hidden) return;
      const elapsed = (now - startedAt) / 1000;
      const visible = effects.filter(effect => effect.time > elapsed).map(effect => ({ ...effect, time: effect.time - elapsed }));
      const recovery = attack && attack.time > elapsed ? { ...attack, time: attack.time - elapsed } : null;
      drawArena(visible, recovery);
      if (visible.length || recovery) requestAnimationFrame(fade);
    }
    requestAnimationFrame(fade);
  }

  function renderEncounter() {
    if ($('battle-view').hidden) return;
    const chapter = Rules.routes[state.zone];
    const enemy = Rules.encounter(state);
    const { battle } = state;
    const active = battle.result === 'active';
    const won = battle.result === 'won';
    const next = Rules.nextBattle(state);
    const turnIn = won && chapter.contact && Rules.contactProgress(state, chapter) === 'ready';
    $('chapter-kicker').textContent = chapter.label || '支线任务';
    $('chapter-title').textContent = chapter.name;
    $('chapter-story').textContent = enemy.final && won ? chapter.ending : chapter.story;
    $('chapter-progress').textContent = `${state.clears[state.zone]} / ${chapter.foes.length} 已击败`;
    $('battle-title').textContent = enemy.site;
    $('player-hud-name').textContent = Rules.forms[Rules.form(state.level)];
    $('battle-overlay').hidden = running;
    $('battle-banner').textContent = active ? battle.started ? '战斗暂停' : enemy.site
      : won ? enemy.final ? '星火归来 · 冒险完成' : '战斗胜利' : '营地休整';
    $('start-button').hidden = !active;
    $('start-button').textContent = battle.started ? '继续战斗' : '开始战斗';
    const button = $('continue-button');
    button.hidden = active;
    button.textContent = !won ? '重新挑战' : turnIn ? '回营地交任务'
      : next ? `前往${Rules.foeAt(state, next.zone, next.stage).site}` : '查看任务';
    $('pause-button').hidden = !running;
    $('retreat-button').hidden = !active || !battle.started;
    $('battle-map-button').hidden = active;
    $('battle-hint').textContent = active ? Rules.isBoss(enemy)
      ? 'Boss 交战后会不断召来援军。击败 Boss 后，援军就会撤退。'
      : '沿途小怪会成群追击。用跳跃或闪避躲开蓄力攻击。'
      : won ? turnIn ? `回营地向${Rules.npcs.find(npc => npc.id === chapter.contact).name}交任务。`
        : '可继续前进，或打开地图选择关卡。' : '重新挑战时恢复满血。';
    PixelArt.landscape($('landscape-art'), chapter.art);
    renderActions();
    hudSignature = null;
    renderLiveBattle();
  }

  function renderActions() {
    const slots = state.slots.map(id => Rules.skillById[id]);
    const arrows = Rules.skillById.arrows;
    const unlocked = Rules.available(state, arrows);
    const signature = JSON.stringify([state.slots, [...slots, arrows].map(skill => Rules.rank(state, skill)), unlocked, state.battle.result === 'active']);
    if (signature === actionSignature) return;
    actionSignature = signature;
    const buttons = [actions[0], ...slots, actions[1]];
    const inputs = ['basic', 'skill1', 'skill2', 'guard'];
    const keys = ['J', 'K', 'L', 'S'];
    const shortcuts = ['J 1', 'K 2', 'L 3', 'S 4 ArrowDown'];
    if (unlocked) {
      buttons.push(arrows);
      inputs.push('arrows');
      keys.push('U');
      shortcuts.push('U 5');
    }
    $('actions').toggleAttribute('data-special', unlocked);
    $('actions').innerHTML = buttons.map((action, index) => {
      const hint = action.level || action.special ? Rules.describe(state, action) : action.detail;
      return `<button class="action" type="button" data-input="${inputs[index]}" data-tone="${action.tone || ''}" aria-keyshortcuts="${shortcuts[index]}" title="${hint}">
        <span class="action-icon">${icon(action.icon)}</span><span><strong>${action.name}</strong><small data-cooldown="${action.id}" data-key="${keys[index]}">${keys[index]}</small></span></button>`;
    }).join('');
    const active = state.battle.result === 'active';
    for (const button of $('combat-controls').querySelectorAll('button')) button.disabled = !active;
    paintIcons($('actions'));
  }

  function renderLiveBattle() {
    const { battle } = state;
    const field = Combat.fieldFor(state);
    drawArena();
    const notice = running ? Combat.notice(state) : { text: '', warning: false };
    const cooldownLabels = [...$('actions').querySelectorAll('[data-cooldown]')];
    const timers = cooldownLabels.map(label => Math.ceil((field.cooldowns[label.dataset.cooldown] || 0) * 10) / 10);
    const dash = Math.ceil(field.player.dashCooldown * 10) / 10;
    const boss = battle.enemyHp > 0 && Rules.isBoss(Rules.encounter(state)) && field.enemies.find(unit => unit.leader && unit.engaged);
    const target = boss || Combat.focusEnemy(state);
    const enemy = Combat.enemyData(state, target);
    const hp = Combat.enemyHp(state, target);
    const remaining = Combat.enemyCount(state);
    const signature = [battle.hp, hp, target.id, remaining, ...timers, dash, notice.text, notice.warning].join('|');
    if (signature === hudSignature) return;
    hudSignature = signature;
    const totals = Rules.totals(state);
    $('battle-phase').textContent = `关卡 ${state.stage + 1} / ${Rules.routes[state.zone].foes.length} · 剩余 ${remaining}`;
    $('enemy-hud-name').textContent = enemy.name;
    $('enemy-health').toggleAttribute('data-boss', Rules.isBoss(enemy));
    $('player-hp-text').textContent = `${battle.hp} / ${totals.hp}`;
    $('enemy-hp-text').textContent = `${hp} / ${enemy.hp}`;
    meter('player-health', battle.hp, totals.hp);
    meter('enemy-health', hp, enemy.hp);
    $('intent').hidden = !notice.text;
    $('intent').toggleAttribute('data-warning', notice.warning);
    $('intent-text').textContent = notice.text;
    $('dash-status').textContent = dash && running ? `${dash.toFixed(1)} 秒` : 'Shift';
    for (const [index, label] of cooldownLabels.entries()) {
      label.textContent = timers[index] && running ? `${timers[index].toFixed(1)} 秒` : label.dataset.key;
    }
  }

  function renderLog() {
    const signature = JSON.stringify(state.log);
    if (lastLog === signature) return;
    const log = $('combat-log');
    const entries = state.log.map(entry => {
      const item = document.createElement('li');
      item.textContent = entry.message;
      if (entry.tone) item.dataset.tone = entry.tone;
      return item;
    });
    log.replaceChildren(...entries);
    log.scrollTop = 0;
    lastLog = signature;
  }

  function render() {
    renderCharacter();
    if (!$('world-view').hidden) renderMap();
    renderQuest();
    renderEncounter();
    renderLog();
  }

  function syncHeldControls() {
    const held = new Set([...keyboard.values(), ...pointers.values()]);
    for (const button of $('combat-controls').querySelectorAll('[data-input]')) {
      button.toggleAttribute('data-held', held.has(button.dataset.input));
    }
  }

  function clearControls() {
    keyboard.clear();
    pointers.clear();
    queued.clear();
    syncHeldControls();
  }

  function readInput() {
    const held = new Set([...keyboard.values(), ...pointers.values(), ...queued]);
    const { slots } = state;
    const input = {
      move: Number(held.has('right')) - Number(held.has('left')),
      jump: queued.has('jump'),
      dash: queued.has('dash'),
      guard: held.has('guard'),
      attacks: ['arrows', 'skill1', 'skill2', 'basic'].filter(id => held.has(id)).map(id => {
        if (id === 'skill1') return slots[0];
        if (id === 'skill2') return slots[1];
        return id;
      }),
    };
    queued.clear();
    return input;
  }

  function beginCombat() {
    if (running) return true;
    if ($('battle-view').hidden || dialog.open || !Rules.beginBattle(state)) return false;
    running = true;
    previousFrame = null;
    frameRemainder = 0;
    lastCheckpoint = Combat.fieldFor(state).elapsed;
    render();
    save();
    animationFrame = requestAnimationFrame(frame);
    return true;
  }

  function pauseCombat() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(animationFrame);
    clearControls();
    save();
    renderEncounter();
  }

  function frame(time) {
    if (!running) return;
    const dt = previousFrame === null ? 0 : Math.min(.075, Math.max(0, (time - previousFrame) / 1000));
    previousFrame = time;
    frameRemainder += dt;
    const { battle } = state;
    const enemyHp = () => battle.field.enemies.reduce((total, enemy) => total + Combat.enemyHp(state, enemy), 0);
    const initialHp = enemyHp();
    const initialLog = state.log[0];
    while (frameRemainder >= Combat.stepTime && battle.result === 'active') {
      Combat.advance(state, readInput());
      frameRemainder -= Combat.stepTime;
    }
    if (battle.result !== 'active') {
      running = false;
      clearControls();
      const lastEffects = battle.field.effects;
      const lastAttack = battle.field.player.attack;
      battle.field.effects = [];
      battle.field.player.attack = null;
      save();
      playSound(battle.result === 'won' ? 'win' : 'loss');
      render();
      fadeFinalEffects(battle, lastEffects, lastAttack, time);
      $('continue-button').focus({ preventScroll: true });
      return;
    }
    if (enemyHp() < initialHp) playSound('hit');
    if (state.log[0] !== initialLog) renderLog();
    renderLiveBattle();
    if (battle.field.elapsed - lastCheckpoint >= 1.25) {
      lastCheckpoint = battle.field.elapsed;
      save();
    }
    animationFrame = requestAnimationFrame(frame);
  }

  function renderDialog() {
    const camp = Rules.atCamp(state);
    if (dialogKind === 'attributes') {
      const totals = Rules.totals(state);
      $('dialog-title').textContent = '属性加点';
      dialogBody.innerHTML = `
        <p class="dialog-description">${camp ? '每次升级获得 3 点属性点。' : '回到营地或结束本场战斗后可分配属性点。'}</p>
        <p class="dialog-points">剩余 ${state.statPoints} 点属性</p>
        <div class="dialog-list">${Rules.stats.map(stat => {
          const limited = stat.id === 'crit' && totals.crit >= 70;
          const bonus = stat.id === 'attack' && state.guidance ? stat.bonus * 2 : stat.bonus;
          return `<div class="upgrade-row">${icon(stat.icon)}<div><strong>${stat.name} ${totals[stat.id]}${stat.id === 'crit' ? '%' : ''}</strong><small>${stat.hint} · 每点 +${bonus}${stat.id === 'crit' ? '%（上限 70%）' : ''}</small></div>
            <div class="upgrade-actions"><button class="quiet-button" type="button" data-stat="${stat.id}" aria-label="提高${stat.name}"${!camp || !state.statPoints || limited ? ' disabled' : ''}>${limited ? '已满' : '加 1 点'}</button></div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'skills') {
      $('dialog-title').textContent = '技能配置';
      dialogBody.innerHTML = `
        <p class="dialog-description">${camp ? `每个关卡首胜获得 ${Rules.firstClearSkillPoints} 技能点，每次升级获得 ${Rules.levelUpSkillPoints} 技能点。技能最高 ${Rules.maxRank} 级。` : '回到营地或结束本场战斗后可更换和升级技能。'}</p>
        <p class="dialog-points">剩余 ${state.skillPoints} 点技能</p>
        <div class="slots">${state.slots.map((id, i) => `<button class="slot" type="button" aria-pressed="${selectedSlot === i}" data-slot="${i}">槽 ${i + 1} · ${Rules.skillById[id].name}</button>`).join('')}</div>
        <div class="dialog-list">${Rules.skills.map(skill => {
          const open = Rules.available(state, skill);
          const rank = Rules.rank(state, skill);
          const slot = state.slots.indexOf(skill.id);
          const status = open ? `Lv. ${rank}${skill.special ? ' · 独立技能' : ''}` : skill.special ? '通关徐州战场解锁' : `Lv. ${skill.level} 解锁`;
          const equipButton = skill.special ? '' : `<button class="quiet-button" type="button" aria-label="装备${skill.name}到技能槽 ${selectedSlot + 1}" data-equip="${skill.id}"${!camp || slot === selectedSlot ? ' disabled' : ''}>${slot === selectedSlot ? '已装备' : slot >= 0 ? '交换槽位' : '装备'}</button>`;
          return `<div class="upgrade-row"${open ? '' : ' data-locked'}>${icon(skill.icon)}<div><strong>${skill.name} <span class="level">${status}</span></strong><small>${Rules.describe(state, skill)}</small></div>
            <div class="upgrade-actions">${open ? `<button class="quiet-button" type="button" aria-label="升级${skill.name}" data-upgrade="${skill.id}"${!camp || !state.skillPoints || rank === Rules.maxRank ? ' disabled' : ''}>${rank === Rules.maxRank ? '满级' : '升级'}</button>
            ${equipButton}` : icon('lock')}</div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'shop') {
      $('dialog-title').textContent = '营地商店';
      dialogBody.innerHTML = `<p class="dialog-points">${state.gold} 金币</p>
        <p class="dialog-description">${camp ? '武器、护甲、饰品各可装备一件。空槽会自动装备首次购买的物品。' : '回到营地或结束战斗后可购买和更换装备。'}</p>
        <div class="dialog-list">${Rules.equipment.filter(item => item.cost !== undefined || state.owned.includes(item.id)).map(item => {
          const equipped = state.gear[item.slot] === item.id;
          const owned = state.owned.includes(item.id);
          const open = owned || Rules.gearAvailable(state, item);
          const cost = Rules.gearPrice(state, item);
          const bonus = Rules.stats.filter(stat => item.bonuses[stat.id]).map(stat => `${stat.name} +${item.bonuses[stat.id]}${stat.id === 'crit' ? '%' : ''}`).join(' · ');
          const label = equipped ? '已装备' : owned ? '装备' : `${cost} 金币购买`;
          return `<div class="upgrade-row"${open ? '' : ' data-locked'}>${icon(item.icon)}<div><strong>${item.name}</strong>
            <small>${Rules.equipmentSlots[item.slot]} · ${bonus}</small>${item.effect ? `<small>${item.effect}</small>` : ''}
            ${!owned && cost < item.cost ? `<small>商队折扣 · 原价 ${item.cost} 金币</small>` : ''}${open ? '' : `<small>通关${Rules.chapters[item.chapter].name}后出售</small>`}</div>
            <div class="upgrade-actions"><button class="quiet-button" type="button" ${owned ? 'data-use-gear' : 'data-buy'}="${item.id}" aria-label="${item.name}，${label}"${!camp || !open || equipped || (!owned && state.gold < cost) ? ' disabled' : ''}>${label}</button></div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'camp') {
      $('dialog-title').textContent = '营地 NPC';
      dialogBody.innerHTML = `<p class="dialog-points">${state.gold} 金币</p>
        ${camp ? '' : '<p class="dialog-description">回到营地或结束战斗后可对话。</p>'}
        <div class="dialog-list">${Rules.npcs.map(npc => {
          const available = Rules.npcAvailable(state, npc);
          const aid = npc.cost && (state.aids[npc.id] || Rules.activeAid(state, npc.id));
          let label = '对话';
          let disabled = !camp || !available;
          if (npc.id === 'ding') {
            label = state.leopard ? '已拥有雪豹' : `${Rules.leopardPrice} 金币领养`;
            disabled ||= state.leopard || state.gold < Rules.leopardPrice;
          } else if (npc.cost) {
            label = aid ? '助力已生效' : `${npc.cost} 金币`;
            disabled ||= aid || state.gold < npc.cost;
          } else if (npc.id === 'zhang' && state.guidance) {
            label = '已获指引';
            disabled = true;
          } else if (npc.id === 'chiang') {
            label = { locked: '对话接任务', accepted: '任务进行中', ready: '交还战旗', done: '任务已完成' }[state.xuzhou];
            disabled ||= ['accepted', 'done'].includes(state.xuzhou);
          }
          const effect = npc.id === 'ding' ? `${npc.benefit}每次扑击造成 ${Rules.leopardDamage(state)} 伤害。` : npc.benefit;
          const snowTask = { locked: '寻找雪豹幼崽', accepted: '雪豹任务进行中', ready: '送回雪豹幼崽', done: '雪豹任务已完成' }[state.snowQuest];
          return `<div class="upgrade-row"${available ? '' : ' data-locked'}>${icon(npc.icon)}<div><strong>${npc.name} · ${npc.effect}</strong>
            <small>${available ? `「${npc.greeting}」` : `通关${Rules.chapters[npc.chapter].name}后到达`}</small><small>${effect}</small>
            </div>
            <div class="upgrade-actions"><button class="quiet-button" type="button" data-npc="${npc.id}" aria-label="${npc.name}，${label}"${disabled ? ' disabled' : ''}>${label}</button>
            ${available && npc.id === 'ding' ? `<button class="quiet-button" type="button" data-snow-quest${!camp || ['accepted', 'done'].includes(state.snowQuest) ? ' disabled' : ''}>${snowTask}</button>` : ''}</div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'quests') {
      $('dialog-title').textContent = '任务日志';
      const objective = Rules.mainObjective(state);
      const rows = Rules.routes.map((route, zone) => {
        if (!Rules.mapVisible(state, zone)) return '';
        const won = Rules.cleared(state, zone);
        const ready = route.contact && Rules.contactProgress(state, route) === 'ready';
        const locked = Rules.routeLock(state, zone);
        const next = Rules.foeAt(state, zone, state.clears[zone]);
        const delivery = route.contact === 'ding' ? '回营地把幼崽交给丁真' : '回营地向蒋介石交还战旗';
        const goal = locked || (ready ? delivery : won ? '已完成' : Rules.stageLock(state, zone, state.clears[zone]) || `击败${next.name}`);
        const status = ready ? '待交付' : won ? '已完成' : locked ? '未解锁' : '进行中';
        return `<div class="upgrade-row">${icon(won && !ready ? 'check' : route.icon)}
          <div><strong>${route.quest} <span class="quest-status">${status}</span></strong><small>${route.name} · ${goal}${route.reward && (!won || ready) ? ` · 奖励 ${route.reward} 金币` : ''}</small></div>
          <div class="upgrade-actions"><button class="quiet-button" type="button" ${ready ? 'data-camp' : `data-route="${zone}"`}>${ready ? '去交付' : '查看路线'}</button></div></div>`;
      });
      const count = Rules.chapters.length;
      dialogBody.innerHTML = `<h3 class="dialog-section">主线 · ${objective ? objective.zone : count} / ${count} 已完成</h3>
        <div class="dialog-list">${rows.slice(0, count).join('')}</div>
        <h3 class="dialog-section">支线任务</h3><div class="dialog-list">${rows.slice(count).join('')}</div>`;
    } else if (dialogKind === 'reset') {
      $('dialog-title').textContent = '重开冒险';
      dialogBody.innerHTML = '<p class="dialog-description">重开将清除当前浏览器里的角色、金币、装备和任务进度。</p><div class="reset-actions"><button class="quiet-button" type="button" data-back>返回</button><button class="primary-button" type="button" data-reset>确认重开</button></div>';
    } else {
      $('dialog-title').textContent = '玩法说明';
      dialogBody.innerHTML = `
        <ol class="help-list">
          <li>A、D 或左右方向键移动，空格、W 或上方向键跳跃，Shift 向当前方向闪避。手机可按住屏幕上的方向键。</li>
          <li>J、K、L 分别使用普攻和两个技能。按住 S 防御，减伤 65%。敌人蓄力时可以跳开或闪避，技能和闪避按秒冷却。</li>
          <li>角色最高 Lv. ${Rules.maxLevel}。每次升级获得 3 点属性和 ${Rules.levelUpSkillPoints} 技能点，每个关卡首胜再得 ${Rules.firstClearSkillPoints} 技能点。打通徐州战场可用 U 或 5 释放独立技能万箭齐发。</li>
          <li>主线每章有三场战斗。地图可查看关卡解锁条件、切换支线或重打关卡。重打可获得 20% 的经验和 25% 的金币，奖励向上取整。</li>
          <li>金币可在营地商店购买装备，也可向部分 NPC 购买助力。每次开始一场新战斗会消耗一次使用次数。</li>
          <li>进化为灭霸鸡并击败黯影魔王后，才能挑战星火王座的小浣熊。</li>
        </ol><div class="reset-actions"><button class="quiet-button" type="button" data-show-reset>重开冒险</button></div>`;
    }
    paintIcons(dialogBody);
  }

  function openDialog(kind) {
    pauseCombat();
    dialogKind = kind;
    selectedSlot = 0;
    renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('dialog-close').focus();
  }

  $('start-button').addEventListener('click', () => {
    if (beginCombat()) $('arena').focus({ preventScroll: true });
  });
  $('pause-button').addEventListener('click', () => {
    pauseCombat();
    $('start-button').focus({ preventScroll: true });
  });
  const controls = $('combat-controls');
  controls.addEventListener('pointerdown', event => {
    const button = event.target.closest('button[data-input]:enabled');
    if (!button || event.button !== 0 || !beginCombat()) return;
    event.preventDefault();
    if (event.isTrusted) button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.input);
    queued.add(button.dataset.input);
    syncHeldControls();
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    controls.addEventListener(name, event => {
      if (pointers.delete(event.pointerId)) syncHeldControls();
    });
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-input]:enabled');
    if (!event.detail && button && beginCombat()) queued.add(button.dataset.input);
  });
  $('map-pins').addEventListener('click', event => {
    const button = event.target.closest('[data-route]:not([hidden])');
    if (!button) return;
    selectedZone = Number(button.dataset.route);
    renderMap();
    focusMapDetails(event.detail === 0);
  });
  $('map-stages').addEventListener('click', event => {
    const button = event.target.closest('button:enabled');
    if (!button) return;
    const stage = Number(button.dataset.stage);
    const current = state.zone === selectedZone && state.stage === stage && state.battle.result === 'active';
    if (!current && !Rules.selectStage(state, selectedZone, stage)) return;
    if (!current) save();
    showView('battle');
    render();
    $('adventure').focus({ preventScroll: true });
    scrollTo($('adventure'));
  });
  $('route-event').addEventListener('click', event => {
    const button = event.target.closest('[data-river]:enabled');
    if (!button || !Rules.chooseRiver(state, button.dataset.river)) return;
    save();
    render();
    $('map-stages').querySelector('button:enabled')?.focus({ preventScroll: true });
  });
  $('map-view-button').addEventListener('click', () => showView('map'));
  $('battle-view-button').addEventListener('click', () => showView('battle'));
  $('battle-map-button').addEventListener('click', () => {
    showView('map');
    $('map-view-button').focus({ preventScroll: true });
    scrollTo($('adventure'));
  });
  $('continue-button').addEventListener('click', () => {
    const route = Rules.routes[state.zone];
    if (route.contact && Rules.contactProgress(state, route) === 'ready' && state.battle.result === 'won') {
      openDialog('camp');
      return;
    }
    if (!Rules.advance(state)) {
      openDialog('quests');
      return;
    }
    selectedZone = state.zone;
    save();
    render();
    $('start-button').focus({ preventScroll: true });
  });
  $('retreat-button').addEventListener('click', () => {
    if (!Rules.retreat(state)) return;
    pauseCombat();
    save();
    render();
    $('continue-button').focus({ preventScroll: true });
  });
  $('sound-button').addEventListener('click', () => {
    state.sound = !state.sound;
    playSound('click');
    renderSound();
    save();
  });
  $('help-button').addEventListener('click', () => openDialog('help'));
  $('attributes-button').addEventListener('click', () => openDialog('attributes'));
  $('skills-button').addEventListener('click', () => openDialog('skills'));
  $('shop-button').addEventListener('click', () => openDialog('shop'));
  $('camp-button').addEventListener('click', () => openDialog('camp'));
  $('quests-button').addEventListener('click', () => openDialog('quests'));
  $('dialog-close').addEventListener('click', () => dialog.close());
  dialogBody.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { stat, equip, upgrade, slot, showReset, back, reset, route, buy, useGear, npc, camp, snowQuest } = button.dataset;
    if (camp !== undefined) {
      openDialog('camp');
      return;
    }
    if (route !== undefined) {
      selectedZone = Number(route);
      dialog.close();
      showView('map');
      focusMapDetails(true);
      return;
    }
    if (reset !== undefined) {
      const sound = state.sound;
      state = Rules.fresh();
      state.sound = sound;
      selectedZone = state.zone;
      dialog.close();
      showView('map');
      save();
      render();
      $('map-view-button').focus({ preventScroll: true });
      scrollTo($('adventure'));
      notify('新的冒险开始了。');
      return;
    }
    if (showReset !== undefined || back !== undefined) {
      dialogKind = showReset !== undefined ? 'reset' : 'help';
      renderDialog();
      $('dialog-close').focus();
      return;
    }
    let changed = false;
    let focus;
    if (slot !== undefined) {
      selectedSlot = Number(slot);
      focus = `[data-slot="${slot}"]`;
    } else if (stat) {
      changed = Rules.spendStat(state, stat);
      focus = `[data-stat="${stat}"]`;
    } else if (equip) {
      changed = Rules.equip(state, equip, selectedSlot);
      focus = `[data-slot="${selectedSlot}"]`;
    } else if (upgrade) {
      changed = Rules.upgrade(state, upgrade);
      focus = `[data-upgrade="${upgrade}"]`;
    } else if (buy) {
      changed = Rules.buyGear(state, buy);
      focus = `[data-use-gear="${buy}"]`;
    } else if (useGear) {
      changed = Rules.equipGear(state, useGear);
      focus = `[data-use-gear="${useGear}"]`;
    } else if (npc) {
      changed = Rules.speak(state, npc);
      focus = `[data-npc="${npc}"]`;
    } else if (snowQuest !== undefined) {
      changed = Rules.speakSnowQuest(state);
      focus = '[data-snow-quest]';
    }
    if (!changed && slot === undefined) return;
    if (changed) {
      save();
      render();
    }
    const scroll = dialog.scrollTop;
    renderDialog();
    dialog.scrollTop = scroll;
    const target = dialogBody.querySelector(`${focus}:enabled`);
    (target || $('dialog-close')).focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if ($('battle-view').hidden || dialog.open || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code === 'Escape' && running) {
      event.preventDefault();
      pauseCombat();
      $('start-button').focus({ preventScroll: true });
      return;
    }
    const input = keyInputs[event.code];
    if (input === 'arrows' && !Rules.available(state, Rules.skillById.arrows)) return;
    if (!input || state.battle.result !== 'active' || (event.code === 'Space' && event.target.closest?.('button'))) return;
    event.preventDefault();
    if (event.repeat || !beginCombat()) return;
    keyboard.set(event.code, input);
    queued.add(input);
    syncHeldControls();
  });
  document.addEventListener('keyup', event => {
    if (keyboard.delete(event.code)) syncHeldControls();
  });
  window.addEventListener('blur', pauseCombat);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseCombat(); });
  new ResizeObserver(() => { if (!running) drawArena(); }).observe($('arena'));

  paintIcons();
  renderSound();
  if (!Rules.atCamp(state)) showView('battle');
  render();
  save();
})();
