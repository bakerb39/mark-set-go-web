// Derive game material from the same catalog and authored guides as the Reader.
const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');
const app = read('public/app.js');
const books = JSON.parse(app.split('const greatBooksCatalog = ')[1].split('];')[0]+']').filter(b=>b.volume>0);
const quizzes = [];
for (const file of fs.readdirSync('texts/classic-guides').sort()) {
  if (!file.endsWith('.txt')) continue;
  const guide = read('texts/classic-guides/'+file).replaceAll('\r','');
  const title = guide.split('\n')[0].trim();
  const questions = [...guide.matchAll(/^\d+\. (.+)\n(?: +[A-D]\. .+\n)*Answer: (.+)$/gm)].map(m=>m.slice(1));
  if (questions.length>=5) quizzes.push({title,questions});
}
fs.writeFileSync('public/estate-books.json',JSON.stringify({books,quizzes}));
console.log('Estate catalog', books.length, quizzes.length);
// Keep internal identifiers, user data and server configuration unchanged.
for(const name of fs.readdirSync('public',{recursive:true})){
 if(!/\.(js|html)$/.test(name)||/vendor|\.min\./.test(name)) continue;
 const path='public/'+name, original=read(path);
 const branded=original.replaceAll('Mark, Set, Go!', 'The Reader Symposium');
 if(branded!==original) fs.writeFileSync(path,branded);
}
