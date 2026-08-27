const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('pageerror', err => {
    console.log('PAGE ERROR:', err.toString());
  });
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('CONSOLE ERROR:', msg.text());
    }
  });

  try {
    await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 10000 });
  } catch(e) {
    console.log('Goto error (ignoring):', e);
  }
  
  await new Promise(r => setTimeout(r, 2000));

  const guestBtn = await page.$$("::-p-xpath(//button[contains(., 'Continuar como invitado')])");
  if (guestBtn.length > 0) {
    await guestBtn[0].click();
  }

  await new Promise(r => setTimeout(r, 1000));
  
  const noticiasBtn = await page.$$("::-p-xpath(//button[contains(., 'Noticias')])");
  if (noticiasBtn.length > 0) {
    await noticiasBtn[0].click();
  }

  await new Promise(r => setTimeout(r, 1000));
  
  const heroCard = await page.$('div.cursor-pointer');
  if (heroCard) {
    await heroCard.click();
  }

  await new Promise(r => setTimeout(r, 2000));
  
  console.log('Test complete.');
  await browser.close();
})();
