// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is bringing each creature's number to exactly 7 fun, with the chemistry unnoticed?
// Date: 2026-12-27
// Every tuning value lives here, each with value, min, max and step, read live through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  hearts: { value: 6, min: 3, max: 9, step: 1 },              // hero's hearts
  speed: { value: 5.6, min: 3, max: 9, step: 0.2 },           // metres a second
  roll_speed: { value: 12, min: 7, max: 16, step: 0.5 },
  roll_time: { value: 0.3, min: 0.2, max: 0.6, step: 0.02 },  // seconds, nothing hurts meanwhile
  roll_wait: { value: 0.5, min: 0.2, max: 1.5, step: 0.05 },
  shot_speed: { value: 15, min: 8, max: 25, step: 1 },
  shot_wait: { value: 0.2, min: 0.1, max: 0.6, step: 0.02 },  // seconds between shots
  charge_time: { value: 0.45, min: 0.25, max: 1, step: 0.05 },// hold this long for a strong shot
  strong: { value: 3, min: 2, max: 4, step: 1 },              // how far a strong shot moves the number
  safe_time: { value: 1.2, min: 0.4, max: 2, step: 0.1 },     // no second hit for this long
  foe_speed: { value: 1, min: 0.5, max: 1.6, step: 0.05 },    // all creatures
  warn_time: { value: 1, min: 0.6, max: 1.8, step: 0.05 },    // how long creatures warn before a blow
  bomb_wait: { value: 3, min: 1, max: 8, step: 0.5 },         // seconds before the next sodium bomb
  shield_time: { value: 3.5, min: 1, max: 8, step: 0.5 },     // helium shield lasts
  shield_wait: { value: 10, min: 4, max: 20, step: 1 },
  open_time: { value: 7, min: 3, max: 12, step: 0.5 },        // seconds a boss stays open after reaching 7
  bridge_time: { value: 9, min: 5, max: 20, step: 1 },        // seconds before the iron bridge rusts away
  leak_time: { value: 40, min: 20, max: 90, step: 5 },        // seconds to close the three taps
  react_time: { value: 80, min: 40, max: 150, step: 5 },      // seconds to finish the reaction
  heart_chance: { value: 0.4, min: 0, max: 1, step: 0.05 },   // a crate or a creature drops a heart
};
