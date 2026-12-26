'use strict';
const {checkStops}=require('../helpers/seasonal-stops.cjs');
checkStops([
 [2,'plow','蓝色冷藏箱',{cloth:2,steel:1},{green:4,food:3},[[0,[.26,.332,.418,.366],.09],[1,[.571,.244,.271,.507],.115]]],
 [4,'vista','半山观测镜',{wire:1,steel:1},{cash:29,rep:1},[[0,[.303,.351,.377,.29],.045],[1,[.374,.112,.359,.596],.038]]]
]).catch(e=>{console.error(e);process.exitCode=1})
