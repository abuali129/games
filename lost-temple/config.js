// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is choosing the right natural force fun, with the lesson unnoticed?
// Date: 2026-12-26
// Every tuning value lives here, each with value, min, max and step, read live through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  hearts: { value: 5, min: 3, max: 9, step: 1 },              // hero's hearts
  speed: { value: 5.4, min: 3, max: 9, step: 0.2 },           // metres a second
  roll_speed: { value: 11.5, min: 7, max: 16, step: 0.5 },
  roll_time: { value: 0.32, min: 0.2, max: 0.6, step: 0.02 }, // seconds, nothing hurts meanwhile
  roll_wait: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },
  sword_reach: { value: 2.1, min: 1.4, max: 3, step: 0.1 },
  sword_wait: { value: 0.34, min: 0.2, max: 0.8, step: 0.02 },
  safe_time: { value: 1.1, min: 0.4, max: 2, step: 0.1 },     // no second hit for this long
  foe_speed: { value: 1, min: 0.5, max: 1.6, step: 0.05 },    // all guardians
  warn_time: { value: 1, min: 0.6, max: 1.8, step: 0.05 },    // how long guardians warn before a blow
  hot_hp: { value: 9, min: 3, max: 18, step: 3 },             // hot guardian: three hits each time it cracks
  crack_time: { value: 5, min: 3, max: 9, step: 0.5 },        // seconds its armour stays cracked
  storm_rest: { value: 6, min: 3, max: 10, step: 0.5 },       // seconds the storm rests near the ground
  wind_push: { value: 2.1, min: 0, max: 4, step: 0.1 },       // last stage, falls with every tree
  heart_chance: { value: 0.45, min: 0, max: 1, step: 0.05 },  // a pot or a guardian drops a heart
};
