export const LEVEL_METADATA=Object.freeze(Object.fromEntries([
[1,'IGNITION','ENERGY RESTORE',45,1000,10,'Tap four glowing energy nodes.'],
[2,'LABYRINTH','MAZE RUN',100,1500,15,'Find the green exit and collect energy shards.'],
[3,'ANOMALY','ODD ONE OUT',65,1700,15,'Find the different symbol in four rounds.'],
[4,'OVERDRIVE','SURVIVAL',45,2000,20,'Dodge incoming packets for 24 seconds.'],
[5,'SINGULARITY','CORE STRIKE',100,2500,25,'Time nine strikes across three boss phases.'],
[6,'BLACKOUT','CLASSIFIED',65,4000,30,'Repeat increasingly long randomized node sequences.']
].map(([number,name,type,durationSeconds,baseScore,timeBonusMultiplier,description])=>[number,{number,id:'sector_0'+number,name,type,objective:description,standbyObjective:'AWAITING INITIALIZATION',durationSeconds,baseScore,timeBonusMultiplier,description}])));export function getLevelMetadata(n){return LEVEL_METADATA[Math.max(1,Math.min(6,Number(n)||1))]||LEVEL_METADATA[1];}