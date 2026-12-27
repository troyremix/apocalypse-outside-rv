'use strict';
require('../helpers/turnout-journey.cjs')({
 "n": 10,
 "name": "外海风场",
 "item": "外海的检修浮标",
 "kit": {
  "wire": 2,
  "steel": 1
 },
 "goods": {
  "steel": 3,
  "wire": 1
 },
 "filter": 1833,
 "change": 42
}).catch(e=>{console.error(e);process.exitCode=1});
