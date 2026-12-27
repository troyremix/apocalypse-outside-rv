'use strict';
const {checkStops}=require('../helpers/seasonal-stops.cjs');
checkStops([
 [9,'wheel','售票亭的检票铃',{steel:1,wire:1},{cloth:2,rep:1},[[0,[.284,.764,.482,.222],.095],[1,[.096,.037,.793,.35],.076]]]
]).catch(e=>{console.error(e);process.exitCode=1})
