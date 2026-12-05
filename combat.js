'use strict';

const Combat = (() => {
  const height = 284;
  const ground = 242;
  const stepTime = 1 / 60;
  const walkSpeed = 186;
  const dashCooldown = 1.3;
  const swordSwing = { duration: .27, hitTime: .16 };
  const skillCast = { duration: .37, hitTime: .16 };
  const firstReinforcementDelay = 5;
  const reinforcementInterval = 8;
  const reinforcementOffsets = [-28, 28];
  const maxReinforcements = 4;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const remaining = (value, dt) => Math.max(0, value - dt);
  const ledges = [
    [[244, 126, 198], [478, 128, 178], [903, 143, 194]],
    [[198, 110, 192], [390, 142, 168], [690, 114, 193], [1083, 106, 180]],
    [[312, 151, 188], [539, 98, 169], [848, 125, 187], [1126, 150, 180]],
  ];
  const enemyFormations = [
    { groups: [[243, 290, 339], [685, 735]], leaderX: 1115 },
    { groups: [[255, 304, 355], [730, 781]], leaderX: 1160 },
    { groups: [[225, 274, 325], [791, 840, 891]], leaderX: 1300 },
  ];
  const localFoes = [
    [['苔点史莱姆', 'slime'], ['山雀', 'fly']],
    [['幼藤怪', 'slime'], ['林间孢子', 'spit']],
    [['冰壳虫', 'slime'], ['霜羽灵', 'fly']],
    [['小火种', 'spit'], ['赤岩虫', 'slime']],
    [['黯羽雏鸟', 'fly'], ['王座守卫', 'spit']],
    [['浅滩泥团', 'slime'], ['芦苇水灵', 'spit']],
    [['石皮虫', 'slime'], ['矿灯灵', 'fly']],
    [['徐州步兵', 'slime'], ['徐州弓兵', 'spit']],
    [['月影幼灵', 'fly'], ['镜厅小怪', 'spit']],
    [['雪山霜灵', 'slime'], ['冰晶飞灵', 'fly']],
  ];
  const attacks = {
    basic: { front: 67, back: 20, vertical: 57, single: true },
    peck: { front: 112, back: 20, vertical: 62, single: true },
    charge: { front: 112, back: 21, vertical: 63 },
    ember: { front: 120, back: 20, vertical: 72 },
    frost: { front: 116, back: 33, vertical: 73 },
    storm: { front: 126, back: 22, vertical: 83 },
    drain: { front: 106, back: 106, vertical: 73 },
    meteor: { front: 129, back: 27, vertical: 85 },
    gravity: { front: 116, back: 34, vertical: 76 },
    nova: { front: 130, back: 130, vertical: 84 },
    arrows: { front: 189, back: 34, vertical: 110 },
  };
  const targetSkills = new Set(['storm', 'meteor', 'gravity', 'arrows']);
  const effectDurations = { peck: .27, shell: .36, charge: .34, ember: .46, frost: .45, storm: .36,
    drain: .47, meteor: .52, gravity: .46, nova: .53, arrows: .53 };

  // Phase 1 is contact, with the windup and follow-through on either side.
  function attackPhase(attack) {
    const { duration, hitTime } = attack.id === 'basic' ? swordSwing : skillCast;
    return attack.time >= hitTime ? clamp((duration - attack.time) / (duration - hitTime), 0, 1) : clamp(2 - attack.time / hitTime, 1, 2);
  }

  function enemyAttackPhase(enemy) {
    const { phase, plan, timer } = enemy;
    if (!plan) return null;
    if (phase === 'windup') return clamp(1 - timer / plan.windup, 0, 1);
    if (phase === 'recover') return clamp(2 - timer / plan.recovery, 1, 2);
    return null;
  }

  const enemyData = (state, enemy) => enemy.species || Rules.encounter(state);
  const enemyHp = (state, enemy) => enemy.leader ? state.battle.enemyHp : enemy.hp;
  const alive = (state, enemy) => enemyHp(state, enemy) > 0 && (!enemy.reinforcement || state.battle.enemyHp > 0);

  function makeEnemy(id, x, species) {
    return { id, leader: !species, x, y: species?.kind === 'fly' ? ground - 31 : ground,
      species, hp: species?.hp, face: -1, phase: 'idle', timer: 0, attacks: 0, plan: null, hurt: 0, enraged: false, engaged: false };
  }

  function makeMinion(state, x, index, reinforcement = false) {
    const leader = Rules.encounter(state);
    const art = Rules.routes[state.zone].art;
    const variants = localFoes[art];
    const [name, kind] = variants[(state.stage + index) % variants.length];
    const baseHp = 8 + leader.hp * (kind === 'spit' ? .14 : .19);
    const species = { name, kind, sprite: art === 7 ? 'soldier' : '', hp: Math.round(baseHp * (reinforcement ? .7 : 1)),
      attack: Math.max(7, Math.round(leader.attack * (reinforcement ? .45 : .53))), defense: Math.floor(leader.defense * .44) };
    return makeEnemy(`${reinforcement ? 'reinforcement' : 'mob'}-${index}`, x, species);
  }

  function spawnEnemies(state, formation) {
    const enemies = [];
    for (const [group, positions] of formation.groups.entries()) {
      for (const x of positions) {
        const enemy = makeMinion(state, x, enemies.length);
        enemy.group = group;
        enemies.push(enemy);
      }
    }
    enemies.push(makeEnemy('leader', formation.leaderX));
    return enemies;
  }

  function fieldFor(state) {
    const battle = state.battle;
    const saved = battle.field;
    const formation = enemyFormations[state.stage];
    if (saved?.format === 2 && Number.isFinite(saved.player?.x) && Array.isArray(saved.enemies) && saved.enemies.some(enemy => enemy.leader)
      && (battle.started || battle.result !== 'active' || saved.enemies.some(enemy => enemy.group !== undefined))
      && Array.isArray(saved.platforms) && Array.isArray(saved.shots) && Array.isArray(saved.effects) && saved.cooldowns) return saved;
    if (saved?.format === 1 && (battle.started || battle.result !== 'active') && Number.isFinite(saved.player?.x)
      && Number.isFinite(saved.enemy?.x) && Array.isArray(saved.shots)) {
      const { enemy, engaged, burn, shots, ...previous } = saved;
      const leader = { ...enemy, id: 'leader', leader: true, engaged, burn };
      battle.field = { ...previous, format: 2, enemies: [leader], effects: [],
        shots: shots.map(shot => ({ ...shot, source: leader.id })) };
      return battle.field;
    }
    const layout = (state.zone + state.stage) % ledges.length;
    battle.field = {
      format: 2, width: 1320 + state.stage * 96, platforms: ledges[layout], elapsed: 0,
      player: { x: 72, y: ground, vy: 0, face: 1, grounded: true, moving: false, guard: false, ward: 0,
        wardRate: 0, dash: 0, dashCooldown: 0, hurt: 0, attack: null },
      enemies: battle.result === 'active' ? spawnEnemies(state, formation) : [makeEnemy('leader', formation.leaderX)],
      shots: [], effects: [], cooldowns: {}, lastAction: null, featherReady: false,
    };
    return battle.field;
  }

  function focusEnemy(state) {
    const { player, enemies } = fieldFor(state);
    let closest = null;
    for (const enemy of enemies) {
      if (alive(state, enemy) && (!closest || Math.abs(enemy.x - player.x) < Math.abs(closest.x - player.x))) closest = enemy;
    }
    return closest || enemies.at(-1);
  }

  function enemyCount(state) {
    const { enemies } = fieldFor(state);
    return enemies.reduce((count, enemy) => count + Number(alive(state, enemy)), 0);
  }

  function movePlayer(field, input, dt) {
    const { player } = field;
    const moving = input.move || 0;
    if (moving && !player.dash && !player.attack) player.face = Math.sign(moving);
    if (input.dash && player.dashCooldown === 0 && !player.attack) {
      player.dash = .2;
      player.dashCooldown = dashCooldown;
    }
    player.guard = !!input.guard && !player.dash;
    if (input.jump && player.grounded && !player.dash) {
      player.vy = -401;
      player.grounded = false;
    }
    const charge = player.attack?.id === 'charge' && !player.attack.hit;
    let speed = moving * walkSpeed * (player.guard ? .43 : player.attack ? .65 : 1);
    if (charge) speed = player.attack.face * 325;
    if (player.dash) speed = player.face * 470;
    player.x = clamp(player.x + speed * dt, 22, field.width - 22);
    player.moving = speed !== 0;

    const before = player.y;
    player.vy += 1080 * dt;
    player.y += player.vy * dt;
    player.grounded = false;
    if (player.vy >= 0) {
      let floor = ground;
      for (const [x, width, y] of field.platforms) {
        if (player.x > x && player.x < x + width && before <= y && player.y >= y) floor = Math.min(floor, y);
      }
      if (player.y >= floor) {
        player.y = floor;
        player.vy = 0;
        player.grounded = true;
      }
    }
  }

  function addEffect(field, id, kind, x, y, face = 1, size) {
    const duration = kind === 'impact' ? .24 : kind === 'heal' ? .56 : kind === 'boss' ? .5 : effectDurations[id] || .43;
    field.effects.push({ id, kind, x, y, face, size, duration, time: duration });
  }

  function hitEnemy(state, field, target, damage, label, effect) {
    const hp = enemyHp(state, target);
    if (hp <= 0) return;
    const dealt = Math.min(hp, damage);
    if (target.leader) state.battle.enemyHp -= dealt;
    else target.hp -= dealt;
    target.hurt = .15;
    if (effect) addEffect(field, effect, 'impact', target.x, target.y - 19);
    const name = enemyData(state, target).name;
    Rules.log(state, `${label}对${name}造成 ${dealt} 伤害。`, 'good');
    if (!target.leader && target.hp === 0) Rules.log(state, `击败${name}。`, 'good');
  }

  function startAttack(state, field, input) {
    const { player } = field;
    if (player.attack || player.dash || player.guard) return;
    const requested = input.attacks.find(id => {
      const skill = Rules.skillById[id];
      return !field.cooldowns[id] && (id === 'basic' || skill && (skill.special ? Rules.available(state, skill) : state.slots.includes(id)));
    });
    if (!requested) return;
    const skill = Rules.skillById[requested];
    field.cooldowns[requested] = skill ? Rules.cooldown(skill) : .44;
    field.lastAction = requested;
    player.attack = { id: requested, face: player.face, time: skill ? skillCast.duration : swordSwing.duration, hit: false };
  }

  function attackTargets(state, field, attack) {
    const shape = attacks[attack.id];
    if (!shape) return [];
    const { player } = field;
    return field.enemies.filter(enemy => {
      const forward = (enemy.x - player.x) * attack.face;
      const reach = shape.front + (enemyData(state, enemy).elite ? 10 : 0);
      return alive(state, enemy) && forward >= -shape.back && forward <= reach && Math.abs(enemy.y - player.y) <= shape.vertical;
    }).sort((left, right) => Math.abs(left.x - player.x) - Math.abs(right.x - player.x));
  }

  function aimPoint(field, attack, target) {
    const { player } = field;
    const distance = attack.id === 'arrows' ? 122 : 89;
    return target ? { x: target.x, y: target.y } : { x: clamp(player.x + attack.face * distance, 20, field.width - 20), y: player.y };
  }

  function skillAim(state, field) {
    const attack = field.player.attack;
    if (!attack || attack.hit || !targetSkills.has(attack.id)) return null;
    return aimPoint(field, attack, attackTargets(state, field, attack)[0]);
  }

  function strike(state, field, attack, totals, random) {
    const { player } = field;
    const skill = Rules.skillById[attack.id];
    const name = skill?.name || '普通攻击';
    const targets = attackTargets(state, field, attack);
    if (skill && targetSkills.has(skill.id)) {
      const points = (skill.id === 'storm' || skill.id === 'arrows') && targets.length ? targets.map(target => aimPoint(field, attack, target))
        : [aimPoint(field, attack, targets[0])];
      for (const point of points) addEffect(field, skill.id, 'land', point.x, point.y, attack.face);
    } else if (skill) addEffect(field, skill.id, 'cast', player.x, player.y, attack.face);
    if (skill?.heal) {
      const recovered = Math.min(totals.hp - state.battle.hp, Math.round(totals.hp * Rules.healRate(state, skill)));
      state.battle.hp += recovered;
      if (recovered) {
        addEffect(field, skill.id, 'heal', player.x, player.y - 20);
        Rules.log(state, `${name}回复 ${recovered} 生命。`, 'good');
      }
    }
    if (skill?.guard) {
      player.ward = .9;
      player.wardRate = Rules.guardRate(state, skill);
      player.wardId = attack.id;
    }
    if (!targets.length) return;
    const shape = attacks[attack.id];
    const critical = random() * 100 < totals.crit;
    const armor = Rules.armor(state);
    const power = totals.attack * (skill ? Rules.power(state, skill) : 1);
    for (const enemy of shape.single ? targets.slice(0, 1) : targets) {
      const data = enemyData(state, enemy);
      const boosted = field.featherReady && armor?.riposte;
      let multiplier = critical ? 1.5 : 1;
      if (data.shell && enemy.phase === 'windup') multiplier *= .45;
      if (data.shell && enemy.phase === 'recover') multiplier *= 1.6;
      if (enemy.plan?.kind === 'guard' && enemy.phase !== 'idle') multiplier *= .68;
      if (boosted) {
        multiplier *= 1 + armor.riposte;
        field.featherReady = false;
      }
      const damage = Math.max(1, Math.round((power - data.defense) * multiplier));
      hitEnemy(state, field, enemy, damage, `${name}${critical ? '暴击，' : '命中，'}${boosted ? '轻羽蓄势，' : ''}`, attack.id);
      if (skill?.burn && alive(state, enemy)) {
        enemy.burn = { ticks: 2, timer: .7, damage: Math.max(1, Math.round(totals.attack * Rules.burnRate(state, skill))) };
      }
    }
  }

  function specialBossPlan(foe, unit) {
    const turn = unit.attacks % 3;
    if (foe.boss === 'engine') {
      if (turn === 1 || (unit.enraged && turn === 2)) {
        return { name: '震地炮阵', kind: 'zone', visual: 'engineBlast', reach: 290, radius: unit.enraged ? 69 : 54,
          windup: 1.02, recovery: .88, strength: 1.65, heavy: true };
      }
      if (turn === 2) {
        return { name: '熔核冲击', kind: 'shot', visual: 'engineBlast', reach: 285, windup: .75, recovery: .7, strength: 1.38, heavy: true };
      }
      return { name: '齿轮横扫', kind: 'rush', visual: 'engineSweep', reach: 127, windup: .68, recovery: .73, strength: 1.14, heavy: true };
    }
    if (foe.boss === 'queen') {
      if (turn === 1 || (unit.enraged && turn === 0)) {
        return { name: unit.enraged ? '凛冬尖塔' : '冰晶天降', kind: 'zone', visual: 'queenFall', reach: 278,
          radius: unit.enraged ? 67 : 50, windup: .95, recovery: .84, strength: 1.58, heavy: true };
      }
      if (turn === 2) {
        return { name: '寒霜横流', kind: 'rush', visual: 'queenWave', reach: 142, windup: .7, recovery: .75, strength: 1.36, heavy: true };
      }
      return { name: '飞雪冰矛', kind: 'shot', visual: 'queenWave', reach: 225, windup: .64, recovery: .78, strength: 1.05 };
    }
    return null;
  }

  function attackPlan(state, field, unit) {
    const enemy = enemyData(state, unit);
    if (enemy.kind === 'spit') return { name: enemy.sprite === 'soldier' ? '放箭' : '喷吐', kind: 'shot', reach: 151, windup: .67, recovery: 1.24, strength: 1 };
    if (enemy.kind === 'fly') return { name: '俯冲', kind: 'rush', reach: 86, windup: .56, recovery: .92, strength: 1 };
    if (enemy.kind === 'slime') return { name: '扑咬', kind: 'melee', reach: 54, windup: .56, recovery: .91, strength: 1 };
    const scripted = specialBossPlan(enemy, unit);
    if (scripted) return scripted;
    const enraged = enemy.final && enemyHp(state, unit) <= enemy.hp / 2;
    const copied = Rules.skillById[field.lastAction];
    if (enraged && field.lastAction) {
      if (field.lastAction === 'guard' || (copied && !copied.power)) {
        return { name: `模仿·${copied?.name || '防御'}`, kind: 'guard', reach: 240, windup: .5, recovery: .7 };
      }
      if (copied) {
        return { name: `模仿·${copied.name}`, kind: 'shot', visual: 'raccoon', reach: 330, windup: .68, recovery: .62,
          strength: Math.min(1.85, 1.15 + Rules.power(state, copied) * .17), heavy: true };
      }
      return { name: '模仿·普通攻击', kind: 'melee', reach: 77, windup: .5, recovery: .62, strength: 1.08 };
    }
    if (enemy.shell) return { name: enemy.heavy, kind: 'rush', reach: 148, windup: .9, recovery: 1.22, strength: 1.65, heavy: true };
    if (unit.attacks % 3 === 2) {
      const kind = (enemy.elite || state.zone % 2 === 0) ? 'shot' : 'rush';
      return { name: enemy.heavy, kind, reach: kind === 'shot' ? 288 : 135, windup: .75, recovery: .8,
        strength: enemy.elite ? 1.72 : 1.58, heavy: true, visual: enemy.final ? 'raccoonTail' : undefined };
    }
    return { name: '挥击', kind: 'melee', reach: enemy.elite ? 82 : 64, windup: enemy.elite ? .52 : .58, recovery: .7, strength: 1 };
  }

  function hurtPlayer(state, field, attacker, plan, totals, random) {
    const player = field.player;
    if (player.hurt || state.battle.hp <= 0) return;
    const enemy = enemyData(state, attacker);
    const armor = Rules.armor(state);
    if (player.dash || totals.dodge > 0 && random() * 100 < totals.dodge) {
      if (armor?.riposte) field.featherReady = true;
      Rules.log(state, `闪避了${enemy.name}的${plan.name}。${armor?.riposte ? '轻羽披风已蓄势。' : ''}`, 'good');
      return;
    }
    const shield = Math.max(player.guard ? .65 : 0, player.ward ? player.wardRate : 0);
    const attack = enemy.attack * (Rules.isBoss(enemy) ? 1.16 : 1);
    const damage = Math.max(1, Math.round(Math.max(3, attack * plan.strength - totals.defense) * (1 - shield)));
    state.battle.hp = Math.max(0, state.battle.hp - damage);
    player.hurt = .42;
    Rules.log(state, `${plan.name}${shield ? '被挡下，' : '命中，'}小鸡受到 ${damage} 伤害。`, plan.heavy ? 'warn' : '');
    if (armor?.counter && plan.heavy && shield && state.battle.hp > 0 && Math.abs(attacker.x - player.x) < 184) {
      const counter = Math.max(1, Math.round(totals.attack * armor.counter - enemy.defense));
      hitEnemy(state, field, attacker, counter, `${armor.name}反击，`, 'basic');
    }
  }

  function releaseAttack(state, field, enemy, totals, random) {
    const { player } = field;
    const plan = enemy.plan;
    const foe = enemyData(state, enemy);
    if (plan.visual || Rules.isBoss(foe)) {
      const visual = plan.visual || (plan.kind === 'guard' ? 'bossGuard'
        : plan.heavy ? foe.final ? 'raccoon' : 'elite' : 'bossSweep');
      addEffect(field, visual, 'boss',
        plan.mark ?? enemy.x, enemy.y, enemy.face, plan.radius);
    }
    if (plan.kind === 'zone') {
      if (Math.abs(player.x - plan.mark) <= plan.radius && ground - player.y < 48) hurtPlayer(state, field, enemy, plan, totals, random);
      return;
    }
    if (plan.kind === 'shot') {
      const velocity = enemy.leader ? 308 : 222;
      field.shots.push({ x: enemy.x + enemy.face * 24, y: enemy.y - 18, velocity: enemy.face * velocity,
        remaining: 1.2, source: enemy.id, small: !enemy.leader, plan, visual: foe.sprite === 'soldier' && !enemy.leader ? 'arrow' : plan.visual });
      return;
    }
    if (plan.kind === 'guard') return;
    const forward = (player.x - enemy.x) * enemy.face;
    if (plan.kind === 'rush') {
      const before = enemy.x;
      enemy.x = clamp(before + enemy.face * (enemy.leader ? 85 : 43), 27, field.width - 27);
      enemy.rushDistance = enemy.x - before;
    }
    if (forward >= -16 && forward <= plan.reach && Math.abs(enemy.y - player.y) < 36) hurtPlayer(state, field, enemy, plan, totals, random);
  }

  function moveEnemy(state, field, enemy, dt, totals, random) {
    const { player } = field;
    const distance = player.x - enemy.x;
    enemy.moving = false;
    const foe = enemyData(state, enemy);
    const detection = enemy.leader ? 255 : foe.kind === 'spit' ? 222 : 174;
    if (!enemy.engaged && Math.abs(distance) < detection) {
      enemy.engaged = true;
      if (enemy.group !== undefined) {
        for (const member of field.enemies) {
          if (member.group === enemy.group) member.engaged = true;
        }
      }
    }
    if (!enemy.engaged) return;
    if ((foe.final || foe.boss) && !enemy.enraged && state.battle.enemyHp <= foe.hp / 2) {
      enemy.enraged = true;
      const from = enemy.x;
      enemy.x = clamp(enemy.x - (Math.sign(distance) || enemy.face) * 153, 27, field.width - 27);
      enemy.phaseShift = enemy.x - from;
      enemy.phase = 'recover';
      enemy.plan = null;
      enemy.timer = .8;
      const cue = foe.final ? '小浣熊跃开，开始模仿小鸡的动作。' : `${foe.name}进入第二阶段，重击范围扩大了。`;
      addEffect(field, foe.boss === 'queen' ? 'queenWave' : foe.boss === 'engine' ? 'engineSweep' : 'raccoon', 'boss', enemy.x, enemy.y, enemy.face);
      Rules.log(state, cue, 'warn');
      return;
    }
    enemy.timer = remaining(enemy.timer, dt);
    if (enemy.phase === 'windup' && enemy.timer === 0) {
      releaseAttack(state, field, enemy, totals, random);
      enemy.attacks++;
      enemy.phase = 'recover';
      enemy.timer = enemy.plan.recovery;
      return;
    }
    if (enemy.phase === 'recover' && enemy.timer === 0) {
      enemy.phase = 'idle';
      enemy.phaseShift = 0;
      enemy.rushDistance = 0;
    }
    if (enemy.phase !== 'idle') return;

    const plan = attackPlan(state, field, enemy);
    if (distance) enemy.face = Math.sign(distance);
    if (Math.abs(distance) > plan.reach - 7) {
      const speed = foe.kind === 'fly' ? 83 : foe.kind === 'spit' ? 53 : foe.elite ? 87 : 68;
      const next = clamp(enemy.x + enemy.face * speed * dt, 27, field.width - 27);
      enemy.moving = next !== enemy.x;
      enemy.x = next;
      return;
    }
    enemy.plan = plan.kind === 'zone' ? { ...plan, mark: clamp(player.x, 18, field.width - 18) } : plan;
    enemy.phase = 'windup';
    enemy.timer = plan.windup;
  }

  function moveShots(state, field, dt, totals, random) {
    const { player } = field;
    field.shots = field.shots.filter(shot => {
      const previous = shot.x;
      shot.x += shot.velocity * dt;
      shot.remaining -= dt;
      const near = player.x >= Math.min(previous, shot.x) - 16 && player.x <= Math.max(previous, shot.x) + 16;
      if (near && shot.y >= player.y - 43 && shot.y <= player.y + 7) {
        const attacker = field.enemies.find(enemy => enemy.id === shot.source);
        if (attacker && (!attacker.reinforcement || state.battle.enemyHp > 0)) hurtPlayer(state, field, attacker, shot.plan, totals, random);
        return false;
      }
      return shot.remaining > 0 && shot.x > 0 && shot.x < field.width;
    });
  }

  function applyAssists(state, field, dt) {
    for (const enemy of field.enemies) {
      if (!enemy.burn || !alive(state, enemy)) continue;
      enemy.burn.timer -= dt;
      if (enemy.burn.timer <= 0) {
        hitEnemy(state, field, enemy, enemy.burn.damage, '灼烧', 'ember');
        if (--enemy.burn.ticks) enemy.burn.timer = .7;
        else enemy.burn = null;
      }
    }
  }

  function updateReinforcements(state, field, dt) {
    const foe = Rules.encounter(state);
    if (!Rules.isBoss(foe)) return;
    const boss = field.enemies.find(enemy => enemy.leader);
    if (!boss.engaged) return;
    const { battle } = state;
    if (!battle.enemyHp) {
      const reinforcements = field.enemies.filter(enemy => enemy.reinforcement);
      if (!reinforcements.length) return;
      const withdrawn = new Set(reinforcements.map(enemy => enemy.id));
      field.enemies = field.enemies.filter(enemy => !enemy.reinforcement);
      field.shots = field.shots.filter(shot => !withdrawn.has(shot.source));
      if (reinforcements.some(enemy => enemy.hp > 0)) Rules.log(state, `${foe.name}倒下，剩余援军撤退。`, 'good');
      return;
    }
    if (!battle.hp) return;

    const waves = boss.waves ??= { timer: firstReinforcementDelay, nextId: 0 };
    waves.timer = remaining(waves.timer, dt);
    if (waves.timer > 0) return;
    const active = field.enemies.filter(enemy => enemy.reinforcement && enemy.hp > 0).length;
    if (active + reinforcementOffsets.length > maxReinforcements) return;

    field.enemies = field.enemies.filter(enemy => !enemy.reinforcement || enemy.hp > 0 || field.shots.some(shot => shot.source === enemy.id));
    const away = Math.sign(boss.x - field.player.x) || -boss.face;
    const center = clamp(boss.x + away * 122, 68, field.width - 68);
    const wave = [];
    for (const offset of reinforcementOffsets) {
      const enemy = makeMinion(state, center + offset, waves.nextId++, true);
      enemy.reinforcement = true;
      enemy.engaged = true;
      enemy.face = -away;
      enemy.phase = 'recover';
      enemy.timer = .55;
      wave.push(enemy);
      addEffect(field, 'reinforcement', 'boss', enemy.x, ground);
    }
    field.enemies.splice(field.enemies.indexOf(boss), 0, ...wave);
    waves.timer = reinforcementInterval;
    Rules.log(state, `${foe.name}召来援军：${wave.map(enemy => enemy.species.name).join('、')}。`, 'warn');
  }

  function petActor(state, field) {
    if (!Rules.hasLeopard(state)) return null;
    const { player } = field;
    return field.pet || { x: clamp(player.x - player.face * 45, 17, field.width - 17), y: player.y, face: player.face, cooldown: 0 };
  }

  function movePet(state, field, dt) {
    const pet = petActor(state, field);
    if (!pet) return;
    field.pet = pet;
    const { player } = field;
    pet.cooldown = remaining(pet.cooldown, dt);
    if (pet.pounce) {
      const { pounce } = pet;
      pounce.progress = Math.min(1, pounce.progress + dt / .37);
      pet.x = pounce.fromX + (pounce.toX - pounce.fromX) * pounce.progress;
      pet.y = pounce.fromY + (pounce.toY - pounce.fromY) * pounce.progress - Math.sin(pounce.progress * Math.PI) * 27;
      if (pounce.progress >= 1) {
        const victim = field.enemies.find(enemy => enemy.id === pounce.target);
        if (victim && Math.abs(pet.x - victim.x) < 66) hitEnemy(state, field, victim, Rules.leopardDamage(state), '雪豹扑击，', 'frost');
        pet.pounce = null;
        pet.cooldown = 3.35;
      }
      return;
    }
    const desired = clamp(player.x - player.face * 45, 17, field.width - 17);
    pet.x += clamp(desired - pet.x, -235 * dt, 235 * dt);
    pet.y += clamp(player.y - pet.y, -305 * dt, 305 * dt);
    pet.face = player.face;
    const target = focusEnemy(state);
    if (pet.cooldown || !alive(state, target) || Math.abs(target.x - player.x) > 140) return;
    pet.face = Math.sign(target.x - pet.x) || player.face;
    pet.pounce = { target: target.id, fromX: pet.x, fromY: pet.y, toX: target.x, toY: target.y, progress: 0 };
  }

  function advance(state, input, dt = stepTime, random = Math.random) {
    if (!state.battle.started || state.battle.result !== 'active') return;
    const field = fieldFor(state);
    const { player } = field;
    const totals = Rules.totals(state);
    field.elapsed += dt;
    for (const id of Object.keys(field.cooldowns)) field.cooldowns[id] = remaining(field.cooldowns[id], dt);
    player.hurt = remaining(player.hurt, dt);
    player.ward = remaining(player.ward, dt);
    player.dash = remaining(player.dash, dt);
    player.dashCooldown = remaining(player.dashCooldown, dt);
    for (const enemy of field.enemies) enemy.hurt = remaining(enemy.hurt, dt);
    field.effects = field.effects.filter(effect => (effect.time -= dt) > 0);

    movePlayer(field, input, dt);
    if (player.guard) field.lastAction = 'guard';
    startAttack(state, field, input);
    if (player.attack) {
      const attack = player.attack;
      attack.time = remaining(attack.time, dt);
      const hitTime = attack.id === 'basic' ? swordSwing.hitTime : skillCast.hitTime;
      if (!attack.hit && attack.time <= hitTime) {
        attack.hit = true;
        strike(state, field, attack, totals, random);
      }
      if (!attack.time) player.attack = null;
    }
    applyAssists(state, field, dt);
    movePet(state, field, dt);
    for (const enemy of field.enemies) if (alive(state, enemy)) moveEnemy(state, field, enemy, dt, totals, random);
    if (enemyCount(state)) moveShots(state, field, dt, totals, random);
    updateReinforcements(state, field, dt);
    Rules.finishBattle(state);
  }

  function notice(state) {
    const field = fieldFor(state);
    const warning = field.enemies.find(enemy => alive(state, enemy) && enemy.phase === 'windup' && enemy.plan.kind === 'zone'
      && Math.abs(field.player.x - enemy.plan.mark) < enemy.plan.radius + 32);
    if (warning) return { text: warning.plan.name + ' · 离开标记区域', warning: true };
    const target = focusEnemy(state);
    const enemy = enemyData(state, target);
    if (!target.engaged || Math.abs(target.x - field.player.x) > 245) {
      const text = target.x >= field.player.x ? '继续向右，搜寻敌人 →' : '← 后方还有敌人';
      return { text, warning: false };
    }
    if (target.phase === 'windup') {
      const name = target.plan.name;
      const text = enemy.shell ? `苔壳甲虫缩壳 · ${name}蓄力` : `${enemy.name} · ${name}蓄力`;
      return { text, warning: true };
    }
    if (field.effects.some(effect => effect.id === 'reinforcement')) return { text: '敌方援军抵达', warning: false };
    if (enemy.shell && target.phase === 'recover') return { text: '腹甲暴露 · 直击伤害 +60%', warning: false };
    if (field.featherReady) return { text: '轻羽蓄势 · 下次命中伤害 +35%', warning: false };
    if (enemy.final && state.battle.enemyHp <= enemy.hp / 2) return { text: '小浣熊进入狂暴，会模仿你的行动', warning: false };
    return { text: '', warning: false };
  }

  return { height, ground, stepTime, dashCooldown, attackPhase, enemyAttackPhase, skillAim,
    fieldFor, advance, notice, enemyData, enemyHp, focusEnemy, enemyCount, petActor };
})();
