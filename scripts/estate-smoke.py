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

 print(f.locator('h1').inner_text())
 for w,h in [(390,844),(1440,900)]:
  t.set_viewport_size(dict(width=w,height=h))
  for i in range(8):
   open_room(i)
   assert frame().evaluate('document.body.scrollWidth<=innerWidth')
   if i in [0,2,7]:
    t.wait_for_timeout(600)
    assert f.locator('#view img').evaluate('img=>img.naturalWidth>0')
 for mode in ['quiz','authors','cipher']:
  frame().evaluate("act('"+mode+"')")
  if mode=='quiz':f.get_by_text('THE ODYSSEY',exact=True).click()
  for j in range(5):
   if mode=='cipher':f.get_by_text('Reveal answer').click()
   else:f.locator('article>button').first.click()
   f.locator('article>button').first.click()
  print(mode,f.locator('h2').inner_text())
  f.locator('#close').click()

 open_room(0)
 f.locator('#tools button').first.click()
 f.get_by_text('Add a work from the collection').click()
 f.locator('article input').first.fill('Crito')
 f.get_by_text('Add session',exact=True).click()
 assert f.locator('h2').inner_text()=='Crito'
 f.get_by_text('Mark session complete').click()
 assert '1 / 12' in f.locator('small').last.inner_text()
 f.locator('#close').click()
 f.locator('#profile').click()
 f.locator('[name=seat0]').fill('Aristotle')
 f.get_by_text('Save council').click()
 f.get_by_text('Great Books program',exact=True).last.click()
 f.get_by_text('2 · The Odyssey',exact=False).click()
 f.get_by_text('Write a response').click()
 f.locator('textarea').fill('Guest friendship')
 f.get_by_text('Return to session').click()
 f.get_by_text('Discuss with the Council').click()
 t.wait_for_timeout(600)
 assert 'name' in t.locator('#symposium-topic').input_value()
 assert t.locator('[data-symposium-person]:checked').count()==5
 print('five guests, correct seminar topic')
 t.locator('.brand').first.click()
 open_room(4)
 f.get_by_text('All tools  +',exact=True).click()
 f.get_by_text('Seminar journal').click()
 assert f.locator('textarea').input_value()=='Guest friendship'
 print('journal persisted')
 f.locator('#close').click()
 open_room(1)
 f.locator('#tools button').first.click()
 t.locator('#great-books-filter').fill('The Odyssey')
 assert t.locator('[data-great-book-card]:visible').count()==1
 t.locator('.brand').first.click()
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
 t.locator("#start-reader").click()
 t.wait_for_timeout(1550)
 t.locator("#pause-reader").click()
 before=t.evaluate('[state.title,state.index,state.words.length]')
 assert before[2]>100
 assert before[1]>0
 t.locator('.brand').first.click()
 open_room(2)
 f.locator('#exit').click()
 assert before==t.evaluate('[state.title,state.index,state.words.length]')
 t.locator('.brand').first.click()
 open_room(2)
 f.locator('#tools button').first.click()
 t.wait_for_timeout(1200)
 print('council',t.locator('[data-symposium-person]:checked').count())
 print('reader',t.evaluate('[state.title,state.index,state.words.length]'))
 assert before==t.evaluate('[state.title,state.index,state.words.length]')
 assert t.locator('[data-symposium-person]:checked').count()==5
 assert not errors,errors
 b.close()
