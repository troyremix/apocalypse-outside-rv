'use strict';
// Ordinary offline playtests start or resume through the same title controls as a player.
// Earlier releases and the dedicated preview/measurement links enter the 3D scene directly.
async function enterGame(page){
 const url=new URL(page.url());
 if(url.protocol!=='file:'||['#playtest','#performance','#snow'].includes(url.hash))return;
 const home=page.locator('#homeScreen');
 if(!await home.count())return;
 await page.locator('#homeScreen:visible,#load.done').first().waitFor({state:'attached',timeout:90000});
 if(!await home.isVisible())return;
 const resume=home.locator('#homeContinue');
 if(await resume.isVisible())await resume.click();
 else await home.locator('#homeNew').click()
}
module.exports={enterGame};
