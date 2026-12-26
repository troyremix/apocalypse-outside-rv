'use strict';
const {checkStops}=require('../helpers/seasonal-stops.cjs');
checkStops([
 [7,'cinema','售票亭的放映盒',{wire:2,steel:1},{cash:23,wire:2},[[0,[.31,.121,.396,.74],.21],[1,[.241,.105,.505,.252],.235]]],
 [8,'camp','救援站的值班灯',{wire:2,steel:1},{water:5,rep:2},[[0,[.236,.138,.497,.572],.233],[1,[.176,.685,.672,.303],.091]]]
]).catch(e=>{console.error(e);process.exitCode=1})
