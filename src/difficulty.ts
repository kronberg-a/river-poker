import type {Difficulty} from './engine';
export const DIFFICULTIES:Difficulty[]=['easy','medium','hard','expert','master'];
export const DIFFICULTY_HELP:Record<Difficulty,string>={easy:'Relaxed play, more room to learn.',medium:'A balanced challenge at every street.',hard:'Selective hands and tougher decisions.',expert:'Deeper equity estimates, position and careful chip management.',master:'More precise estimates, pressure-aware ranges and public-card memory.'};
export const advanced=(d:Difficulty)=>d==='expert'||d==='master';
