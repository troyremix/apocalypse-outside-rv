'use strict';
require('../helpers/turnout-journey.cjs')({
 "n": 11,
 "name": "余烬林场",
 "item": "消防车短波台",
 "kit": {
  "steel": 1,
  "wire": 1
 },
 "goods": {
  "cloth": 3,
  "water": 2
 },
 "filter": 2023,
 "change": 29
}).catch(e=>{console.error(e);process.exitCode=1});
