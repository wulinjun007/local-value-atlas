from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, time,json
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8798/'
live='github.io' in base
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 ctx=b.new_context(viewport={'width':1360,'height':850},reduced_motion='reduce',accept_downloads=True)
 p=ctx.new_page()
 p.set_default_timeout(9000)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r: errors.append((r.url,r.status)) if r.status>=400 else None)
 def go(page,sel):
  p.goto(base+page,wait_until="domcontentloaded",timeout=40000)
  p.wait_for_selector(sel)
  print('Loaded',p.title(),flush=True)
 def checksize():
  for width in [320,390,768,910,1360]:
   p.set_viewport_size({'width':width,'height':850})
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,p.url)
 def download(sel):
  with p.expect_download(timeout=12000) as info:p.locator(sel).click()
  return Path(info.value.path()).read_text()
 go('', '#gap:not(:empty)')
 checksize()
 assert '50 元' in p.locator('#gap').inner_text()
 assert p.locator('.cover img').evaluate('e=>e.complete && e.naturalWidth>100')
 p.locator('#capacity').fill('19')
 assert '1,220' in p.locator('#gap').inner_text() or '1220' in p.locator('#gap').inner_text()
 p.locator('#fee').fill('1100')
 p.click('#carry-volume')
 assert p.locator('#fee').input_value()=='1100'
 p.locator('#fee').fill('1200')
 assert p.locator('#orders').input_value()=='19'
 assert '20' in p.locator('#result-one').inner_text()
 p.locator('#orders').fill('10')
 assert '700' in p.locator('#result-one').inner_text()
 assert '700' in download('#export-calc')
 p.locator('[data-calc-mode="personal"]').click()
 assert '实际时薪' in download('#export-calc')
 p.click('#show-all-opportunities')
 assert p.locator('[data-open-opportunity]').count()==13
 for j in range(13):
  p.locator('[data-open-opportunity]').nth(j).click()
  assert p.locator('#detail-title').inner_text()
  p.keyboard.press('Escape')
 p.locator('[data-compare]').first.check(); p.locator('[data-compare]').nth(1).check()
 p.click('#open-compare');p.keyboard.press('Escape');p.click('#clear-compare')
 p.locator('#plan-city').fill('演示地区');p.click('#save-plan');p.reload(wait_until='domcontentloaded')
 assert p.locator('#plan-city').input_value()=='演示地区'
 assert '演示地区' in download('#download-plan')
 p.click('#clear-plan')
 assert p.locator('.source-row').count()==10 and p.locator('.project-card').count()==8
 go('guide.html','#expert h2')
 checksize()
 for n in ('#expert section','#questions-list details','[data-role]','#checks label','#cites a'):
  assert p.locator(n).count()=={'#expert section':4,'#questions-list details':7,'[data-role]':4,'#checks label':20,'#cites a':5}[n]
 for j in range(4):p.locator('[data-role]').nth(j).click()
 p.locator('[data-check]').first.check()
 p.locator('[data-list="models"]').click()
 assert p.locator('[data-check]').count()==20
 p.locator('[data-check]').first.check()
 assert len(download('#export-review').splitlines())==2
 go('workbench.html#demo','[data-detail]')
 checksize()
 assert p.locator('[data-detail]').count()==20
 assert p.locator('#play').is_hidden()
 for branch,end in [('normal',3),('timeout',4),('return',4)]:
  p.locator('[data-route="'+branch+'"]').click()
  for x in range(end): p.click('#next')
  assert p.locator('#frame .draft').count()==2
  if branch=='return': assert 'A05 · v2' in p.locator('#frame').inner_text()
  p.click('#next')
 p.emulate_media(reduced_motion='no-preference')
 p.click('#play');p.wait_for_timeout(3770);assert '四条' in p.locator('#frame').inner_text()
 p.click('#play')
 p.emulate_media(reduced_motion='reduce')
 p.locator('#find').fill('nothing-foobar');p.click('#restore')
 for j in range(20):
  p.locator('[data-detail]').nth(j).click()
  assert p.locator('#project .flow li').count()==4
  assert 'sample.json' in p.locator('#task').inner_text(),(j,p.locator('#task').inner_text())
  assert p.locator('.proofs a').count()>=1
  p.keyboard.press('Escape')
  assert p.evaluate('document.activeElement.dataset.detail')==str(j)
 p.locator('video').evaluate('v=>{v.muted=true;return v.play()}')
 p.wait_for_timeout(700)
 print(p.locator('video').evaluate('v=>[v.duration,v.currentTime, v.videoWidth]'))
 assert p.locator('video').evaluate('v=>v.duration>18 && v.currentTime>0 && v.videoWidth==1280')
 p.set_viewport_size({'width':390,'height':850})
 p.click('#menu-toggle');p.click('#mobile-nav a[href="./guide.html"]')
 p.wait_for_selector('#rewrite:not(:empty)')
 print('Errors',errors)
 assert not errors,errors
 b.close()
 print('PASS',flush=True)
