'use strict';
const {checkStops}=require('../helpers/seasonal-stops.cjs');
checkStops([
 [3,'strip','信号机',{wire:2,steel:1},{wire:4,fuel:2},[[0,[.423,.134,.416,.427],.039],[1,[.213,.103,.571,.681],.12]]],
 [6,'forest','屋檐下的猫窝',{cloth:3,food:1},{food:2,rep:2},[[1,[.525,.113,.328,.583],.129]]]
]).catch(e=>{console.error(e);process.exitCode=1})
