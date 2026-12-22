// Run after generating both demo outputs. No network access is needed.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function checkOpening(page, width) {
    await page.setViewportSize({width, height: 844});
    const result = await page.evaluate(() => {
        const fixture = document.createElement('template');
        fixture.innerHTML = opening({
            lead: '示例', body: '在同一段文字里 放两句长短不同的话\n第二句短一些',
            thought: '第一小节 是*起点*的标记\n下一段旋律 是*第二段*的标记',
            motifIntro: '然后 回到最开始的那一小节', change: '结束'
        });
        const rows = [...fixture.content.querySelectorAll('.opening-line')];
        const nodes = [...fixture.content.children];
        document.querySelector('#c-seed').prepend(fixture.content);
        const together = rows.every(row =>
            row.offsetHeight < 1.5 * parseFloat(getComputedStyle(row).lineHeight)
            && row.scrollWidth <= row.clientWidth);
        const cols = rows.filter(row => row.querySelector('em')).map(row =>
            ['.thought-end', 'em'].map(s => Math.round(row.querySelector(s).getBoundingClientRect().left)));
        const words = rows.map(row => row.textContent);
        nodes.forEach(node => node.remove());
        return {together, cols, words};
    });
    assert.deepEqual(result.words, ['在同一段文字里 放两句长短不同的话', '第二句短一些',
        '第一小节 是起点的标记', '下一段旋律 是第二段的标记', '然后 回到最开始的那一小节', '结束']);
    assert(result.together, 'Opening lines wrapped or overflowed at ' + width);
    assert.equal(result.cols.length, 2);
    assert.deepEqual(result.cols[0], result.cols[1]);
}

async function check(browser, filename) {
    const page = await browser.newPage({reducedMotion: 'reduce'});
    const errors = [];
    page.setDefaultTimeout(6000);
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, route => {
        errors.push('Unexpected remote resource');
        return route.abort();
    });
    const click = query => page.locator(query).first().click();
    const playing = id => page.waitForFunction(id => active === id && !a.paused && a.currentTime > .05, id);
    try {
        await page.goto(pathToFileURL(path.resolve(__dirname, '..', filename)).href);
        assert.deepEqual(errors, []);
        // Editorial spacing must not change source text, chord syntax or search.
        assert.deepEqual(await page.evaluate(() => [
            typeset('甲，乙。丙？'), typeset('V1.2　0:08　C/E'),
            searchKey('A · B') === searchKey('A B'),
            DB.studies.n1.memo, by('takeMemo').textContent
        ]), ['甲 乙　丙', 'V1.2　0:08　C/E', true, '点击文字，试听时间轴定位。', '点击文字 试听时间轴定位']);
        assert.doesNotMatch(await page.locator('main').textContent(), /[。，、·“”《》]/);
        await click('#homeLyrics');
        assert.equal(await page.locator('dialog[open] #poem').textContent(), '排版测试');
        assert.equal(await page.locator('#paper button, [data-poem]').count(), 0);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('[data-audio="seed"] small').count(), 0);
        await click('#mHero');
        await playing('r3a');
        await click('nav a[href="#home"]');
        const sceneTime = await page.evaluate(() => a.currentTime);
        for (const skin of ['christmas', 'newyear', 'original']) {
            await click('[data-scene=' + skin + ']');
            assert.equal(await page.locator('#skins [aria-pressed=true]').getAttribute('data-scene'), skin);
            assert.equal(await page.evaluate(() => document.documentElement.dataset.skin), skin);
            assert.equal(await page.locator('.coverFade').count(), 0);
        }
        await page.waitForFunction(t => active === 'r3a' && !a.paused && a.currentTime > t + .05, sceneTime);
        const pos = await page.evaluate(() => a.currentTime);
        await click('#homeLyrics');
        await page.waitForFunction(t => !a.paused && a.currentTime > t + .12, pos);
        await click('#close');
        await click('[data-print=r3p]');
        await playing('r3p');
        await click('[data-part="4"]');
        await page.waitForFunction(() => a.currentTime >= 12);
        await click('.mBack a[href="#r02"]');
        await click('[data-version="5"]');
        await playing('r5g');
        await click('[data-mix=o]');
        await playing('n5');
        await click('#toggle');
        await page.setViewportSize({width: 390, height: 844});
        await click('nav a[href="#home"]');
        await click('[data-scene=newyear]');
        assert(await page.locator('#mobileMotion').isVisible());
        await click('#homeLyrics');
        assert(await page.locator('#poem').isVisible());
        await click('#close');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        for (const width of [390, 320]) await checkOpening(page, width);
        assert.deepEqual(errors, []);
        console.log('PASS', filename);
    } catch (err) {
        console.error(errors.slice(0, 3));
        throw err;
    } finally {
        await page.close();
    }
}

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROME || undefined, headless: true,
        args: ['--mute-audio', '--disable-background-networking', '--disable-gpu']
    });
    try {
        await check(browser, 'dist/index.html');
        await check(browser, 'local/demo.html');
    } finally {
        await browser.close();
    }
})().catch(err => {console.error(err.message.slice(0, 500)); process.exitCode = 1;});
