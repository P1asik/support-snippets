const test = require('node:test');
const assert = require('node:assert/strict');
const {render,findRows} = require('../extension/core');

test('Substitute literal text without evaluating embedded placeholders',()=>{
  assert.equal(render('{{id}} / {{issue}}',{id:'17',issue:'$1 {{id}}'}).text,'17 / $1 {{id}}');
});
test('Flag empty and unknown variables once',()=>{
  assert.deepEqual(render('{{id}} {{id}} {{other}}',{id:' '}).missing,['id','other']);
});
test('Find exact IDs, keep duplicates and skip unrelated columns',()=>{
  const table = rows=>({rows:rows.map(row=>({cells:row.map(textContent=>({textContent}))}))});
  global.document={querySelectorAll:()=>[
    table([['Номер заявки','Тема','Служебное поле'],['11','A','x'],['1','B','y']]),
    table([['Title','Ticket ID'],['C',' 1 ']])
  ]};
  assert.deepEqual(findRows('1'),[{id:'1',subject:'B'},{subject:'C',id:'1'}]);
  assert.deepEqual(findRows('2'),[]);
  delete global.document;
});
