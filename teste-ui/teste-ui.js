/**
 * Testes UI (headless) do portfólio em https://portifolio-yuri.vercel.app/
 * Outro URL: UI_TEST_URL=https://exemplo.com/ node teste-ui.js
 */
const fs = require('fs');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { expect } = require('chai');

const BASE_URL = (
  process.env.UI_TEST_URL || 'https://portifolio-yuri.vercel.app/'
).trim();

const chromeBinaryPaths = [
  process.env.CHROME_BIN,
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
].filter(Boolean);
const chromeBinary = chromeBinaryPaths.find((path) => fs.existsSync(path));

const options = new chrome.Options();
if (chromeBinary) {
  options.setChromeBinaryPath(chromeBinary);
}
options.excludeSwitches('enable-logging');
options.addArguments('--headless');
options.addArguments('--no-sandbox');
options.addArguments('--disable-dev-shm-usage');
options.addArguments('--window-size=1920,1080');
options.addArguments('--log-level=3');

(async function main() {
  let driver;
  try {
    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    await driver.manage().setTimeouts({
      pageLoad: 60000,
      script: 30000,
    });

    console.log('Abrindo', BASE_URL);
    await driver.get(BASE_URL);

    await driver.wait(until.elementLocated(By.css('body')), 30000);
    await driver.wait(until.titleContains('Yuri'), 20000);

    const titulo = await driver.getTitle();
    console.log('Título:', titulo);
    expect(titulo.toLowerCase(), 'título deve identificar o portfólio').to.include(
      'yuri'
    );
    expect(titulo.toLowerCase()).to.satisfy(
      (t) => t.includes('desenvolvedor') || t.includes('full stack') || t.includes('lima'),
      'título deve mencionar perfil técnico ou nome'
    );

    const corpo = await driver.findElement(By.css('body'));
    expect(await corpo.isDisplayed(), 'documento deve estar visível').to.be.true;

    await driver.wait(
      until.elementLocated(By.css('header, nav, main, [role="main"]')),
      15000
    );
    const landmark = await driver.findElement(
      By.css('header, nav, main, [role="main"]')
    );
    expect(await landmark.isDisplayed(), 'estrutura principal visível').to.be
      .true;
    console.log('Landmark (header/nav/main) visível.');

    const links = await driver.findElements(By.css('a[href]'));
    expect(links.length, 'página deve ter âncoras navegáveis').to.be.above(0);
    console.log('Âncoras encontradas:', links.length);

    console.log('Testes do portfólio: OK');
    await driver.quit();
  } catch (err) {
    if (driver) {
      try {
        await driver.quit();
      } catch (_) {
        /* ignore */
      }
    }
    throw err;
  }
})();
