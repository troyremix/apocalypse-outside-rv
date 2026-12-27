'use strict';
require('../helpers/turnout-journey.cjs')({
 "n": 12,
 "name": "雾港花房",
 "item": "花房门口的保种盒",
 "kit": {
  "wire": 1,
  "cloth": 1
 },
 "goods": {
  "green": 4,
  "rep": 1
 },
 "filter": 2153,
 "change": 39
}).catch(e=>{console.error(e);process.exitCode=1});
