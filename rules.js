'use strict';

const Rules = (() => {
  const forms = ['见习小鸡', '赤羽战鸡', '灭霸鸡'];
  const stats = [
    { id: 'hp', name: '生命', icon: 'heart', bonus: 14, hint: '提高最大生命值' },
    { id: 'attack', name: '攻击', icon: 'swords', bonus: 3, hint: '提高普攻和伤害技能的威力' },
    { id: 'defense', name: '防御', icon: 'shield', bonus: 2, hint: '降低受到的伤害' },
    { id: 'crit', name: '暴击', icon: 'bolt', bonus: 3, hint: '提高造成 1.5 倍伤害的概率' },
  ];

  const chapters = [
    { label: '第一章', name: '静风草原', field: '草地遭遇战', icon: 'grass', level: 1,
      story: '风车停了，村里的星火也不见了。小鸡循着草地上的脚印，迈出了第一步。',
      foes: [
        { name: '露珠史莱姆', hp: 61, attack: 15, defense: 3, xp: 46, heavy: '黏液弹' },
        { name: '荆刺团长', hp: 107, attack: 20, defense: 5, xp: 66, heavy: '荆刺冲撞' },
      ] },
    { label: '第二章', name: '低语森林', field: '林间遭遇战', icon: 'tree', level: 3,
      story: '失踪的星火在林里闪了一下。古树守卫拦在小径尽头，胸口缠着一缕魔王的影子。',
      foes: [
        { name: '苔影孢子', hp: 148, attack: 24, defense: 6, xp: 87, heavy: '毒雾喷发' },
        { name: '古树守卫', hp: 212, attack: 31, defense: 9, xp: 100, heavy: '树根横扫' },
      ] },
    { label: '第三章', name: '霜脊高地', field: '雪原遭遇战', icon: 'snow', level: 5,
      story: '雪线之上埋着先代战鸡的铠甲。小鸡拾起它，在冰面上看到了自己的新模样。',
      foes: [
        { name: '碎冰灵', hp: 245, attack: 35, defense: 10, xp: 120, heavy: '冰棱齐射' },
        { name: '霜角巨兽', hp: 322, attack: 42, defense: 13, xp: 133, heavy: '冰崖震击' },
      ] },
    { label: '第四章', name: '熔火裂谷', field: '裂谷遭遇战', icon: 'flame', level: 7,
      story: '裂谷深处的炉火唤醒了铠甲。羽翼长成能撑开石门的臂膀，小鸡终于明白星火为何选中了自己。',
      foes: [
        { name: '熔岩火种', hp: 365, attack: 46, defense: 14, xp: 155, heavy: '熔火飞溅' },
        { name: '灰烬执刑官', hp: 436, attack: 54, defense: 17, xp: 174, heavy: '炉心破碎' },
      ] },
    { label: '第五章', name: '黯影王座', field: '王座决战', icon: 'crown', level: 9,
      story: '魔王把星火锁在王座下面。灭霸鸡踏进大殿，身后的长影一路铺到村口。',
      ending: '魔王倒下了。灭霸鸡衔着星火回到村子，静风草原的风车终于再一次转动。',
      foes: [
        { name: '黯羽哨兵', hp: 495, attack: 59, defense: 18, xp: 192, heavy: '夜幕突袭' },
        { name: '黯影魔王', hp: 710, attack: 72, defense: 20, xp: 230, heavy: '黯星坠落', final: true },
      ] },
  ];

  const skills = [
    { id: 'peck', name: '疾风啄击', level: 1, icon: 'claw', tone: 'gold', power: 1.65, cooldown: 1 },
    { id: 'shell', name: '蛋壳护体', level: 1, icon: 'shield', tone: 'blue', power: 0, cooldown: 2, guard: .74, heal: .13 },
    { id: 'charge', name: '铁羽冲锋', level: 2, icon: 'wind', tone: 'blue', power: 2.0, cooldown: 2, guard: .29 },
    { id: 'ember', name: '烈焰羽刃', level: 3, icon: 'flame', tone: 'gold', power: 2.1, cooldown: 2, burn: .23 },
    { id: 'frost', name: '寒霜战吼', level: 4, icon: 'snow', tone: 'blue', power: 2.45, cooldown: 3, guard: .58 },
    { id: 'storm', name: '奔雷连爪', level: 5, icon: 'bolt', tone: 'gold', power: 2.85, cooldown: 2 },
    { id: 'drain', name: '星羽回旋', level: 6, icon: 'star', tone: 'violet', power: 3.1, cooldown: 2, heal: .22 },
    { id: 'meteor', name: '焚天陨羽', level: 7, icon: 'flame', tone: 'gold', power: 3.55, cooldown: 3, burn: .42 },
    { id: 'gravity', name: '重力战锤', level: 8, icon: 'orb', tone: 'violet', power: 4.05, cooldown: 3, guard: .64 },
    { id: 'nova', name: '万星破晓', level: 9, icon: 'star', tone: 'gold', power: 4.65, cooldown: 3, heal: .23 },
  ];
  const skillById = Object.fromEntries(skills.map(skill => [skill.id, skill]));
  const maxLevel = 15;
  const maxRank = 5;
  const xpNeeded = level => 40 + (level - 1) * 20;
  const form = level => level >= 8 ? 2 : level >= 4 ? 1 : 0;
  const encounter = state => chapters[state.zone].foes[state.stage];
  const available = (state, skill) => state.level >= skill.level;
  const rank = (state, skill) => state.ranks[skill.id] || 1;
  const power = (state, skill) => skill.power && skill.power + (rank(state, skill) - 1) * .23;
  const healRate = (state, skill) => skill.heal ? skill.heal + (rank(state, skill) - 1) * .025 : 0;
  const guardRate = (state, skill) => skill.guard ? Math.min(.89, skill.guard + (rank(state, skill) - 1) * .03) : 0;
  const burnRate = (state, skill) => skill.burn ? skill.burn + (rank(state, skill) - 1) * .04 : 0;
  const atCamp = state => state.battle.result !== 'active' || state.battle.turn === 1;
  const percent = value => Math.round(value * 100);

  function totals(state) {
    const growth = state.level - 1;
    const evolution = form(state.level);
    return {
      hp: 82 + growth * 10 + evolution * 16 + state.attributes.hp * 14,
      attack: 15 + growth * 4 + evolution * 6 + state.attributes.attack * 3,
      defense: 4 + growth * 2 + evolution * 3 + state.attributes.defense * 2,
      crit: Math.min(70, 7 + growth + state.attributes.crit * 3),
    };
  }

  function log(state, message, tone = '') {
    state.log.unshift({ message, tone });
    state.log.length = Math.min(state.log.length, 28);
  }

  function start(state, zone, stage) {
    state.zone = zone;
    state.stage = stage;
    state.battle = { hp: totals(state).hp, enemyHp: encounter(state).hp, turn: 1, cooldowns: {}, burn: 0, result: 'active' };
    log(state, `${encounter(state).name}出现了。`, 'warn');
  }

  function fresh() {
    const state = {
      version: 1, level: 1, xp: 0, statPoints: 0, skillPoints: 0,
      attributes: { hp: 0, attack: 0, defense: 0, crit: 0 }, ranks: {},
      slots: ['peck', 'shell'], clears: chapters.map(() => 0),
      zone: 0, stage: 0, battle: null, sound: false, log: [],
    };
    log(state, '小鸡带着疾风啄击和蛋壳护体，离开了村庄。');
    start(state, 0, 0);
    return state;
  }

  function unlockedChapter(state, index) {
    return index === 0 || state.clears[index - 1] === chapters[index - 1].foes.length;
  }

  function selectChapter(state, index) {
    if (!atCamp(state) || !unlockedChapter(state, index) || index === state.zone) return false;
    const length = chapters[index].foes.length;
    const stage = state.clears[index] === length ? 0 : state.clears[index];
    start(state, index, stage);
    return true;
  }

  function advance(state) {
    const { result } = state.battle;
    if (result === 'lost') start(state, state.zone, state.stage);
    else if (result === 'won' && state.stage + 1 < chapters[state.zone].foes.length) start(state, state.zone, state.stage + 1);
    else if (result === 'won' && state.zone + 1 < chapters.length) {
      const zone = state.zone + 1;
      start(state, zone, state.clears[zone] % chapters[zone].foes.length);
    } else if (result === 'won') start(state, state.zone, 0);
    else return false;
    return true;
  }

  function retreat(state) {
    if (atCamp(state)) return false;
    state.battle.result = 'lost';
    log(state, '小鸡撤回营地，准备再战。', 'warn');
    return true;
  }

  function spendStat(state, stat) {
    if (!atCamp(state) || state.statPoints < 1 || !stats.some(item => item.id === stat)) return false;
    state.statPoints--;
    state.attributes[stat]++;
    if (stat === 'hp' && state.battle.result === 'active') state.battle.hp = totals(state).hp;
    return true;
  }

  function equip(state, id, slot) {
    const skill = skillById[id];
    if (!atCamp(state) || !skill || !available(state, skill) || ![0, 1].includes(slot) || state.slots[slot] === id) return false;
    const other = state.slots.indexOf(id);
    if (other !== -1) state.slots[other] = state.slots[slot];
    state.slots[slot] = id;
    return true;
  }

  function upgrade(state, id) {
    const skill = skillById[id];
    if (!atCamp(state) || !skill || !available(state, skill) || state.skillPoints < 1 || rank(state, skill) >= maxRank) return false;
    state.ranks[id] = rank(state, skill) + 1;
    state.skillPoints--;
    return true;
  }

  function describe(state, skill) {
    const parts = [];
    if (skill.power) parts.push(`${power(state, skill).toFixed(2)} 倍攻击`);
    if (skill.heal) parts.push(`回复 ${percent(healRate(state, skill))}% 生命`);
    if (skill.guard) parts.push(`本回合减伤 ${percent(guardRate(state, skill))}%`);
    if (skill.burn) parts.push(`灼烧 2 回合，每回合 ${percent(burnRate(state, skill))}% 攻击`);
    parts.push(`冷却 ${skill.cooldown} 回合`);
    return parts.join(' · ');
  }

  function intent(state) {
    const { turn, enemyHp } = state.battle;
    const enemy = encounter(state);
    const enraged = enemy.final && enemyHp <= enemy.hp / 2;
    const heavy = enraged ? turn % 2 === 0 : turn % 3 === 0;
    const scale = heavy ? (enraged ? 1.95 : 1.7) : (enraged ? 1.15 : 1);
    const name = heavy ? (enraged ? '王座崩裂' : enemy.heavy) : (enraged ? '狂暴爪击' : '普通攻击');
    return { name, damage: Math.max(3, Math.round(enemy.attack * scale - totals(state).defense)), heavy, enraged };
  }

  function award(state) {
    const { zone, stage } = state;
    const alreadyCleared = state.clears[zone] > stage;
    const enemy = encounter(state);
    if (!alreadyCleared) state.clears[zone] = stage + 1;
    const xp = alreadyCleared ? Math.ceil(enemy.xp * .4) : enemy.xp;
    if (state.level < maxLevel) {
      state.xp += xp;
      log(state, `战斗胜利，获得 ${xp} 经验。`, 'good');
    } else {
      log(state, '战斗胜利。', 'good');
    }
    const oldLevel = state.level;
    while (state.level < maxLevel && state.xp >= xpNeeded(state.level)) {
      state.xp -= xpNeeded(state.level);
      state.level++;
      state.statPoints += 3;
      state.skillPoints++;
    }
    if (state.level === maxLevel) state.xp = 0;
    if (state.level > oldLevel) {
      log(state, `升至 Lv. ${state.level}，获得 ${(state.level - oldLevel) * 3} 属性点和 ${state.level - oldLevel} 技能点。`, 'good');
      if (form(oldLevel) !== form(state.level)) log(state, `进化为${forms[form(state.level)]}！`, 'good');
      const unlocked = skills.filter(skill => skill.level > oldLevel && skill.level <= state.level);
      if (unlocked.length) log(state, `解锁${unlocked.map(skill => skill.name).join('、')}。`, 'good');
    }
    if (enemy.final) log(state, chapters[zone].ending, 'good');
    else if (!alreadyCleared && stage === chapters[zone].foes.length - 1) log(state, `《${chapters[zone + 1].name}》已解锁。`, 'good');
  }

  function turn(state, action, random = Math.random) {
    const battle = state.battle;
    const skill = skillById[action];
    if (battle.result !== 'active') return null;
    if (action !== 'basic' && action !== 'guard' && (!skill || !state.slots.includes(action) || battle.cooldowns[action] > 0)) return null;
    const player = totals(state);
    const enemy = encounter(state);
    const forecast = intent(state);
    const attackPower = action === 'basic' ? 1 : skill ? power(state, skill) : 0;
    const shield = action === 'guard' ? .65 : skill ? guardRate(state, skill) : 0;
    const healing = action === 'guard' ? .08 : skill ? healRate(state, skill) : 0;
    let damage = 0;
    let received = 0;
    let recovered = 0;
    if (attackPower) {
      const critical = random() * 100 < player.crit;
      damage = Math.max(1, Math.round((player.attack * attackPower - enemy.defense) * (critical ? 1.5 : 1)));
      battle.enemyHp = Math.max(0, battle.enemyHp - damage);
      const name = skill ? skill.name : '普通攻击';
      log(state, `${name}${critical ? '暴击' : '命中'}，造成 ${damage} 伤害。`, 'good');
    }
    if (healing) {
      recovered = Math.min(player.hp - battle.hp, Math.round(player.hp * healing));
      battle.hp += recovered;
    }
    if (shield || recovered) {
      const effects = [];
      if (shield) effects.push(`减伤 ${percent(shield)}%`);
      if (recovered) effects.push(`回复 ${recovered} 生命`);
      log(state, `${skill ? skill.name : '防御'}生效，${effects.join('，')}。`, 'good');
    }
    if (battle.burn > 0 && battle.enemyHp > 0) {
      battle.enemyHp = Math.max(0, battle.enemyHp - battle.burnDamage);
      battle.burn--;
      log(state, `${enemy.name}受到 ${battle.burnDamage} 灼烧伤害。`, 'good');
    }
    if (skill?.burn) {
      battle.burn = 2;
      battle.burnDamage = Math.round(player.attack * burnRate(state, skill));
    }
    if (battle.enemyHp === 0) {
      battle.result = 'won';
      award(state);
    } else {
      received = Math.max(1, Math.round(forecast.damage * (1 - shield)));
      battle.hp = Math.max(0, battle.hp - received);
      log(state, `${enemy.name}使用${forecast.name}，小鸡受到 ${received} 伤害。`, forecast.heavy ? 'warn' : '');
      if (battle.hp === 0) {
        battle.result = 'lost';
        log(state, '小鸡退回营地，可以调整加点与技能后再战。', 'warn');
      }
    }
    for (const id of state.slots) battle.cooldowns[id] = Math.max(0, (battle.cooldowns[id] || 0) - 1);
    if (skill) battle.cooldowns[skill.id] = skill.cooldown;
    battle.turn++;
    return { damage, received, recovered, icon: skill?.icon || (action === 'guard' ? 'shield' : 'claw') };
  }

  function valid(state) {
    return state?.version === 1 && Number.isInteger(state.level) && state.level >= 1 && state.level <= maxLevel
      && state.attributes && stats.every(stat => Number.isInteger(state.attributes[stat.id]))
      && state.ranks && state.slots?.length === 2 && state.slots[0] !== state.slots[1]
      && state.slots.every(id => skillById[id] && available(state, skillById[id]))
      && Array.isArray(state.clears) && state.clears.length === chapters.length
      && Array.isArray(state.log) && chapters[state.zone]?.foes[state.stage]
      && state.battle && ['active', 'won', 'lost'].includes(state.battle.result)
      && Number.isFinite(state.battle.hp) && Number.isFinite(state.battle.enemyHp)
      && state.battle.cooldowns;
  }

  return { forms, stats, chapters, skills, skillById, maxLevel, maxRank, xpNeeded, form, encounter, available, rank,
    atCamp, totals, fresh, unlockedChapter, selectChapter, advance, retreat, spendStat, equip, upgrade, describe, intent, turn, valid };
})();
