'use strict';
const {checkStops}=require('../helpers/seasonal-stops.cjs');
checkStops([
 [1,'metro','漂浮的行李箱',{steel:2,cloth:1},{cloth:4,food:2},[[0,[.304,.16,.413,.426],.18],[1,[.277,.312,.422,.54],.115]]],
 [5,'hotel','近岸航标',{wire:2,cloth:1},{food:5,water:4},[[0,[.134,.438,.494,.323],.18],[1,[.456,.177,.288,.608],.106]]]
]).catch(e=>{console.error(e);process.exitCode=1})
