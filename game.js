'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const saveKey = 'chick-odyssey-v1';
  const dialog = $('dialog');
  const dialogBody = $('dialog-body');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const actions = [
    { id: 'basic', name: '普通攻击', icon: 'swords', detail: '无冷却' },
    { id: 'guard', name: '防御', icon: 'shield', tone: 'blue', detail: '减伤 · 回复' },
  ];
  let state = restore();
  let dialogKind;
  let selectedSlot = 0;
  let audioContext;
  let animating = false;
  let lastLog;
  let toastTimer;

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey));
      if (Rules.valid(saved)) return saved;
    } catch {
      // The page also runs in browsers that block this storage origin.
    }
    return Rules.fresh();
  }

  function save() {
    const indicator = $('save-status');
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
      indicator.textContent = '自动存档';
      indicator.removeAttribute('data-failed');
      $('game-save-note').textContent = '进度保存在当前浏览器';
    } catch {
      indicator.textContent = '临时进度';
      indicator.setAttribute('data-failed', '');
      $('game-save-note').textContent = '当前浏览器无法写入存档，关闭页面后进度会丢失';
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
    PixelArt.portrait($('portrait'), form);
    paintIcons($('mini-stats'));
  }

  function renderMap() {
    const camp = Rules.atCamp(state);
    $('chapter-list').innerHTML = Rules.chapters.map((chapter, index) => {
      const current = state.zone === index;
      const unlocked = Rules.unlockedChapter(state, index);
      const cleared = state.clears[index] === chapter.foes.length;
      const marker = unlocked ? cleared ? 'check' : current ? 'flag' : '' : 'lock';
      const status = unlocked ? cleared ? '已通关' : `推荐 Lv. ${chapter.level}` : '未解锁';
      return `<li><button class="chapter-button" type="button" data-chapter="${index}"${!unlocked || (!camp && !current) ? ' disabled' : ''}${current ? ' aria-current="step" aria-disabled="true"' : ''}>
        <span class="map-icon">${icon(chapter.icon)}</span><span class="chapter-label"><strong>${chapter.name}</strong><small>${status}</small></span>
        ${marker ? icon(marker, 'chapter-marker') : ''}</button></li>`;
    }).join('');
    paintIcons($('chapter-list'));
  }

  function drawArena(effect) {
    PixelArt.arena($('arena-art'), $('landscape-art'), state.zone, Rules.form(state.level),
      state.stage > 0, state.battle.result !== 'won' || !!effect, effect);
  }

  function renderEncounter(preferredAction) {
    const chapter = Rules.chapters[state.zone];
    const enemy = Rules.encounter(state);
    const totals = Rules.totals(state);
    const { battle } = state;
    const active = battle.result === 'active';
    const won = battle.result === 'won';
    const final = !!enemy.final;
    const lastInChapter = state.stage === chapter.foes.length - 1;
    $('chapter-kicker').textContent = chapter.label;
    $('chapter-title').textContent = chapter.name;
    $('chapter-level').textContent = `推荐等级 Lv. ${chapter.level}`;
    $('chapter-story').textContent = final && state.clears[state.zone] === chapter.foes.length ? chapter.ending : chapter.story;
    $('chapter-progress').textContent = `${state.clears[state.zone]} / ${chapter.foes.length} 已击败`;
    $('battle-title').textContent = chapter.field;
    $('battle-phase').textContent = `第 ${state.stage + 1} 场 / 共 ${chapter.foes.length} 场`;
    $('player-hud-name').textContent = Rules.forms[Rules.form(state.level)];
    $('enemy-hud-name').textContent = enemy.name;
    $('player-hp-text').textContent = `${battle.hp} / ${totals.hp}`;
    $('enemy-hp-text').textContent = `${battle.enemyHp} / ${enemy.hp}`;
    meter('player-health', battle.hp, totals.hp);
    meter('enemy-health', battle.enemyHp, enemy.hp);
    $('intent').hidden = !active;
    if (active) {
      const forecast = Rules.intent(state);
      $('intent-text').textContent = `第 ${battle.turn} 回合 · 敌方预告 ${forecast.name}（${forecast.damage} 伤害）`;
    }
    const banner = $('battle-banner');
    banner.hidden = active;
    banner.textContent = won ? final ? '星火归来 · 冒险完成' : '战斗胜利' : '营地休整';
    const next = $('continue-button');
    next.hidden = active;
    next.textContent = won ? final ? '重游王座' : lastInChapter ? '前往下一章' : '迎战下一场' : '重新挑战';
    $('retreat-button').hidden = !active || battle.turn === 1;
    $('battle-hint').textContent = active ? battle.turn === 1 ? '点击行动开始战斗。每场开战前可以调整属性和技能。' : '重击前可防御，技能冷却时可用普攻。'
      : won ? final ? '魔王已倒下，星火回到了村子。' : '下一场战斗开始时会恢复满血。' : '可以先加点、调整技能，或回到已解锁章节练级。';
    PixelArt.landscape($('landscape-art'), state.zone);
    drawArena();
    renderActions(preferredAction);
  }

  function renderActions(preferredAction) {
    const old = document.activeElement?.dataset.action;
    const options = [actions[0], ...state.slots.map(id => Rules.skillById[id]), actions[1]];
    const active = state.battle.result === 'active';
    $('actions').innerHTML = options.map((action, index) => {
      const cooldown = state.battle.cooldowns[action.id] || 0;
      const detail = cooldown ? `冷却 ${cooldown} 回合` : action.level ? `技能 ${index} · Lv. ${Rules.rank(state, action)}` : action.detail;
      const hint = action.level ? Rules.describe(state, action) : action.id === 'guard' ? '本回合减伤 65% 并回复 8% 生命' : '按当前攻击力造成伤害';
      return `<button class="action" type="button" data-action="${action.id}" data-tone="${action.tone || ''}"${!active || cooldown || animating ? ' disabled' : ''} aria-keyshortcuts="${index + 1}" aria-label="${action.name}，${detail}" title="${hint}">
        <span class="action-icon">${icon(action.icon)}</span><span><strong>${action.name}</strong><small>${detail}</small></span></button>`;
    }).join('');
    paintIcons($('actions'));
    const focus = preferredAction || old;
    if (focus && !animating) {
      if (!active) $('continue-button').focus({ preventScroll: true });
      else {
        const button = $('actions').querySelector(`[data-action="${focus}"]:enabled`) || $('actions').querySelector('button:enabled');
        button?.focus({ preventScroll: true });
      }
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

  function render(preferredAction) {
    renderCharacter();
    renderMap();
    renderEncounter(preferredAction);
    renderLog();
  }

  function act(id) {
    if (animating || dialog.open) return;
    const focus = document.activeElement?.dataset.action;
    const result = Rules.turn(state, id);
    if (!result) return;
    save();
    const status = state.battle.result;
    playSound(status === 'won' ? 'win' : status === 'lost' ? 'loss' : result.damage ? 'hit' : 'guard');
    if (reducedMotion.matches) {
      render(focus);
      return;
    }
    animating = true;
    $('actions').setAttribute('aria-busy', 'true');
    const target = result.damage ? 'enemy' : 'player';
    const start = performance.now();
    function frame(now) {
      const progress = (now - start) / 245;
      if (progress < 1) {
        drawArena({ target, progress, icon: result.icon });
        requestAnimationFrame(frame);
      } else {
        animating = false;
        $('actions').removeAttribute('aria-busy');
        render(document.activeElement === document.body ? focus : undefined);
      }
    }
    requestAnimationFrame(frame);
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
          return `<div class="upgrade-row">${icon(stat.icon)}<div><strong>${stat.name} ${totals[stat.id]}${stat.id === 'crit' ? '%' : ''}</strong><small>${stat.hint} · 每点 +${stat.bonus}${stat.id === 'crit' ? '%（上限 70%）' : ''}</small></div>
            <div class="upgrade-actions"><button class="quiet-button" type="button" data-stat="${stat.id}" aria-label="提高${stat.name}"${!camp || !state.statPoints || limited ? ' disabled' : ''}>${limited ? '已满' : '加 1 点'}</button></div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'skills') {
      $('dialog-title').textContent = '技能配置';
      dialogBody.innerHTML = `
        <p class="dialog-description">${camp ? '先选一个技能槽，再装备技能。每次升级获得 1 点技能点，技能最高 5 级。' : '回到营地或结束本场战斗后可更换和升级技能。'}</p>
        <p class="dialog-points">剩余 ${state.skillPoints} 点技能</p>
        <div class="slots">${state.slots.map((id, i) => `<button class="slot" type="button" aria-pressed="${selectedSlot === i}" data-slot="${i}">槽 ${i + 1} · ${Rules.skillById[id].name}</button>`).join('')}</div>
        <div class="dialog-list">${Rules.skills.map(skill => {
          const open = Rules.available(state, skill);
          const rank = Rules.rank(state, skill);
          const slot = state.slots.indexOf(skill.id);
          return `<div class="upgrade-row"${open ? '' : ' data-locked'}>${icon(skill.icon)}<div><strong>${skill.name} <span class="level">${open ? `Lv. ${rank}` : `Lv. ${skill.level} 解锁`}</span></strong><small>${Rules.describe(state, skill)}</small></div>
            <div class="upgrade-actions">${open ? `<button class="quiet-button" type="button" aria-label="升级${skill.name}" data-upgrade="${skill.id}"${!camp || !state.skillPoints || rank === Rules.maxRank ? ' disabled' : ''}>${rank === Rules.maxRank ? '满级' : '升级'}</button>
            <button class="quiet-button" type="button" aria-label="装备${skill.name}到技能槽 ${selectedSlot + 1}" data-equip="${skill.id}"${!camp || slot === selectedSlot ? ' disabled' : ''}>${slot === selectedSlot ? '已装备' : slot >= 0 ? '交换槽位' : '装备'}</button>` : icon('lock')}</div></div>`;
        }).join('')}</div>`;
    } else if (dialogKind === 'reset') {
      $('dialog-title').textContent = '重开冒险';
      dialogBody.innerHTML = '<p class="dialog-description">重开将清除当前浏览器里的角色、加点与战斗进度。</p><div class="reset-actions"><button class="quiet-button" type="button" data-back>返回</button><button class="primary-button" type="button" data-reset>确认重开</button></div>';
    } else {
      $('dialog-title').textContent = '玩法说明';
      dialogBody.innerHTML = `
        <ol class="help-list">
          <li>用普攻、两个已装备技能或防御行动，之后敌人会按预告出招。电脑可用 1、2、3、4，手机直接点按钮。</li>
          <li>防御减伤 65%，并在敌人攻击前回复 8% 最大生命。技能用过后需等待相应回合才能再次使用。</li>
          <li>每次升级获得 3 点属性和 1 点技能。Lv. 4 进化为赤羽战鸡，Lv. 8 进化为灭霸鸡。开战前或战后可加点和配置技能。</li>
          <li>每章击败两个敌人即可解锁下一章。败退后可以重试，重打已通关的关卡也能获得经验。</li>
        </ol><div class="reset-actions"><button class="quiet-button" type="button" data-show-reset>重开冒险</button></div>`;
    }
    paintIcons(dialogBody);
  }

  function openDialog(kind) {
    if (animating) return;
    dialogKind = kind;
    selectedSlot = 0;
    renderDialog();
    dialog.showModal();
    $('dialog-close').focus();
  }

  $('actions').addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (button) act(button.dataset.action);
  });
  $('chapter-list').addEventListener('click', event => {
    const button = event.target.closest('[data-chapter]');
    if (animating || !button || !Rules.selectChapter(state, Number(button.dataset.chapter))) return;
    save();
    render();
    $('adventure').focus({ preventScroll: true });
    $('adventure').scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  $('continue-button').addEventListener('click', () => {
    if (animating || !Rules.advance(state)) return;
    save();
    render('basic');
  });
  $('retreat-button').addEventListener('click', () => {
    if (animating || !Rules.retreat(state)) return;
    save();
    render('basic');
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
  $('dialog-close').addEventListener('click', () => dialog.close());
  dialogBody.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { stat, equip, upgrade, slot, showReset, back, reset } = button.dataset;
    if (reset !== undefined) {
      const sound = state.sound;
      state = Rules.fresh();
      state.sound = sound;
      dialog.close();
      save();
      render();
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
    if (dialog.open || event.repeat || event.ctrlKey || event.altKey || event.metaKey || !/^[1-4]$/.test(event.key)) return;
    const buttons = $('actions').querySelectorAll('button');
    const button = buttons[Number(event.key) - 1];
    if (button && !button.disabled) {
      event.preventDefault();
      act(button.dataset.action);
    }
  });

  paintIcons();
  renderSound();
  render();
  save();
})();
