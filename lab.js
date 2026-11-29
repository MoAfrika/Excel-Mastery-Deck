const $ = id => document.getElementById(id);
const node = (tag,text) => Object.assign(document.createElement(tag),{textContent:text});
const demo = [['Vetkoek','Paid',6,48,8],['Water','Paid',10,60,10],['Apples','Due',4,16,5],['Juice','Paid',3,30,5],['Muffins','Due',8,64,6]];
const letters = 'ABCDE';
const headings = ['Item','Status','Units','Rand','Target'];
let index = 0, filter = 'All', practice = false, answered = false;
let rows, studyRows, practiceRows;
let done = new Set();
try {
 const saved = JSON.parse(localStorage.getItem('excel-lab-v1') || '{}');
 done = new Set(lessons.filter(l=>saved.done?.includes(l.name)).map(l=>l.name));
 index = Math.max(0,lessons.findIndex(l=>l.name===saved.last));
} catch {}
function save(){
 try {localStorage.setItem('excel-lab-v1',JSON.stringify({done:[...done],last:lessons[index].name}));}catch{}
}
function progress(){
 $('score').textContent=done.size+' of '+lessons.length+' complete';
 $('meter').max=lessons.length; $('meter').value=done.size;
}
function library(){
 const search=$('search').value.trim().toLowerCase();
 const cards=$('cards'); cards.replaceChildren();
 lessons.forEach((lesson,i)=>{
  if((filter!=='All'&&filter!==lesson.topic)||!(lesson.name+' '+lesson.definition).toLowerCase().includes(search))return;
  const button=node('button','');
  button.append(node('small',lesson.topic.toUpperCase()),node('b',lesson.name),node('span',done.has(lesson.name)?'✓ Completed':'Open lesson →'));
  button.setAttribute('aria-current',String(i===index));
  button.onclick=()=>{openLesson(i);document.querySelector('.workspace').scrollIntoView({block:'start'});$('learn').focus({preventScroll:true});};
  cards.append(button);
 });
 if(!cards.children.length)cards.append(node('p','No matching lessons. Try a different search or topic.'));
}
function freshRows(){
 const n=max=>Math.floor(Math.random()*max);
 const data=demo.map(([item])=>[item,n(2)?'Paid':'Due',n(20)+1,n(12)*5+10,n(10)+3]);
 if(n(2))data[1][0]='Tea';
 if(n(2))data[n(5)][2]='';
 if(n(2))data[n(5)][0]='';
 for(let i=data.length-1;i>0;i--){const j=n(i+1);[data[i],data[j]]=[data[j],data[i]];}
 return data;
}
function updateResult(){
 const value=lessons[index].calculate(rows);
 $('result').textContent=practice&&!answered?'?':typeof value==='number'?String(Number(value.toFixed(2))):value;
}
function grid(){
 const table=$('grid');table.replaceChildren();
 const titleRow=table.insertRow();['',...letters].forEach((c,i)=>{const h=node('th',c);h.className='col'+i;h.scope='col';titleRow.append(h);});
 const labels=table.insertRow();labels.append(node('th','1'));
 headings.forEach(title=>{const cell=labels.insertCell();cell.className='labels';cell.textContent=title;});
 rows.forEach((row,r)=>{
  const tr=table.insertRow();tr.append(node('th',r+2));
  row.forEach((value,c)=>{
   const td=tr.insertCell(),input=document.createElement('input');
   if(lessons[index].columns.includes(c))td.className='hot';
   input.setAttribute('aria-label',letters[c]+(r+2)+' '+headings[c]);input.value=value;
   if(c>=2){input.type='number';input.step='any';}
   input.readOnly=practice;
   input.oninput=()=>{row[c]=c>=2&&input.value!==''?input.valueAsNumber:input.value;updateResult();};
   td.append(input);
  });
 });
 document.querySelector('.sheetfoot small').textContent=practice?'Practice data · read only':'Edit a cell to recalculate';
 updateResult();
}
function walkthrough(){
 const list=node('ol','');list.className='steps';
 lessons[index].steps.forEach(s=>list.append(node('li',s)));
 $('detail').replaceChildren(list);
}
function exercise(){
 const detail=$('detail'),form=node('form','');
 const label=node('label','What will F2 return for this worksheet?');
 label.htmlFor='answer';
 const note=node('p','Use the formula bar and the highlighted columns. Round decimal answers to two places.');
 const input=node('input','');input.id='answer';input.required=true;input.autocomplete='off';
 const submit=node('button','Check answer');submit.className='challenge';
 const feedback=node('p','');feedback.setAttribute('role','status');
 form.append(label,input,submit,feedback);detail.replaceChildren(note,form);
 form.onsubmit=e=>{
  e.preventDefault();
  const expected=lessons[index].calculate(rows),guess=input.value.trim();
  const correct=typeof expected==='number'?guess!==''&&Number.isFinite(Number(guess))&&Math.abs(Number(guess)-expected)<=0.00500001:guess.toLowerCase()===expected.toLowerCase();
  if(correct){
   answered=true;done.add(lessons[index].name);save();progress();library();updateResult();
   feedback.textContent='Correct. You’ve completed this lesson.';submit.disabled=true;input.readOnly=true;
   const retry=node('button','Try fresh figures');retry.type='button';retry.onclick=()=>{practiceRows=freshRows();mode(true);};form.append(retry);
  }else{feedback.textContent='Try again. '+lessons[index].steps[0];}
 };
}
function mode(test){
 practice=test;answered=false;rows=test?practiceRows:studyRows;
 $('learn').setAttribute('aria-pressed',String(!test));$('test').setAttribute('aria-pressed',String(test));
 grid();if(test)exercise();else walkthrough();
}
function openLesson(i){
 index=i;const lesson=lessons[i];studyRows=demo.map(r=>[...r]);practiceRows=freshRows();
 $('barFormula').textContent=lesson.formula;$('title').textContent=lesson.name;
 $('definition').textContent=lesson.definition;$('module').textContent=lesson.topic.toUpperCase();
 $('position').textContent=(i+1)+' / '+lessons.length;
 $('prev').disabled=i===0;$('next').disabled=i===lessons.length-1;
 mode(false);library();save();
}
['All',...topics].forEach(topic=>{
 const b=node('button',topic);b.setAttribute('aria-pressed',String(topic===filter));
 b.onclick=()=>{filter=topic;for(const item of $('filters').children)item.setAttribute('aria-pressed',String(item===b));library();};
 $('filters').append(b);
});
$('prev').onclick=()=>openLesson(index-1);$('next').onclick=()=>openLesson(index+1);
$('learn').onclick=()=>mode(false);$('test').onclick=()=>mode(true);$('search').oninput=library;
progress();openLesson(index);
