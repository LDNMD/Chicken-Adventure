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
    { label: '第一章', name: '静风草原', icon: 'grass', art: 0, level: 1,
      quest: '寻找被盗的星火', story: '风车停了，村里的星火也不见了。小鸡沿着车辙追到荆刺营地。',
      foes: [
        { name: '露珠史莱姆', site: '风车小径', hp: 88, attack: 15, defense: 3, xp: 32, gold: 26, heavy: '黏液弹' },
        { name: '苔壳甲虫', site: '旧石桥', hp: 110, attack: 17, defense: 4, xp: 33, gold: 27, heavy: '硬壳冲撞', shell: true },
        { name: '荆刺团长', site: '荆刺营地', hp: 183, attack: 23, defense: 6, xp: 48, gold: 40, heavy: '荆刺冲撞', elite: true },
      ] },
    { label: '第二章', name: '低语森林', icon: 'tree', art: 1, level: 3,
      quest: '找回第一枚星火碎片', story: '荆刺团长留下了一张林间地图。古树守卫的树根下埋着第一枚星火碎片。',
      foes: [
        { name: '苔影孢子', site: '薄雾小径', hp: 310, attack: 25, defense: 8, xp: 46, gold: 32, heavy: '毒雾喷发' },
        { name: '藤甲猎手', site: '藤蔓猎场', hp: 395, attack: 30, defense: 11, xp: 51, gold: 36, heavy: '藤鞭连击' },
        { name: '古树守卫', site: '古树祭坛', hp: 645, attack: 38, defense: 13, xp: 62, gold: 48, heavy: '树根横扫', elite: true },
      ] },
    { label: '第三章', name: '霜脊高地', icon: 'snow', art: 2, level: 5,
      quest: '寻回先代战鸡的铠甲', story: '星火碎片指向雪线之上。先代战鸡的铠甲被冻在冰崖洞窟深处。',
      foes: [
        { name: '碎冰灵', site: '冰湖渡口', hp: 590, attack: 38, defense: 15, xp: 58, gold: 42, heavy: '冰棱齐射' },
        { name: '雪牙哨兵', site: '白风隘口', hp: 725, attack: 43, defense: 17, xp: 67, gold: 49, heavy: '雪牙突袭' },
        { name: '霜角巨兽', site: '冰崖洞窟', hp: 1060, attack: 54, defense: 19, xp: 74, gold: 58, heavy: '冰崖震击', elite: true },
      ] },
    { label: '第四章', name: '熔火裂谷', icon: 'flame', art: 3, level: 6,
      quest: '用炉火唤醒铠甲', story: '铠甲上的刻痕指向裂谷炉心。想让它重燃，得先穿过灰烬执刑官的工坊。',
      foes: [
        { name: '熔岩火种', site: '浮石险道', hp: 960, attack: 54, defense: 20, xp: 71, gold: 52, heavy: '熔火飞溅' },
        { name: '炉渣构装体', site: '熔炉工坊', hp: 1100, attack: 59, defense: 24, xp: 86, gold: 60, heavy: '熔铁飞拳' },
        { name: '灰烬执刑官', site: '裂谷炉心', hp: 1640, attack: 72, defense: 27, xp: 94, gold: 75, heavy: '炉心破碎', elite: true },
      ] },
    { label: '第五章', name: '黯影王座', icon: 'crown', art: 4, level: 8,
      quest: '从小浣熊手中夺回星火', story: '星火就在王座深处。守门的黯影魔王挡住了去路，王座上的小浣熊只接受灭霸鸡的挑战。',
      ending: '小浣熊交出了星火。灭霸鸡衔着星火回村，静风草原的风车终于再次转动。',
      foes: [
        { name: '黯羽哨兵', site: '王座长阶', hp: 1480, attack: 68, defense: 27, xp: 91, gold: 68, heavy: '夜幕突袭' },
        { name: '黯影魔王', site: '王座大门', hp: 2130, attack: 84, defense: 31, xp: 103, gold: 82, heavy: '黯星坠落', elite: true },
        { name: '小浣熊', site: '星火王座', hp: 3520, attack: 96, defense: 37, xp: 120, gold: 150, heavy: '浣熊旋尾', elite: true, final: true },
      ] },
  ];

  const sideRoutes = [
    { id: 'river', name: '芦苇河湾', icon: 'wind', art: 5, level: 2, unlock: [0, 1], requirement: '击败露珠史莱姆',
      quest: '找回丢失的补给', story: '商队的两箱补给顺流漂进了河湾。赶走在河岸扎窝的家伙，商队会给你报酬。',
      foes: [
        { name: '芦苇水怪', site: '浅滩木桥', hp: 120, attack: 17, defense: 4, xp: 34, gold: 27, heavy: '水浪拍击' },
        { name: '泥壳巨蟹', site: '沉船滩', hp: 169, attack: 22, defense: 7, xp: 38, gold: 35, heavy: '横钳重击', elite: true },
      ], reward: 40 },
    { name: '旧矿岔道', icon: 'orb', art: 6, level: 4, unlock: [1, 2], requirement: '击败藤甲猎手',
      quest: '重开旧矿运道', story: '矿工在井下听见石锤声。清理运输线上的岩怪，就能恢复旧矿供货。',
      foes: [
        { name: '矿尘幽灵', site: '废弃矿轨', hp: 420, attack: 31, defense: 12, xp: 49, gold: 35, heavy: '碎石飞旋' },
        { name: '巨岩矿卫', site: '升降井', hp: 620, attack: 39, defense: 16, xp: 54, gold: 44, heavy: '石锤落地', elite: true },
      ], reward: 55 },
    { name: '徐州战场', icon: 'flag', art: 7, level: 7, requirement: '通关霜脊高地后与蒋介石对话',
      quest: '找回失落的战旗', story: '士兵驻守在废弃营垒。究极战争兵器看守着战旗，击败它可以学会万箭齐发。',
      foes: [
        { name: '营垒队长', site: '废弃营垒', hp: 795, attack: 48, defense: 18, xp: 64, gold: 46, heavy: '营垒号令', sprite: 'soldier' },
        { name: '究极战争兵器', site: '断旗高台', hp: 2050, attack: 74, defense: 26, xp: 90, gold: 88, heavy: '齿轮横扫', elite: true, boss: 'engine' },
      ], reward: 150, contact: 'chiang' },
    { name: '月影回廊', icon: 'moon', art: 8, level: 8, unlock: [3, 3], requirement: '通关熔火裂谷',
      quest: '寻找月影徽记', story: '商人曾在王座外的回廊丢了一枚徽记。小心，它现在挂在月魇守卫身上。',
      foes: [
        { name: '镜面幽灵', site: '镜影厅', hp: 1330, attack: 64, defense: 26, xp: 83, gold: 54, heavy: '镜光折射' },
        { name: '月魇守卫', site: '月影祭室', hp: 1880, attack: 79, defense: 30, xp: 96, gold: 74, heavy: '月轮斩', elite: true },
      ], reward: 90 },
    { name: '寒晶雪山', icon: 'snow', art: 9, level: 6, contact: 'ding', requirement: '与营地的丁真对话并接下委托',
      quest: '寻找走失的雪豹', story: '雪豹的脚印从雪线岩洞通往冰晶王庭。穿过风雪坡，击败冰雪女王就能救出幼崽。',
      foes: [
        { name: '雪岭石灵', site: '雪线岩洞', hp: 685, attack: 43, defense: 17, xp: 62, gold: 46, heavy: '积雪崩落' },
        { name: '雪崖守卫', site: '迎风雪坡', hp: 905, attack: 49, defense: 19, xp: 68, gold: 53, heavy: '霜壁突进', elite: true },
        { name: '冰雪女王', site: '冰晶王庭', hp: 1710, attack: 68, defense: 24, xp: 88, gold: 84, heavy: '冰晶天降', elite: true, boss: 'queen' },
      ],
      reward: 50 },
    { name: '矿脉密室', icon: 'orb', art: 6, level: 5, unlock: [6, 2], secret: true, requirement: '从巨岩矿卫处取得地图碎片',
      quest: '探查矿脉密室', story: '矿卫遗落的地图碎片指向一条穿过水下的旧矿道。密室里的晶脉石像守着一件轻羽披风。',
      foes: [{ name: '晶脉石像', site: '晶脉密室', hp: 865, attack: 49, defense: 21, xp: 63, gold: 52, heavy: '晶锤重击', elite: true }],
      loot: 'feather', reward: 40 },
  ];
  const routes = [...chapters, ...sideRoutes];
  const riverZone = routes.findIndex(route => route.id === 'river');
  const xuzhouZone = routes.findIndex(route => route.contact === 'chiang');
  const snowZone = routes.findIndex(route => route.contact === 'ding');
  const leopardPrice = 850;
  const riverChoices = [
    { id: 'bridge', name: '出钱修桥', cost: 18, outcome: '走浅滩木桥，第一战较轻松。' },
    { id: 'detour', name: '绕行芦苇险道', cost: 0, outcome: '遇到拦路精英，首胜金币更多。推荐 Lv. 3。',
      foe: { name: '芦苇巨怪', site: '芦苇险道', hp: 150, attack: 20, defense: 6, xp: 40, gold: 48, heavy: '泥浪冲击', elite: true } },
    { id: 'cargo', name: '帮商队捞货', cost: 0, outcome: '从搁浅货滩进入，通关后装备商店永久打 8.5 折。',
      foe: { name: '巡滩水怪', site: '搁浅货滩', hp: 125, attack: 17, defense: 4, xp: 34, gold: 27, heavy: '水浪拍击' } },
  ];
  const npcs = [
    { id: 'zhang', name: '张忠强', chapter: 0, icon: 'bolt', effect: '物理之神的指引', benefit: '永久攻击力 +100%',
      greeting: '力的方向对了，啄出去才有分量。来，我把物理之神的指引传给你。' },
    { id: 'ding', name: '丁真', chapter: 1, icon: 'snow', effect: '雪豹宠物',
      benefit: '雪豹会永久跟随小鸡，并扑击附近的敌人。',
      greeting: '可以出金币领养雪豹，或去寒晶雪山把走失的幼崽带回来。' },
    { id: 'chiang', name: '蒋介石', chapter: 2, icon: 'flag', effect: '徐州战场', benefit: '找回战旗后回营地交付',
      greeting: '徐州战场还有一面战旗没有带回来。你愿意走一趟吗？' },
    { id: 'gun', name: '棍母', chapter: 3, icon: 'moon', effect: '隐身', cost: 80, battles: 3, dodge: 35,
      benefit: '接下来 3 场战斗，闪避率 +35%', greeting: '披上这层影子，敌人有时就打不中你。' },
  ];
  const equipmentSlots = { weapon: '武器', armor: '护甲', charm: '饰品' };
  const equipment = [
    { id: 'copper', name: '铜喙护套', slot: 'weapon', icon: 'swords', cost: 38, bonuses: { attack: 5 } },
    { id: 'linen', name: '厚布战衣', slot: 'armor', icon: 'shield', cost: 44, bonuses: { hp: 20, defense: 3 } },
    { id: 'amber', name: '琥珀羽坠', slot: 'charm', icon: 'orb', cost: 36, bonuses: { crit: 8 } },
    { id: 'iron', name: '寒铁喙刃', slot: 'weapon', icon: 'swords', cost: 115, chapter: 1, bonuses: { attack: 12 } },
    { id: 'scale', name: '霜鳞重甲', slot: 'armor', icon: 'shield', cost: 125, chapter: 1, bonuses: { hp: 38, defense: 7 },
      counter: .50, effect: '减伤挡住重击后，反击造成 50% 攻击力的伤害（受敌方防御影响）。' },
    { id: 'feather', name: '轻羽披风', slot: 'armor', icon: 'wind', bonuses: { hp: 30, defense: 4 },
      dodge: 15, riposte: .35, effect: '闪避 +15%，闪避后下一次直击伤害 +35%。' },
    { id: 'star', name: '星火徽章', slot: 'charm', icon: 'star', cost: 108, chapter: 1, bonuses: { attack: 4, crit: 13 } },
    { id: 'fire', name: '熔星战喙', slot: 'weapon', icon: 'flame', cost: 225, chapter: 3, bonuses: { attack: 22 } },
    { id: 'night', name: '玄铁羽甲', slot: 'armor', icon: 'shield', cost: 235, chapter: 3, bonuses: { hp: 64, defense: 12 },
      counter: .65, effect: '减伤挡住重击后，反击造成 65% 攻击力的伤害（受敌方防御影响）。' },
    { id: 'eclipse', name: '蚀月羽坠', slot: 'charm', icon: 'moon', cost: 185, chapter: 3, bonuses: { attack: 8, crit: 18 } },
  ];
  const gearById = Object.fromEntries(equipment.map(item => [item.id, item]));
  const npcById = Object.fromEntries(npcs.map(npc => [npc.id, npc]));

  const skills = [
    { id: 'peck', name: '疾风啄击', level: 1, icon: 'claw', tone: 'gold', power: 1.38, cooldown: 1 },
    { id: 'shell', name: '蛋壳护体', level: 1, icon: 'shield', tone: 'blue', power: 0, cooldown: 2, guard: .66, heal: .10 },
    { id: 'charge', name: '铁羽冲锋', level: 2, icon: 'wind', tone: 'blue', power: 1.66, cooldown: 2, guard: .24 },
    { id: 'ember', name: '烈焰羽刃', level: 3, icon: 'flame', tone: 'gold', power: 1.72, cooldown: 2, burn: .18 },
    { id: 'frost', name: '寒霜战吼', level: 4, icon: 'snow', tone: 'blue', power: 1.96, cooldown: 3, guard: .48 },
    { id: 'storm', name: '奔雷连爪', level: 5, icon: 'bolt', tone: 'gold', power: 2.18, cooldown: 2 },
    { id: 'drain', name: '星羽回旋', level: 6, icon: 'star', tone: 'violet', power: 2.40, cooldown: 2, heal: .16 },
    { id: 'meteor', name: '焚天陨羽', level: 7, icon: 'flame', tone: 'gold', power: 2.65, cooldown: 3, burn: .31 },
    { id: 'gravity', name: '重力战锤', level: 8, icon: 'orb', tone: 'violet', power: 3.0, cooldown: 3, guard: .53 },
    { id: 'nova', name: '万星破晓', level: 9, icon: 'star', tone: 'gold', power: 3.35, cooldown: 3, heal: .18 },
    { id: 'arrows', name: '万箭齐发', icon: 'arrows', tone: 'gold', power: 1.65, cooldown: 5.2, special: true },
  ];
  const skillById = Object.fromEntries(skills.map(skill => [skill.id, skill]));
  const maxLevel = 10;
  const previousMaxLevel = 15;
  const maxRank = 5;
  const firstClearSkillPoints = 2;
  const levelUpSkillPoints = 3;
  const xpNeeded = level => 48 + (level - 1) * 22;
  const finalLevel = 8;
  const form = level => level >= finalLevel ? 2 : level >= 4 ? 1 : 0;
  const riverChoice = state => riverChoices.find(choice => choice.id === state.river);
  const foeAt = (state, zone, stage) => (zone === riverZone && stage === 0 ? riverChoice(state)?.foe : null) || routes[zone]?.foes[stage];
  const encounter = state => foeAt(state, state.zone, state.stage);
  const isBoss = enemy => Boolean(enemy.elite || enemy.boss || enemy.final);
  const available = (state, skill) => skill.special ? cleared(state, xuzhouZone) : state.level >= skill.level;
  const rank = (state, skill) => state.ranks[skill.id] || 1;
  const power = (state, skill) => skill.power && skill.power + (rank(state, skill) - 1) * .16;
  const healRate = (state, skill) => skill.heal ? skill.heal + (rank(state, skill) - 1) * .016 : 0;
  const guardRate = (state, skill) => skill.guard ? Math.min(.85, skill.guard + (rank(state, skill) - 1) * .025) : 0;
  const burnRate = (state, skill) => skill.burn ? skill.burn + (rank(state, skill) - 1) * .026 : 0;
  const cooldown = skill => 1 + skill.cooldown * 1.25;
  const armor = state => gearById[state.gear.armor];
  const atCamp = state => state.battle.result !== 'active' || !state.battle.started;
  const percent = value => Math.round(value * 100);
  const cleared = (state, zone) => state.clears[zone] === routes[zone].foes.length;
  const npcAvailable = (state, npc) => cleared(state, npc.chapter);
  const gearAvailable = (state, item) => item.cost !== undefined && (item.chapter === undefined || cleared(state, item.chapter));
  const riverDiscount = state => state.riverCargo && cleared(state, riverZone);
  const gearPrice = (state, item) => item.cost !== undefined && riverDiscount(state) ? Math.ceil(item.cost * .85) : item.cost;
  const contactProgress = (state, route) => route.contact === 'ding' ? state.snowQuest : state.xuzhou;
  const mapVisible = (state, zone) => !routes[zone].secret || !routeLock(state, zone);
  const leopardDamage = state => 15 + state.level * 3;
  const hasLeopard = state => state.leopard || activeAid(state, 'ding');
  const activeAid = (state, id) => state.battle?.result === 'active'
    && (state.battle.started ? state.battle.aids.includes(id) : state.aids[id] > 0);

  function totals(state) {
    const growth = state.level - 1;
    const evolution = form(state.level);
    const bonuses = { hp: 0, attack: 0, defense: 0, crit: 0 };
    for (const id of Object.values(state.gear)) {
      for (const [stat, value] of Object.entries(gearById[id].bonuses)) bonuses[stat] += value;
    }
    return {
      hp: 82 + growth * 10 + evolution * 16 + state.attributes.hp * 14 + bonuses.hp,
      attack: (15 + growth * 4 + evolution * 6 + state.attributes.attack * 3 + bonuses.attack) * (state.guidance ? 2 : 1),
      defense: 4 + growth * 2 + evolution * 3 + state.attributes.defense * 2 + bonuses.defense,
      crit: Math.min(70, 7 + growth + state.attributes.crit * 3 + bonuses.crit),
      dodge: (activeAid(state, 'gun') ? npcById.gun.dodge : 0) + (gearById[state.gear.armor]?.dodge || 0),
    };
  }

  function log(state, message, tone = '') {
    state.log.unshift({ message, tone });
    state.log.length = Math.min(state.log.length, 28);
  }

  function start(state, zone, stage) {
    state.zone = zone;
    state.stage = stage;
    state.battle = { hp: totals(state).hp, enemyHp: encounter(state).hp, aids: [], started: false, field: null, result: 'active' };
    log(state, `抵达${encounter(state).site}。`, 'warn');
  }

  function fresh() {
    const state = {
      version: 5, level: 1, xp: 0, statPoints: 0, skillPoints: 0,
      attributes: { hp: 0, attack: 0, defense: 0, crit: 0 }, ranks: {},
      slots: ['peck', 'shell'], clears: routes.map(() => 0),
      gold: 0, owned: [], gear: {}, guidance: false, aids: { ding: 0, gun: 0 }, xuzhou: 'locked',
      river: 'pending', riverCargo: false, snowQuest: 'locked', leopard: false,
      zone: 0, stage: 0, battle: null, sound: false, log: [],
    };
    log(state, '小鸡带着疾风啄击和蛋壳护体，离开了村庄。');
    start(state, 0, 0);
    return state;
  }

  function routeLock(state, zone) {
    if (zone === 0) return '';
    if (zone < chapters.length) return cleared(state, zone - 1) ? '' : `通关${chapters[zone - 1].name}`;
    const route = routes[zone];
    if (!route) return '路线不存在';
    if (route.contact) return contactProgress(state, route) === 'locked' ? route.requirement : '';
    const [requiredZone, wins] = route.unlock;
    return state.clears[requiredZone] >= wins ? '' : route.requirement;
  }

  function stageLock(state, zone, stage) {
    const enemy = foeAt(state, zone, stage);
    if (!enemy) return '战斗不存在';
    const locked = routeLock(state, zone);
    if (locked) return locked;
    if (zone === riverZone && state.river === 'pending') return '先选择如何渡过涨水的河湾';
    if (enemy.final && form(state.level) !== 2) return `进化为灭霸鸡（Lv. ${finalLevel}）`;
    return stage > state.clears[zone] ? `击败${foeAt(state, zone, stage - 1).name}` : '';
  }

  function chooseRiver(state, id) {
    const choice = riverChoices.find(item => item.id === id);
    if (!atCamp(state) || routeLock(state, riverZone) || riverChoice(state) || !choice || state.gold < choice.cost) return false;
    state.gold -= choice.cost;
    state.river = id;
    log(state, `芦苇河湾：选择${choice.name}。${choice.outcome}`, 'good');
    if (state.zone === riverZone && state.stage === 0 && state.battle.result === 'active') start(state, riverZone, 0);
    return true;
  }

  function speakSnowQuest(state) {
    if (!atCamp(state) || !npcAvailable(state, npcById.ding)) return false;
    if (state.snowQuest === 'locked') {
      state.snowQuest = 'accepted';
      log(state, '丁真委托你找回走失的雪豹幼崽，寒晶雪山已开放。', 'good');
    } else if (state.snowQuest === 'ready') {
      const route = sideRoutes.find(item => item.contact === 'ding');
      state.snowQuest = 'done';
      state.gold += route.reward;
      const reward = state.leopard ? '雪豹幼崽平安回来了。' : '获救的小雪豹从此会跟随你。';
      state.leopard = true;
      log(state, `${reward}获得 ${route.reward} 金币。`, 'good');
    } else return false;
    return true;
  }

  function mainObjective(state) {
    const zone = chapters.findIndex((_, index) => !cleared(state, index));
    return zone < 0 ? null : { zone, stage: state.clears[zone] };
  }

  function selectStage(state, zone, stage) {
    if (!atCamp(state) || stageLock(state, zone, stage)) return false;
    if (state.battle.result !== 'active' || state.zone !== zone || state.stage !== stage) start(state, zone, stage);
    return true;
  }

  function nextBattle(state) {
    const { result } = state.battle;
    const { zone, stage } = state;
    if (result === 'lost') return { zone, stage };
    if (result !== 'won' || encounter(state).final) return null;
    const next = cleared(state, zone) ? mainObjective(state) : { zone, stage: state.clears[zone] };
    return next && !stageLock(state, next.zone, next.stage) ? next : null;
  }

  function advance(state) {
    const next = nextBattle(state);
    return !!next && selectStage(state, next.zone, next.stage);
  }

  function equipGear(state, id) {
    const item = gearById[id];
    if (!atCamp(state) || !item || item.id !== id || !state.owned.includes(id) || state.gear[item.slot] === id) return false;
    state.gear[item.slot] = id;
    if (state.battle.result === 'active') state.battle.hp = totals(state).hp;
    log(state, `已装备${item.name}。`, 'good');
    return true;
  }

  function buyGear(state, id) {
    const item = gearById[id];
    if (!atCamp(state) || !item || item.id !== id || !gearAvailable(state, item) || state.owned.includes(id)) return false;
    const cost = gearPrice(state, item);
    if (state.gold < cost) return false;
    state.gold -= cost;
    state.owned.push(id);
    log(state, `花费 ${cost} 金币购买了${item.name}。`, 'good');
    if (!state.gear[item.slot]) equipGear(state, id);
    return true;
  }

  function speak(state, id) {
    const npc = npcById[id];
    if (!atCamp(state) || !npc || npc.id !== id || !npcAvailable(state, npc)) return false;
    if (id === 'zhang' && !state.guidance) {
      state.guidance = true;
      log(state, '张忠强传授了物理之神的指引，攻击力永久提升 100%。', 'good');
    } else if (id === 'chiang' && state.xuzhou === 'locked') {
      state.xuzhou = 'accepted';
      log(state, '蒋介石委托你找回失落的战旗，徐州战场已开放。', 'good');
    } else if (id === 'chiang' && state.xuzhou === 'ready') {
      const route = sideRoutes.find(item => item.contact === id);
      state.xuzhou = 'done';
      state.gold += route.reward;
      log(state, `向蒋介石交还了战旗，获得 ${route.reward} 金币。`, 'good');
    } else if (id === 'ding' && !state.leopard && state.gold >= leopardPrice) {
      state.gold -= leopardPrice;
      state.leopard = true;
      log(state, `花费 ${leopardPrice} 金币领养了雪豹，它会一直跟随你。`, 'good');
    } else if (npc.cost && state.gold >= npc.cost && state.aids[id] === 0 && !activeAid(state, id)) {
      state.gold -= npc.cost;
      state.aids[id] = npc.battles;
      log(state, `花费 ${npc.cost} 金币获得${npc.effect}，可用于 ${npc.battles} 场战斗。`, 'good');
    } else return false;
    return true;
  }

  function retreat(state) {
    if (atCamp(state)) return false;
    state.battle.result = 'lost';
    log(state, '小鸡撤回营地，准备再战。', 'warn');
    return true;
  }

  function beginBattle(state) {
    const { battle } = state;
    if (battle.result !== 'active' || stageLock(state, state.zone, state.stage)) return false;
    if (!battle.started) {
      battle.aids = Object.keys(state.aids).filter(id => state.aids[id] > 0 && (id !== 'ding' || !state.leopard));
      for (const id of battle.aids) state.aids[id]--;
      battle.started = true;
      log(state, `${encounter(state).name}就在前方。`);
    }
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
    if (!atCamp(state) || !skill || skill.special || !available(state, skill) || ![0, 1].includes(slot) || state.slots[slot] === id) return false;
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
    if (skill.special) parts.push('独立释放 · U / 5');
    if (skill.power && skill.id !== 'peck') parts.push('可命中范围内多个敌人');
    if (skill.heal) parts.push(`回复 ${percent(healRate(state, skill))}% 生命`);
    if (skill.guard) parts.push(`短暂减伤 ${percent(guardRate(state, skill))}%`);
    if (skill.burn) parts.push(`灼烧 2 次，每次 ${percent(burnRate(state, skill))}% 攻击`);
    parts.push(`冷却 ${cooldown(skill)} 秒`);
    return parts.join(' · ');
  }

  function award(state) {
    const { zone, stage } = state;
    const alreadyCleared = state.clears[zone] > stage;
    const hadDiscount = riverDiscount(state);
    const route = routes[zone];
    const enemy = encounter(state);
    if (!alreadyCleared) state.clears[zone] = stage + 1;
    if (zone === riverZone && stage === 0 && state.river === 'cargo') state.riverCargo = true;
    const xp = alreadyCleared ? Math.ceil(enemy.xp * .2) : enemy.xp;
    const gold = alreadyCleared ? Math.ceil(enemy.gold * .25) : enemy.gold;
    state.gold += gold;
    if (!alreadyCleared) state.skillPoints += firstClearSkillPoints;
    if (state.level < maxLevel) {
      state.xp += xp;
    }
    log(state, `战斗胜利，获得 ${gold} 金币${state.level < maxLevel ? `和 ${xp} 经验` : ''}${alreadyCleared ? '' : `，首胜额外获得 ${firstClearSkillPoints} 技能点`}。`, 'good');
    if (!hadDiscount && riverDiscount(state)) log(state, '商队已找回货物，营地商店装备永久打 8.5 折。', 'good');
    const oldLevel = state.level;
    while (state.level < maxLevel && state.xp >= xpNeeded(state.level)) {
      state.xp -= xpNeeded(state.level);
      state.level++;
      state.statPoints += 3;
      state.skillPoints += levelUpSkillPoints;
    }
    if (state.level === maxLevel) state.xp = 0;
    if (state.level > oldLevel) {
      log(state, `升至 Lv. ${state.level}，获得 ${(state.level - oldLevel) * 3} 属性点和 ${(state.level - oldLevel) * levelUpSkillPoints} 技能点。`, 'good');
      if (form(oldLevel) !== form(state.level)) log(state, `进化为${forms[form(state.level)]}！`, 'good');
      const unlocked = skills.filter(skill => skill.level > oldLevel && skill.level <= state.level);
      if (unlocked.length) log(state, `解锁${unlocked.map(skill => skill.name).join('、')}。`, 'good');
    }
    if (alreadyCleared) return;
    for (const side of sideRoutes) {
      if (side.unlock?.[0] === zone && side.unlock[1] === stage + 1) {
        log(state, side.secret ? `拾到一块地图碎片，发现隐藏关卡「${side.name}」。` : `支线路线「${side.name}」已开放。`, 'good');
      }
    }
    if (!cleared(state, zone)) return;
    if (enemy.final) log(state, route.ending, 'good');
    else if (zone < chapters.length) {
      log(state, `主线「${route.quest}」完成，解锁${chapters[zone + 1].name}。`, 'good');
      const npc = npcs.find(item => item.chapter === zone);
      if (npc) log(state, `${npc.name}已到达营地。`, 'good');
    } else if (route.contact === 'chiang') {
      state.xuzhou = 'ready';
      log(state, '解锁独立技能「万箭齐发」！按 U 或 5 使用。已取回战旗，回营地向蒋介石交付。', 'good');
    } else if (route.contact === 'ding') {
      state.snowQuest = 'ready';
      log(state, '已找到雪豹幼崽，回营地交给丁真。', 'good');
    } else {
      state.gold += route.reward;
      log(state, `支线「${route.quest}」完成，额外获得 ${route.reward} 金币。`, 'good');
      if (route.loot) {
        state.owned.push(route.loot);
        log(state, `获得${gearById[route.loot].name}，可在营地商店装备。`, 'good');
      }
    }
  }

  function finishBattle(state) {
    const { battle } = state;
    if (!battle.started || battle.result !== 'active') return;
    if (battle.enemyHp === 0 && battle.field?.enemies?.every(enemy => enemy.leader || enemy.hp <= 0)) {
      battle.result = 'won';
      award(state);
    } else if (battle.hp === 0) {
      battle.result = 'lost';
      log(state, '小鸡退回营地，可以调整装备、属性或技能后再战。', 'warn');
    }
  }

  function validProgress(state) {
    return Number.isInteger(state?.level) && state.level >= 1 && state.level <= previousMaxLevel
      && [state.xp, state.statPoints, state.skillPoints].every(value => Number.isInteger(value) && value >= 0)
      && state.attributes && stats.every(stat => Number.isInteger(state.attributes[stat.id]))
      && state.ranks && Array.isArray(state.slots) && state.slots.length === 2 && state.slots[0] !== state.slots[1]
      && state.slots.every(id => skillById[id] && !skillById[id].special && available(state, skillById[id]))
      && Array.isArray(state.log);
  }

  function grantEarlierSkillPoints(state) {
    const previous = state.level - 1 + state.clears.reduce((sum, count) => sum + count, 0);
    state.skillPoints += previous;
    if (previous) log(state, `按已有等级和首胜进度补发 ${previous} 技能点。`, 'good');
  }

  function restore(saved) {
    if (!validProgress(saved)) return null;
    const aboveLevelCap = saved.level > maxLevel;
    if (aboveLevelCap || (saved.level === maxLevel && saved.xp > 0)) saved = { ...saved, level: maxLevel, xp: 0 };
    if (saved.version === 1 && Array.isArray(saved.clears) && saved.clears.length === chapters.length
      && saved.clears.every(count => Number.isInteger(count) && count >= 0 && count <= 2)) {
      const state = fresh();
      const { level, xp, statPoints, skillPoints, attributes, ranks, slots, sound, log: history } = saved;
      Object.assign(state, { level, xp, statPoints, skillPoints, attributes, ranks, slots, sound, log: history.slice() });
      saved.clears.forEach((count, zone) => {
        const route = chapters[zone];
        state.clears[zone] = count === 2 && zone < chapters.length - 1 ? route.foes.length : count;
        state.gold += route.foes.slice(0, state.clears[zone]).reduce((sum, enemy) => sum + enemy.gold, 0);
      });
      grantEarlierSkillPoints(state);
      const { zone, stage } = mainObjective(state);
      if (!stageLock(state, zone, stage)) start(state, zone, stage);
      else start(state, zone - 1, chapters[zone - 1].foes.length - 1);
      log(state, `已转入新版冒险，补发 ${state.gold} 金币。`, 'good');
      return state;
    }
    if (saved.version === 2 && Array.isArray(saved.clears) && saved.clears.length === routes.length - 2 && saved.battle) {
      saved = { ...saved, version: 3, clears: [...saved.clears, 0, 0], snowQuest: 'locked', riverCargo: false,
        river: saved.zone === riverZone || saved.clears[riverZone] > 0 ? 'legacy' : 'pending',
        battle: { ...saved.battle, lastAction: null, featherReady: false } };
    }
    if (![3, 4, 5].includes(saved.version) || !Array.isArray(saved.clears) || saved.clears.length !== routes.length
      || !saved.clears.every((count, zone) => Number.isInteger(count) && count >= 0 && count <= routes[zone].foes.length)
      || !Number.isInteger(saved.gold) || saved.gold < 0 || !Array.isArray(saved.owned)
      || !saved.owned.every(id => gearById[id]?.id === id) || !saved.gear
      || !Object.entries(saved.gear).every(([slot, id]) => saved.owned.includes(id) && gearById[id].slot === slot)
      || !saved.aids || !npcs.filter(npc => npc.cost).every(({ id, battles }) => Number.isInteger(saved.aids[id]) && saved.aids[id] >= 0 && saved.aids[id] <= battles)
      || typeof saved.guidance !== 'boolean' || !['locked', 'accepted', 'ready', 'done'].includes(saved.xuzhou)
      || !['locked', 'accepted', 'ready', 'done'].includes(saved.snowQuest) || typeof saved.riverCargo !== 'boolean'
      || (!['pending', 'legacy'].includes(saved.river) && !riverChoice(saved))
      || stageLock(saved, saved.zone, saved.stage)) return null;
    let battle = saved.battle;
    if (!battle || !['active', 'won', 'lost'].includes(battle.result)
      || !Number.isFinite(battle.hp) || !Number.isFinite(battle.enemyHp) || !Array.isArray(battle.aids)) return null;
    if (aboveLevelCap) {
      battle = { ...battle, hp: Math.min(battle.hp, totals(saved).hp) };
      saved = { ...saved, battle };
    }
    if (saved.version < 5) {
      const state = { ...saved, version: 5, leopard: saved.snowQuest === 'done', log: saved.log.slice() };
      grantEarlierSkillPoints(state);
      const changedArea = state.zone === xuzhouZone || state.zone === snowZone;
      if (saved.version === 3 || (changedArea && battle.result === 'active')) {
        const started = battle.result === 'active' && (saved.version === 3 ? battle.turn > 1 : battle.started);
        state.battle = { hp: battle.result === 'active' ? totals(state).hp : battle.hp,
          enemyHp: battle.result === 'active' ? encounter(state).hp : battle.enemyHp,
          result: battle.result, aids: battle.aids, started, field: null };
        if (started) log(state, '当前战斗已从同一关开场重新开始。', 'good');
      } else if (changedArea && battle.result === 'won') {
        // A completed encounter stays completed, but its older art and enemies are discarded.
        state.battle = { ...battle, field: null };
      }
      return state;
    }
    if (typeof battle.started !== 'boolean' || typeof saved.leopard !== 'boolean') return null;
    return saved;
  }

  return { forms, stats, chapters, routes, sideRoutes, npcs, equipment, equipmentSlots, skills, skillById, maxLevel, maxRank, riverChoices, leopardPrice,
    firstClearSkillPoints, levelUpSkillPoints, xpNeeded, form, foeAt, encounter, isBoss, available, rank, atCamp, activeAid, totals, fresh, cleared, routeLock, stageLock, mapVisible,
    mainObjective, selectStage, nextBattle, advance, npcAvailable, gearAvailable, gearPrice, buyGear, equipGear, speak,
    riverChoice, chooseRiver, contactProgress, speakSnowQuest, leopardDamage, hasLeopard, armor,
    retreat, spendStat, equip, upgrade, describe, power, healRate, guardRate, burnRate, cooldown,
    log, beginBattle, finishBattle, restore };
})();
