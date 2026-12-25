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
 def ask(q):
  return t.evaluate('q=>MSGReaderIntelligence.answer(q)',q)
 assert 'Seminar test' not in ask('What am I reading?')
 assert 'Enable' in ask('Am I improving?')
 assert not ask('Explain the opening passage')
 t.evaluate('MarkSetGoTrainingLab.setWpm(325)')
 assert '325' in ask('What is my WPM?')
 t.evaluate('MarkSetGoAskMarkHub.open()')
 composer=t.locator('[data-askmark-input]:visible').first
 composer.fill('What is my WPM?')
 composer.press('Enter')
 t.get_by_text('Your selected pace is 325 WPM.',exact=False).first.wait_for()
 t.evaluate('renderProfilePreferences()')
 t.locator('[data-insight=training]').evaluate('el=>el.click()')
 assert 'baseline' in ask('What should I practice?')
 t.evaluate("""() => {
   const assessments = [[250,'highlight'],[230,'highlight'],[210,'flash'],[200,'flash']]
     .map(([wpm,mode])=>({wpm,mode,source:'timed',comprehension:80,effective:wpm*.8,at:new Date().toISOString()}));
   localStorage.setItem('markSetGoTrainingLabV1', JSON.stringify({assessments}));
 }""")
 t.reload(wait_until='domcontentloaded')
 assert '184 to 200' in ask('Am I improving?')
 assert 'highlight 192' in ask('What reading mode works best for me?')
 assert 'Active Recall' in ask('What should I practice?')
 assert not errors,errors
 print('Local companion, permissions, progress and mode comparisons passed')
 b.close()
