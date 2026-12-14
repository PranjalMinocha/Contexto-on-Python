const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {dailyIndex, normalize, nextHint} = require('../web/game.js');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../web/data.js'),'utf8'),context);
const {words,puzzles} = context.window.PUZZLE_DATA;
test('all puzzles cover the dictionary with unique ranks and the correct answer',()=>{
  assert.equal(new Set(words).size,words.length);
  assert.equal(puzzles.length,30);
  for (const p of puzzles) {
    assert.equal(p.ranks.length,words.length);
    assert.equal(new Set(p.ranks).size,words.length);
    assert.equal(Math.min(...p.ranks),1);
    assert.equal(Math.max(...p.ranks),words.length);
    assert.equal(p.ranks[words.indexOf(p.id)],1);
  }
});
test('daily selection is stable across UTC day and changes at midnight',()=>{
  assert.equal(dailyIndex(30,new Date('2026-12-14T00:00:00Z')),dailyIndex(30,new Date('2026-12-14T23:59:59Z')));
  assert.equal(dailyIndex(30,new Date('2026-12-15T00:00:00Z')),(dailyIndex(30,new Date('2026-12-14T00:00:00Z'))+1)%30);
});
test('hints always improve the best rank without duplicates and eventually solve',()=>{
  for (const p of puzzles) {
    const guesses=[]; let previous=words.length+1;
    for(let step=0;step<20;step++) {
      const i=nextHint(p,guesses); if(i<0) break;
      assert.ok(!guesses.some(g=>g.index===i));
      assert.ok(p.ranks[i]<previous); previous=p.ranks[i]; guesses.push({index:i});
      if(previous===1)break;
    }
    assert.equal(previous,1);
  }
});
test('guess normalization handles whitespace and capitalization',()=>assert.equal(normalize('  CoFFee '),'coffee'));
