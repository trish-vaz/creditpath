export const goals = {
 home: 'Prepare for a home loan',
 rate: 'Improve existing loan terms',
 health: 'Improve overall credit health',
 recovery: 'Recover from poor credit history'
};
export const goalDescriptions={
 home:'Build a stronger borrowing profile before applying for a home loan.',
 rate:'Address credit issues and prepare for a possible interest-rate review with your lender.',
 health:'Focus on on-time payments, manageable card balances and accurate credit records.',
 recovery:'Address overdue bills first, review past missed payments and check for reporting mistakes.'
};
export const demo = {
 name:'Aarav', goal:'rate', score:682, scoreDate:'2026-12-18',
 history:[{month:'Jul',score:641},{month:'Aug',score:655},{month:'Sep',score:648},{month:'Oct',score:669},{month:'Nov',score:675},{month:'Dec',score:682}],
 cards:[{id:'c1',name:'Credit card • 4821',limit:50000,balance:40000},{id:'c2',name:'Credit card • 7319',limit:30000,balance:8000}],
 loans:[{name:'Home loan',balance:4200000,rate:9,months:240,emi:37788},{name:'Personal loan',balance:150000,rate:13,months:24,emi:7131}],
 payments:[{id:'p1',name:'Credit card • 4821',amount:4500,due:'2026-12-22',paid:false},{id:'p2',name:'Home loan EMI',amount:37788,due:'2026-12-28',paid:false},{id:'p3',name:'Personal loan EMI',amount:7131,due:'2027-01-03',paid:false}],
 enquiries:3, latePayments:1, creditAge:48, completed:[], asOf:'2026-12-24'
};
export const money = n=>'₹'+Math.round(n).toLocaleString('en-IN');
export function utilization(cards){
 const limit=cards.reduce((s,c)=>s+c.limit,0), balance=cards.reduce((s,c)=>s+c.balance,0);
 return {limit,balance,percent:limit?balance/limit*100:null};
}
export function analyze(p){
 const u=utilization(p.cards), overdue=p.payments.filter(x=>!x.paid&&x.due<p.asOf), upcoming=p.payments.filter(x=>!x.paid&&x.due>=p.asOf).sort((a,b)=>a.due.localeCompare(b.due));
 const factors=[], actions=[];
 const add=(id,priority,title,why,action,link)=>actions.push({id,priority,title,why,action,link,done:p.completed.includes(id)});
 if(overdue.length) add('overdue','High','Review overdue payments',overdue.length+' payment(s) past the due date in your tracker. Missed payments can hurt credit health.','Check the amount due with your lender and arrange payment if affordable.','payments');
 if(u.percent!==null){
 const high=u.percent>50, mid=u.percent>30;
 factors.push({name:'Credit usage',value:u.percent.toFixed(0)+'%',status:high?'Attention':mid?'Review':'Positive',detail:'You owe '+money(u.balance)+' out of '+money(u.limit)+' available across your credit cards.'});
 if(mid) add('usage',high?'High':'Medium','Reduce credit card usage','Your cards use '+u.percent.toFixed(0)+'% of the combined limit. High balances may affect credit health.','Explore affordable repayment amounts in the simulator.','simulator');
 }
 factors.push({name:'Repayment history',value:p.latePayments+' late',status:p.latePayments?'Attention':'Positive',detail:p.latePayments?'Your sample report shows late payments in the past six months.':'No late payments in the past six months.'});
 if(p.latePayments) add('history','Medium','Build a consistent payment habit','Your report shows '+p.latePayments+' past late payment(s). Paying now does not erase past late payments.','Track future due dates and check reporting accuracy.','payments');
 factors.push({name:'Recent enquiries',value:String(p.enquiries),status:p.enquiries>=3?'Review':'Positive',detail:'Applications for credit can cause lender enquiries. Multiple recent enquiries may signal increased borrowing.'});
 if(p.enquiries>=3) add('enquiries','Medium','Review recent credit enquiries',p.enquiries+' enquiries appear in the sample report.','Check whether each enquiry is familiar; avoid unnecessary new applications.','analysis');
 factors.push({name:'Credit history',value:Math.floor(p.creditAge/12)+' yrs '+p.creditAge%12+' mo',status:p.creditAge>=24?'Positive':'Review',detail:'Length of established credit history is one factor considered by credit bureaus.'});
 if(upcoming.length) add('upcoming','Medium','Prepare for your next payment',upcoming[0].name+' is due on '+upcoming[0].due+'.','Check the due amount and plan your cash flow.','payments');
 const goalsText={rate:['Prepare for a rate review','A stronger profile may support a request for better lending terms. Rates depend on lender eligibility, income and other factors.','Compare hypothetical loan rates without assuming approval.','simulator'],home:['Prepare for a home loan','Credit is only one part of eligibility; income and existing obligations matter too.','Explore the effect of different loan rates and review monthly obligations.','simulator'],health:['Review your credit report','Regular review helps spot errors and understand your progress.','Check all accounts, balances and enquiries against your lender records.','analysis'],recovery:['Check for reporting errors','Incorrect account information can affect credit health.','Review unfamiliar accounts or incorrect late payments and contact the bureau or lender.','analysis']};
 add('goal','Goal',...goalsText[p.goal]);
 // Urgent overdue items always come first. Put the selected goal next so the
 // plan meaningfully changes when the user changes goals.
 const order={overdue:0,goal:1,usage:2,history:3,upcoming:4,enquiries:5};
 actions.sort((a,b)=>order[a.id]-order[b.id]);
 return {utilization:u, overdue, upcoming, factors, actions, completed:actions.filter(a=>a.done).length};
}
export function simulate(p,cardId,amount){
 const card=p.cards.find(c=>c.id===cardId); if(!card||!Number.isFinite(amount)||amount<0||amount>card.balance) throw Error('Enter an amount between zero and the selected card balance.');
 const before=utilization(p.cards),after=utilization(p.cards.map(c=>c.id===cardId?{...c,balance:c.balance-amount}:c));
 return {before,after,cardBalance:card.balance-amount,amount};
}
export function emi(principal,rate,months){
 if(!Number.isFinite(principal)||principal<0||!Number.isFinite(rate)||rate<0||rate>100||!Number.isInteger(months)||months<1||months>600) throw Error('Enter valid loan details.');
 const r=rate/1200; return r?principal*r/(1-Math.pow(1+r,-months)):principal/months;
}
export function compare(principal,current,target,months){
 const a=emi(principal,current,months),b=emi(principal,target,months);
 return {currentEmi:a,targetEmi:b,monthlyDifference:a-b,totalDifference:(a-b)*months};
}
export function answer(p,q){
 const a=analyze(p),s=q.toLowerCase(),u=a.utilization;
 if(/what (is|does).*credit score|what is credit\b|meaning of credit/.test(s)) return 'Credit is money you borrow and agree to repay. A credit score is a number summarizing your borrowing and repayment history. Your sample score is '+p.score+' out of 900. It is not the amount you owe.';
 if(/interest|rate|9%|13%|loan cost/.test(s)) return 'An annual interest rate is the cost of borrowing money, expressed as a percentage per year. Your home loan has a 9% annual rate and your personal loan has a 13% annual rate. These are not credit usage percentages. Your home loan monthly payment is '+money(p.loans[0].emi)+'. A lower rate on the same loan can reduce borrowing cost; use the loan comparison tool to explore examples.';
 if(/enquir|application|report error|disput/.test(s)) return 'Your sample report lists '+p.enquiries+' recent lender enquiries. An enquiry can happen when you apply for a credit card or loan. Check unfamiliar enquiries or inaccurate accounts with your lender or credit bureau.';
 if(/utiliz|usage|credit (card|limit)|balance|amount owed|outstanding/.test(s)) return 'You owe '+money(u.balance)+' across total card limits of '+money(u.limit)+'. '+(u.percent===null?'No utilization can be calculated.':'That is '+u.percent.toFixed(0)+'% credit usage: the share of your available credit currently borrowed.')+' The repayment simulator shows how paying part of that balance would change usage, without predicting a score.';
 if(/payment|due|emi|overdue|remind/.test(s)) return (a.overdue.length?'You have overdue tracked payments: '+a.overdue.map(x=>x.name+' ('+money(x.amount)+')').join(', ')+'. ':'There are no overdue tracked payments. ')+(a.upcoming.length?'Your next tracked payment is '+a.upcoming[0].name+', '+money(a.upcoming[0].amount)+', due '+a.upcoming[0].due+'.':'No upcoming tracked payments.')+' Confirm your actual bill and due date with your lender.';
 if(/score|why|low|improv|health|goal|first|recommend/.test(s)) return 'Your sample credit score is '+p.score+'. I cannot know the exact bureau formula, but your profile shows '+p.latePayments+' late payment(s), '+(u.percent===null?'no card limits':u.percent.toFixed(0)+'% combined card usage')+' and '+p.enquiries+' recent enquiries. '+(a.overdue.length?'First, review the overdue payment in your tracker. ':'')+'Your goal is to '+goals[p.goal].toLowerCase()+'. Open your improvement plan for specific steps. A higher score is not guaranteed.';
 if(/loan|home|saving/.test(s)) return 'Your sample home loan has '+money(p.loans[0].balance)+' remaining at '+p.loans[0].rate+'% annual interest. The rate is the cost of borrowing, not the credit score. In the simulator you can compare possible rates without assuming approval.';
 return 'I can explain your sample credit score, card usage, payments, enquiries, loan rates and improvement plan. Try asking “What does my interest rate mean?” or “What should I improve first?”';
}
// Shared request logic for both the HTTP API and the offline demo.
export function respond(profile, endpoint, b={}){
 let p=structuredClone(profile);
 const snapshot=()=>({profile:p,analysis:analyze(p),goals,goalDescriptions});
 switch(endpoint){
 case 'profile': return {payload:snapshot()};
 case 'edit':{
 const num=(key,min,max)=>{const n=b[key];if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max||!Number.isInteger(n))throw Error('Invalid '+key);return n;};
 p.score=num('score',300,900);p.cards[0].limit=num('limit',1,100000000);p.cards[0].balance=num('balance',0,100000000);p.latePayments=num('latePayments',0,100);p.enquiries=num('enquiries',0,100);p.creditAge=num('creditAge',0,1200);p.history[p.history.length-1].score=p.score;p.completed=[];break;}
 case 'goal':if(!Object.hasOwn(goals,b.goal))throw Error('Unknown goal');p.goal=b.goal;p.completed=p.completed.filter(x=>x!=='goal');break;
 case 'action':if(!analyze(p).actions.some(x=>x.id===b.id))throw Error('Unknown action');if(typeof b.done!=='boolean')throw Error('Invalid status');p.completed=p.completed.filter(x=>x!==b.id);if(b.done)p.completed.push(b.id);break;
 case 'payment':{const payment=p.payments.find(x=>x.id===b.id);if(!payment||typeof b.paid!=='boolean')throw Error('Invalid payment');payment.paid=b.paid;break;}
 case 'simulate':return {payload:simulate(p,b.cardId,Number(b.amount))};
 case 'compare':return {payload:compare(Number(b.principal),Number(b.current),Number(b.target),Number(b.months))};
 case 'chat':if(typeof b.question!=='string'||!b.question.trim()||b.question.length>500)throw Error('Enter a question of up to 500 characters.');return {payload:{answer:answer(p,b.question),source:'rules'}};
 case 'reset':p=structuredClone(demo);break;
 default:throw Error('Unknown endpoint');
 }
 return {profile:p,payload:snapshot()};
}
