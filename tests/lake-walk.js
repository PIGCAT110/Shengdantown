// Test the same on-foot approach as a player. T26+ no longer opens a
// sports menu merely for arriving at location 11.
export async function checkIn(page,travel=false){
  if(travel){
    await page.keyboard.press('m');
    await page.click('#place-11');
  }
  await page.waitForFunction(()=>corner().place===11&&corner().position[2]>-24&&!corner().changing&&!document.body.classList.contains('inArrival'));
  await page.keyboard.down('w');
  try{await page.waitForSelector('#lakeStop');}
  finally{await page.keyboard.up('w');}
  await page.click('#lakeStop');
  await page.waitForSelector('#rink-skill');
}
