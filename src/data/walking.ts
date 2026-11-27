/**
 * Walking minutes between building entrances (ground floor), from the team's input package
 * (02_data/walking_times.json). Symmetric; same building = 0. JMSB uses the id "MB".
 * Note: the package has no EV ↔ CL value, so that route shows no verdict.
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
]
