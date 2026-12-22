/**
 * Central Level & Sector Metadata
 * Source of truth for sector names, objectives, durations, and mechanics.
 */

export const LEVEL_METADATA = Object.freeze({
  1: {
    number: 1,
    id: 'sector_01',
    name: 'FIREWALL GATE',
    type: 'CIRCUIT BREACH',
    objective: 'SECTOR 01: FIREWALL GATE // CONNECT THE POWER CIRCUIT',
    standbyObjective: 'SECTOR 01: AWAITING CIRCUIT INITIALIZATION',
    durationSeconds: 90,
    baseScore: 1000,
    timeBonusMultiplier: 10,
    description: 'Rotate circuit tiles to link the power source to the exit.'
  },
  2: {
    number: 2,
    id: 'sector_02',
    name: 'DIGITAL LABYRINTH',
    type: 'GRID ROUTING',
    objective: 'SECTOR 02: DIGITAL LABYRINTH // REACH CORE EXIT NODE',
    standbyObjective: 'SECTOR 02: AWAITING GRID CHANNEL ROUTING',
    durationSeconds: 60,
    baseScore: 1500,
    timeBonusMultiplier: 15,
    description: 'Navigate corrupted memory channels and route the packet safely to the exit node.'
  },
  3: {
    number: 3,
    id: 'sector_03',
    name: 'SIGNAL HUNT',
    type: 'SIGNAL MATCH',
    objective: 'SECTOR 03: SIGNAL HUNT // MATCH THE REFERENCE',
    standbyObjective: 'SECTOR 03: AWAITING SIGNAL SCAN',
    durationSeconds: 150,
    baseScore: 1200,
    timeBonusMultiplier: 15,
    description: 'Match three authentic waveforms among corrupted transmissions.'
  },
  4: {
    number: 4,
    id: 'sector_04',
    name: 'PACKET CORRIDOR',
    type: 'LASER EVASION',
    objective: 'SECTOR 04: PACKET CORRIDOR // EVADE FIREWALL LASER SWEEPS',
    standbyObjective: 'SECTOR 04: AWAITING HAZARD CALIBRATION',
    durationSeconds: 60,
    baseScore: 2000,
    timeBonusMultiplier: 20,
    description: 'Traverse active packet inspection zones while dodging sweeping firewall lasers in real time.'
  },
  5: {
    number: 5,
    id: 'sector_05',
    name: 'ROOT KERNEL',
    type: 'MASTER OVERRIDE',
    objective: 'SECTOR 05: ROOT KERNEL // EXECUTE MASTER OVERRIDE',
    standbyObjective: 'SECTOR 05: AWAITING OVERRIDE PROTOCOL SEQUENCE',
    durationSeconds: 180,
    baseScore: 2500,
    timeBonusMultiplier: 25,
    description: 'Recall sequence echoes, synchronize carrier frequencies, and trigger the emergency root disconnect.'
  },
  6: {number:6,id:'sector_06',name:'BLACKOUT',type:'CLASSIFIED',objective:'BLACKOUT // REPEAT THE MEMORY SEQUENCES',standbyObjective:'CLASSIFIED',durationSeconds:65,baseScore:4000,timeBonusMultiplier:30,description:'Repeat three increasingly long randomized node sequences.'}
});

/**
 * Helper to fetch level metadata safely with fallback
 * @param {number} levelNumber (1-5)
 */
export function getLevelMetadata(levelNumber) {
  const num = Math.min(6, Math.max(1, Number(levelNumber) || 1));
  return LEVEL_METADATA[num] || LEVEL_METADATA[1];
}
