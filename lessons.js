// Columns A–E hold item, status, units sold, takings (rand) and unit target.
const topics = ['Essentials','Decisions','Conditional maths','Error handling'];
const lessons = [];
function add(name, topic, definition, formula, steps, columns, calculate) {
  lessons.push({name, topic:topics[topic], definition, formula:'='+formula, steps, columns, calculate});
}
const numeric = values => values.filter(v => typeof v === 'number');
const units = rows => numeric(rows.map(row => row[2]));
const total = values => values.reduce((a,b) => a+b,0);
const mean = values => values.length ? total(values)/values.length : '#DIV/0!';
const paid = row => row[1].toLowerCase()==='paid';
const enough = row => Number(row[2])>=5;
const extremes = (values,fn) => values.length ? fn(...values) : 0;
add('SUM',0,'Add the units sold across all five orders.','SUM(C2:C6)',['C2 is the first quantity and C6 is the last.','The colon includes every cell between them.','SUM adds those quantities together.'],[2],r=>total(units(r)));
add('AVERAGE',0,'Find the average number of units sold per recorded order.','AVERAGE(C2:C6)',['Read the numbers in C2 through C6.','Add them and divide by the number of numeric entries.','Clear one quantity, then enter 0. A blank is skipped, but zero counts.'],[2],r=>mean(units(r)));
add('MIN',0,'Find the smallest recorded order.','MIN(C2:C6)',['C2:C6 holds the order quantities.','MIN returns the lowest number. Try entering 1 in C2.'],[2],r=>extremes(units(r),Math.min));
add('MAX',0,'Find the largest recorded order.','MAX(C2:C6)',['Read the quantities from C2 to C6.','MAX picks the highest number. Increase C2 above the others.'],[2],r=>extremes(units(r),Math.max));
add('COUNT',0,'Count how many orders have a numeric quantity.','COUNT(C2:C6)',['Look at the five quantity cells.','COUNT includes numbers, even zero. Clear a cell to see the count drop.'],[2],r=>units(r).length);
add('COUNTA',0,'Count how many orders have an item name entered.','COUNTA(A2:A6)',['A2:A6 contains item names.','COUNTA counts filled cells, including text. Clear an item to compare.'],[0],r=>r.filter(row=>row[0]!=='').length);
add('IF',1,'Decide whether the first order met its unit target.','IF(C2>=E2,"Met","Below")',['C2>=E2 asks whether units sold reached or exceeded the target.','If true, return the text “Met”.','Otherwise return “Below”. Try matching the target exactly.'],[2,4],r=>+r[0][2]>=+r[0][4]?'Met':'Below');
for(const op of ['AND','OR']){
const both=op==='AND';
add('IF + '+op,1,both?'Approve an order only when it is paid and contains at least five units.':'Flag an order for review when it is unpaid or contains fewer than five units.',both?'IF(AND(B2="Paid",C2>=5),"Approved","Hold")':'IF(OR(B2<>"Paid",C2<5),"Review","OK")',[both?'B2="Paid" checks payment and C2>=5 checks quantity.':'B2<>"Paid" means the status differs from Paid. C2<5 checks quantity.',both?'AND requires both tests to be true.':'OR needs at least one true test.','IF chooses the first label for true and the second for false.'],[1,2],r=>both?(paid(r[0])&&enough(r[0])?'Approved':'Hold'):(!paid(r[0])||!enough(r[0])?'Review':'OK'));
}
const bands=[[20,'Bulk'],[15,'Large'],[10,'Medium'],[5,'Regular'],[2,'Small']];
for(let depth=2;depth<=5;depth++){
 const rules=bands.slice(-depth);
 const formula=rules.reduceRight((tail,[limit,label])=>'IF(C2>='+limit+',"'+label+'",'+tail+')','"Single / none"');
 add('Nested IF · '+depth+' tests',1,'Classify the first order by size, starting with the highest threshold.',formula,['Start with C2. Test '+rules.map(([limit,label])=>limit+' or more → '+label).join(', then ')+'.','Each false result leads to another IF. The first true test returns its label.','If every test fails, return “Single / none”. Try values just below and exactly on a threshold.'],[2],r=>rules.find(([limit])=>+r[0][2]>=limit)?.[1]??'Single / none');
}
add('IFS',1,'Give the first order a size label using an ordered list of tests.','IFS(C2>=10,"Large",C2>=5,"Regular",TRUE,"Small")',['Test C2>=10 first. A match returns “Large”.','Otherwise test C2>=5 for “Regular”.','TRUE catches everything left and returns “Small”.'],[2],r=>+r[0][2]>=10?'Large':enough(r[0])?'Regular':'Small');
for(const kind of ['SUM','COUNT','AVERAGE','MIN','MAX']){
 for(const multi of [false,true]){
  if(!multi&&['MIN','MAX'].includes(kind))continue;
  const name=kind+'IF'+(multi?'S':'');
  const criteria='B2:B6,"Paid"'+(multi?',C2:C6,">=5"':'');
  const formula=name+'('+(kind==='COUNT'?criteria:multi?'D2:D6,'+criteria:criteria+',D2:D6')+')';
  const action={SUM:'Add the takings',COUNT:'Count the orders',AVERAGE:'Average the takings',MIN:'Find the lowest takings',MAX:'Find the highest takings'}[kind];
  add(name,2,action+' for paid orders'+(multi?' with at least five units.':'.'),formula,['Check B2:B6 for the text “Paid”.'+(multi?' Keep only rows where C2:C6 is also at least 5.':''),kind==='COUNT'?'Count each matching row once.':'Read D2:D6 on the matching rows. '+action+' from those cells.',multi?'All criteria ranges cover the same five orders.':'Change one payment status and compare the result.'],kind==='COUNT'?(multi?[1,2]:[1]):(multi?[1,2,3]:[1,3]),r=>{
    const matches=r.filter(row=>paid(row)&&(!multi||enough(row)));
    const values=numeric(matches.map(row=>row[3]));
    return {SUM:()=>total(values),COUNT:()=>matches.length,AVERAGE:()=>mean(values),MIN:()=>extremes(values,Math.min),MAX:()=>extremes(values,Math.max)}[kind]();
  });
 }
}
add('IFERROR',3,'Calculate takings per unit and show a helpful message if division fails.','IFERROR(D2/C2,"Check units")',['D2/C2 divides takings by units.','A zero or blank divisor causes #DIV/0!.','IFERROR replaces that error with “Check units”. Try setting C2 to zero.'],[2,3],r=>+r[0][2] ? +r[0][3]/r[0][2] : 'Check units');
add('IFNA',3,'Display a friendly message when a search cannot find an item.','IFNA(MATCH("Water",A2:A6,0),"Missing")',['MATCH searches A2:A6 for Water. The 0 requests an exact match.','A match returns its position in the range, starting at 1.','If Water is absent, MATCH returns #N/A. IFNA catches that specific error. Try renaming Water.'],[0],r=>{const i=r.findIndex(row=>row[0].toLowerCase()==='water');return i<0?'Missing':i+1});
