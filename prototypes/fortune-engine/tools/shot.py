import sys, asyncio, json
from playwright.async_api import async_playwright
import os as _os
OUT = _os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))), 'media')
PORT = _os.environ.get('PORT', '8931')  # serve ../public with: python3 -m http.server $PORT
async def main():
    url = next((a for a in sys.argv[1:] if a.startswith('http')), None) or f'http://localhost:{PORT}/?mute=1'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        for name, vp, mob in [('desktop', {'width': 1600, 'height': 900}, False), ('mobile', {'width': 390, 'height': 844}, True)]:
            ctx = await b.new_context(viewport=vp, device_scale_factor=2 if mob else 1, is_mobile=mob, has_touch=mob)
            pg = await ctx.new_page()
            logs = []
            pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
            pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
            await pg.goto(url)
            try:
                await pg.wait_for_function('window.FE_READY === true', timeout=20000)
            except Exception as e:
                print('NOT READY', logs); raise
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'{OUT}/{name}.png')
            dims = await pg.evaluate('({sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, bar: document.getElementById("bar").getBoundingClientRect().bottom, ih: innerHeight})')
            print(name, dims)
            if '--spin' in sys.argv:
                await pg.evaluate('FE.force("big"); FE.spin()')
                await pg.wait_for_timeout(1000); await pg.screenshot(path=f'{OUT}/_{name}_spinning.png')
                await pg.wait_for_timeout(2600); await pg.screenshot(path=f'{OUT}/_{name}_win.png')
                await pg.wait_for_timeout(3500); await pg.screenshot(path=f'{OUT}/_{name}_win2.png')
            if '--extra' in sys.argv:
                await pg.evaluate('FE.force("bonus"); FE.spin()')
                await pg.wait_for_timeout(4500); await pg.screenshot(path=f'{OUT}/_{name}_bonus.png')
                await pg.click('#bonus .chest[data-i="1"]'); await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/_{name}_bonus2.png')
                await pg.click('#bonusDone'); await pg.wait_for_timeout(300)
                await pg.evaluate('FE.force("jackpot"); FE.spin()')
                await pg.wait_for_timeout(3300); await pg.screenshot(path=f'{OUT}/_{name}_jackpot.png')
                await pg.wait_for_timeout(6000)
                await pg.evaluate('FE.force("lose"); FE.spin()')
                await pg.wait_for_timeout(3300); await pg.screenshot(path=f'{OUT}/_{name}_lose.png')
                await pg.click('#infoBtn'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/_{name}_info.png')
            for l in logs: print('  ', l)
            await ctx.close()
        await b.close()
asyncio.run(main())
