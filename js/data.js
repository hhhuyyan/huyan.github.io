/* ==========================================================================
   PokéLab · 数据层
   存放 18 种属性定义与属性相克关系，供 types.html 动态渲染使用。
   数据依据官方系列长期沿用的属性相克规则整理，仅用于课程作业演示。
   ========================================================================== */

window.PK = window.PK || {};

/* 18 种属性：key 用于程序，zh 为中文名，en 为英文名，color 为主题色 */
window.PK.TYPES = [
  { key: "normal",   zh: "一般",   en: "Normal",   color: "#A8A878" },
  { key: "fire",     zh: "火",     en: "Fire",     color: "#F08030" },
  { key: "water",    zh: "水",     en: "Water",    color: "#6890F0" },
  { key: "electric", zh: "电",     en: "Electric", color: "#E8B400" },
  { key: "grass",    zh: "草",     en: "Grass",    color: "#6BB33F" },
  { key: "ice",      zh: "冰",     en: "Ice",      color: "#7ACBCB" },
  { key: "fighting", zh: "格斗",   en: "Fighting", color: "#C03028" },
  { key: "poison",   zh: "毒",     en: "Poison",   color: "#A040A0" },
  { key: "ground",   zh: "地面",   en: "Ground",   color: "#C9A44C" },
  { key: "flying",   zh: "飞行",   en: "Flying",   color: "#8C74E8" },
  { key: "psychic",  zh: "超能力", en: "Psychic",  color: "#E8467C" },
  { key: "bug",      zh: "虫",     en: "Bug",      color: "#93A31B" },
  { key: "rock",     zh: "岩石",   en: "Rock",     color: "#A88F2E" },
  { key: "ghost",    zh: "幽灵",   en: "Ghost",    color: "#6B5390" },
  { key: "dragon",   zh: "龙",     en: "Dragon",   color: "#6B3FF0" },
  { key: "dark",     zh: "恶",     en: "Dark",     color: "#6B5647" },
  { key: "steel",    zh: "钢",     en: "Steel",    color: "#8E8EA8" },
  { key: "fairy",    zh: "妖精",   en: "Fairy",    color: "#DE7C93" }
];

/* 属性相克表：以「攻击方」为键
   x2   → 效果绝佳（伤害 ×2）
   half → 效果不好（伤害 ×0.5）
   zero → 没有效果（伤害 ×0） */
window.PK.CHART = {
  normal:   { x2: [], half: ["rock", "steel"], zero: ["ghost"] },
  fire:     { x2: ["grass", "ice", "bug", "steel"], half: ["fire", "water", "rock", "dragon"], zero: [] },
  water:    { x2: ["fire", "ground", "rock"], half: ["water", "grass", "dragon"], zero: [] },
  electric: { x2: ["water", "flying"], half: ["electric", "grass", "dragon"], zero: ["ground"] },
  grass:    { x2: ["water", "ground", "rock"], half: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"], zero: [] },
  ice:      { x2: ["grass", "ground", "flying", "dragon"], half: ["fire", "water", "ice", "steel"], zero: [] },
  fighting: { x2: ["normal", "ice", "rock", "dark", "steel"], half: ["poison", "flying", "psychic", "bug", "fairy"], zero: ["ghost"] },
  poison:   { x2: ["grass", "fairy"], half: ["poison", "ground", "rock", "ghost"], zero: ["steel"] },
  ground:   { x2: ["fire", "electric", "poison", "rock", "steel"], half: ["grass", "bug"], zero: ["flying"] },
  flying:   { x2: ["grass", "fighting", "bug"], half: ["electric", "rock", "steel"], zero: [] },
  psychic:  { x2: ["fighting", "poison"], half: ["psychic", "steel"], zero: ["dark"] },
  bug:      { x2: ["grass", "psychic", "dark"], half: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"], zero: [] },
  rock:     { x2: ["fire", "ice", "flying", "bug"], half: ["fighting", "ground", "steel"], zero: [] },
  ghost:    { x2: ["psychic", "ghost"], half: ["dark"], zero: ["normal"] },
  dragon:   { x2: ["dragon"], half: ["steel"], zero: ["fairy"] },
  dark:     { x2: ["psychic", "ghost"], half: ["fighting", "dark", "fairy"], zero: [] },
  steel:    { x2: ["ice", "rock", "fairy"], half: ["fire", "water", "electric", "steel"], zero: [] },
  fairy:    { x2: ["fighting", "dragon", "dark"], half: ["fire", "poison", "steel"], zero: [] }
};

/* 按 key 快速取属性对象 */
window.PK.byKey = function (key) {
  for (var i = 0; i < window.PK.TYPES.length; i++) {
    if (window.PK.TYPES[i].key === key) return window.PK.TYPES[i];
  }
  return null;
};
