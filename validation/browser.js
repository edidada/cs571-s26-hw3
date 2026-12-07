async (page) => {
  let checks = 0;
  const assert = (ok, label) => {if (!ok) throw new Error(label); checks++;};
  const samples = [
    {name:'Tuna',img:'https://fixture.invalid/tuna.svg',price:.99,description:'A saltwater fish.',nutrition:{calories:130,protein:'28g'}},
    {name:'Thyme',img:'https://fixture.invalid/thyme.svg',price:2.45,description:'A fragrant herb.',nutrition:{calories:0}},
    {name:'Bagel',img:'https://fixture.invalid/bagel.svg',price:1.5,description:'Fresh bread.',nutrition:{calories:250,fat:'2g',carbohydrates:'48g',protein:'9g'}}
  ];
  let sample = samples[0];
  let fail = false;
  const errors = [];
  const logs = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {if (msg.type() === 'log') logs.push(msg.args()[0].jsonValue());});
  await page.route('https://cdn.jsdelivr.net/**', route => route.fulfill({status:200,contentType:'text/css',body:''}));
  await page.route('https://fixture.invalid/**', route => route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><rect width="240" height="160" fill="#eac79a"/><text x="80" y="85">Fixture</text></svg>'}));
  await page.route('https://cs571api.cs.wisc.edu/**', async route => {
    if (route.request().url().endsWith('badgerguard.js')) {
      await route.fulfill({contentType:'application/javascript',body:'window.CS571 = {getBadgerId: () => "fixture-only"};'});
    } else {
      assert(route.request().headers()['x-cs571-id']==='fixture-only','API request header');
      await route.fulfill({status:fail?503:200,contentType:'application/json',body:JSON.stringify(sample)});
    }
  });
  for (const item of samples) {
    sample = item;
    await page.goto('http://127.0.0.1:8765');
    await page.getByRole('heading',{name:item.name,exact:true}).waitFor();
    assert(await page.getByText(`$${item.price.toFixed(2)}`,{exact:true}).count()===1,'price formatted');
    assert(await page.getByText(item.description,{exact:true}).count()===1,'description displayed');
    const img=page.getByAltText(item.name,{exact:true});
    await img.evaluate(image => image.decode());
    assert(await img.getAttribute('src')===item.img,'image source and alt');
    assert(await page.locator('table').count()===0,'nutrition initially hidden');
    for(let i=0;i<4;i++) {
      await page.getByRole('button',{name:'Show Nutrition Facts',exact:true}).click();
      const button=page.getByRole('button',{name:'Hide Nutrition Facts',exact:true});
      assert(await button.getAttribute('aria-expanded')==='true','expanded control');
      assert(JSON.stringify(await page.locator('thead th').allTextContents())===JSON.stringify(['Calories','Fat','Carbohydrates','Protein']),'header order');
      const expected=[String(item.nutrition.calories),item.nutrition.fat??'0g',item.nutrition.carbohydrates??'0g',item.nutrition.protein??'0g'];
      assert(JSON.stringify(await page.locator('tbody td').allTextContents())===JSON.stringify(expected),'nutrition including missing macros');
      assert(await page.locator('.card .btn').count()===1 && await page.locator('.card .table').count()===1,'Bootstrap card button table');
      if(i===0)await page.screenshot({path:`output/playwright/${item.name.toLowerCase()}.png`,fullPage:true});
      await button.click();
      assert(await page.locator('table').count()===0,'table removed after hide');
    }
  }
  assert((await Promise.all(logs)).some(value=>JSON.stringify(value)===JSON.stringify(samples[0])),'API body logged');
  fail=true;
  await page.reload();
  await page.getByRole('alert').waitFor();
  assert(await page.getByText("Today's feature is still loading...").count()===0,'failure does not leave loading forever');
  assert(errors.length===0,'no uncaught page exceptions');
  return {marker:'HW3_BROWSER_CHECKS_PASSED',checks,api:'explicit intercepted fixture; real ID/API/Gradescope pending'};
}
