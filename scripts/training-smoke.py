"""Run with python and Playwright against a local npm start on port 8195."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page(viewport={'width':1440,'height':900})
 t.set_default_timeout(4000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda d:(print('DIALOG',d.message[:90]),d.dismiss()))
 base='http://localhost:8195'
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
 t.goto(base+'/',wait_until='domcontentloaded')
 t.wait_for_timeout(1200)

 f=t.frame_locator('#estate-shell iframe')
 def frame():return t.frame(url=base+'/estate.html')
 def open_room(i):
  f.locator('nav button').nth(i).click()
 def reopen():
  t.locator('#estate-entry').evaluate('e=>e.click()')
  f.locator('h1').wait_for()
 open_room(1)
 f.get_by_text('All tools  +',exact=True).click()
 f.get_by_text('Read Anything',exact=True).click()
 t.locator('#read-anything-paste').click()
 t.locator('#paste-title').fill('Seminar test')
 t.locator('#paste-content').fill('A guest arrived at the door. The host offered bread and wine before asking his name. '*40)
 t.locator('#paste-open').click()
 t.wait_for_timeout(1000)
 print(t.locator('#app').inner_text()[:160])
 print(t.evaluate('[state.title,state.index,state.words.length]'))
 t.evaluate("MSGWorkspaceExperiment.openLearning('training')")
 print(t.evaluate("MarkSetGoTrainingLab.version"))
 t.locator('#tl-start-check').click()
 t.wait_for_timeout(31000)
 print(t.evaluate('[state.index,state.runToken]'),errors)
 t.locator('#tl-diagnostic textarea').fill('hello')
 t.locator('#tl-diagnostic button').first.click()
 t.locator('#tl-diagnostic input').fill('80')
 t.locator('#tl-diagnostic form button').click()
 result=t.evaluate('MarkSetGoTrainingLab.getProgress().assessments[0]')
 assert result['source']=='timed' and result['comprehension']==80
 assert result['wordCount']>10 and 29<=result['seconds']<=33
 assert not errors,errors
 print(result)
 b.close()
