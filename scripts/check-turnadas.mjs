import {JSDOM} from 'jsdom'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {window}=new JSDOM(readFileSync(process.argv[2] || 'dist/index.html','utf8'),{runScripts:'dangerously',beforeParse(w){w.matchMedia=()=>({matches:false})}})
const doc=window.document,id=s=>doc.getElementById(s)
assert.equal(doc.querySelector('.big').textContent,'2 h 30 min')
for(let n=2;n<=99;n++){
 id('team').value=n
 id('team').dispatchEvent(new window.Event('input'))
 assert.equal(doc.querySelectorAll('.shift').length,n)
}
id('reset').click()
id('more').click()
id('more').click()
doc.querySelectorAll('#presets button')[2].click()
id('theme').click()
assert.equal(doc.documentElement.dataset.theme,'dark')
assert.equal(id('team').value,'5')
assert.equal(doc.querySelector('.big').textContent,'3 h')
assert.match(id('summary').textContent, /\+1 día/)
console.log('Turnadas v5 OK')
window.close()
