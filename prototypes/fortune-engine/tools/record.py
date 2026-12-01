import asyncio, glob, os, subprocess, time
from playwright.async_api import async_playwright
import os as _os
OUT = _os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))), 'media')
PORT = _os.environ.get('PORT', '8931')  # serve ../public with: python3 -m http.server $PORT
import tempfile
TMP = _os.path.join(tempfile.gettempdir(), 'fe_vid')
async def main():
    os.makedirs(TMP, exist_ok=True)
    for f in glob.glob(TMP + '/*'): os.remove(f)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 720})
        pg = await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg)
        frames = []
        import base64
        async def on_frame(ev):
            frames.append((ev['metadata']['timestamp'], ev['data']))
            await cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']})
        cdp.on('Page.screencastFrame', lambda ev: asyncio.ensure_future(on_frame(ev)))
        t0 = time.time()
        await pg.goto(f'http://localhost:{PORT}/?mute=1')
        await pg.wait_for_function('window.FE_READY === true', timeout=20000)
        await pg.wait_for_timeout(600)
        await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 88, 'maxWidth': 1280, 'maxHeight': 720, 'everyNthFrame': 1})
        await pg.wait_for_timeout(1200)
        await pg.click('#betDown'); await pg.wait_for_timeout(500)
        await pg.click('#betUp'); await pg.wait_for_timeout(1300)
        await pg.evaluate('FE.force("lose")'); await pg.click('#leverHit'); await pg.wait_for_timeout(3600)
        await pg.evaluate('FE.force("big")'); await pg.click('#spinBtn'); await pg.wait_for_timeout(8500)
        await cdp.send('Page.stopScreencast')
        await ctx.close(); await b.close()
    frames.sort()
    lines = []
    for i, (ts, data) in enumerate(frames):
        fn = f'{TMP}/f{i:05d}.jpg'; open(fn, 'wb').write(base64.b64decode(data))
        dur = (frames[i + 1][0] - ts) if i + 1 < len(frames) else 0.04
        lines.append(f"file '{fn}'\nduration {max(dur, 0.001):.4f}")
    lines.append(f"file '{TMP}/f{len(frames)-1:05d}.jpg'")
    open(f'{TMP}/list.txt', 'w').write('\n'.join(lines))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/list.txt', '-t', '16', '-vf', 'fps=30,scale=1280:720', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', f'{OUT}/fortune-engine-spin.mp4'], check=True)
    print('ok frames', len(frames), 'span', frames[-1][0] - frames[0][0])
asyncio.run(main())
