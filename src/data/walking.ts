/**
 * Walking minutes between building entrances (ground floor), from the team's input package
 * (02_data/walking_times.json). Symmetric; same building = 0. JMSB uses the id "MB".
 * R1-09: EV ↔ CL = 4 min added in Version 2 (team-supplied sample value; known issue I1-01).
 */
export const WALK_PAIRS: [string, string, number][] = [
  ['MB', 'LB', 3],
  ['LB', 'CL', 4],
  ['MB', 'H', 4],
  ['LB', 'H', 3],
  ['H', 'EV', 2.5],
  ['MB', 'GM', 4],
  ['MB', 'CL', 4],
  ['H', 'CL', 3],
  ['MB', 'EV', 3],
  ['LB', 'EV', 3],
  ['H', 'GM', 3],
  ['LB', 'GM', 3],
  ['GM', 'CL', 5],
  ['GM', 'EV', 3],
  ['EV', 'CL', 4], // R1-09
  // Version 3: Loyola buildings restored. Sample values from map distance (about 70 m/min + 1 min), not from the input package.
  ['AD', 'CC', 2],
  ['AD', 'SC', 3],
  ['AD', 'SP', 3],
  ['AD', 'VL', 3],
  ['AD', 'CJ', 2],
  ['CC', 'SC', 3],
  ['CC', 'SP', 3],
  ['CC', 'VL', 3],
  ['CC', 'CJ', 3],
  ['SC', 'SP', 5],
  ['SC', 'VL', 2],
  ['SC', 'CJ', 4],
  ['SP', 'VL', 5],
  ['SP', 'CJ', 3],
  ['VL', 'CJ', 4],
]
