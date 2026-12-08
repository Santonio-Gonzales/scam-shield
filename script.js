const scenarios=[
{
    type:'Email · Banking',
    subject:'URGENT: Your account has been locked',
    sender:'Account Support <alerts@secure-bank-check.example>',
    body:'Dear customer,\nYour account will be permanently suspended in 30 minutes. Confirm your login details immediately to restore access.',
    link:'secure-bank-check.example/verify',
    scam:true,
    why:'This message pressures you into revealing sensitive banking information.',
    clues:['Urgent deadline creates pressure.',
    'Sender domain is not verified.',
    'Unexpected request for login details.']
},
{
    type:'Text message · Delivery',
    subject:'Delivery update',
    sender:'From: Unknown number',
    body:'Your package could not be delivered. Pay the $0.30 redelivery fee to avoid returning your parcel.',
    link:'parcel-redelivery.example/pay',
    scam:true,
    why:'Small unexpected fees can be used to steal payment information.',
    clues:['Unknown sender.',
    'Unexpected payment request.',
    'Unverified delivery link.']
},
{
    type:'Email · University',
    subject:'Library book due tomorrow',
    sender:'University Library <library@campus.example>',
    body:'Hello,\nThis is a reminder that your borrowed book is due tomorrow. You can review your loans by opening the library portal directly. No reply is necessary.',
    link:'',
    scam:false,
    why:'In this scenario, the message matches an existing library loan and does not request sensitive information.',
    clues:['Expected reminder.',
    'No demand for payment or credentials.',
    'Suggests visiting the portal independently.']
},
{
    type:'Text message · Account security',
    subject:'Verification request',
    sender:'From: Unknown number',
    body:'Hi, this is account support. We accidentally sent a security code to your phone. Please reply with the six-digit code so we can fix your account.',
    link:'',
    scam:true,
    why:'A verification code can allow someone else to access your account.',
    clues:['Requests a private security code.',
    'Unverified support identity.',
    'Unexpected contact.']
},
{
    type:'Email · Shopping',
    subject:'Your order receipt',
    sender:'Store Receipts <receipts@shop.example>',
    body:'Thank you for your recent purchase.\nOrder #10482 — $24.99\nYour payment is complete. No further action is required.',
    link:'',
    scam:false,
    why:'The receipt matches a purchase you just made in this scenario.',
    clues:['Expected purchase confirmation.',
    'No request for additional information.',
    'No urgent action or unfamiliar link.']
},
{
    type:'Email · Employment',
    subject:'Congratulations! Remote job offer',
    sender:'Hiring Team <fast-hire-jobs@example.com>',
    body:'You have been selected for a remote position paying $900 per week. No interview needed. Send a $75 equipment deposit today to secure your job.',
    link:'',
    scam:true,
    why:'Legitimate employers generally do not require upfront payments to secure a job.',
    clues:['Offer without an interview.',
    'Upfront equipment deposit.',
    'Pressure to act today.']
},
{
    type:'Text message · Appointment',
    subject:'Appointment reminder',
    sender:'Your previously saved clinic number',
    body:'Reminder: Your scheduled appointment is tomorrow at 10 AM. If you need to reschedule, call the clinic using the number you normally use.',
    link:'',
    scam:false,
    why:'This reminder matches an appointment you scheduled and directs you to a known contact.',
    clues:['Expected appointment.',
    'No sensitive information requested.',
    'Encourages independent contact.']
},
{
    type:'Email · Technical support',
    subject:'Your device is infected!',
    sender:'Security Center <help@device-fix-now.example>',
    body:'We detected dangerous malware on your computer. Call our technician immediately and allow remote access to remove the infection before your files are deleted.',
    link:'',
    scam:true,
    why:'Fake technical support messages attempt to gain control of your device or collect payment.',
    clues:['Threatens immediate data loss.',
    'Requests remote access.',
    'Unverified technical support sender.']
}
];
const $=id=>document.getElementById(id);
let index=0,score=0,answers=[],locked=false;
function screen(id){
    ['home','game','results'].forEach(x=>$(x).hidden=x!==id)
}
function start(){
    index=0;
    score=0;
    answers=[];
    screen('game');
    render()
}
function render(){
    locked=false;
    const s=scenarios[index];
    $('progress').textContent=`Scenario ${index+1} of ${scenarios.length}`;
    $('score').textContent=`Score: ${score}`;
    $('fill').style.width=`${index/scenarios.length*100}%`;
    document.querySelector('.track').setAttribute('aria-valuenow',index);
    for(const k of ['type','subject','sender','body','link'])$(k).textContent=s[k];
    $('safe').disabled=false;
    $('scam').disabled=false;
    $('feedback').hidden=true;
    $('question').focus()
}
function answer(choice){
    if(locked)return;
    locked=true;
    const s=scenarios[index],correct=choice===s.scam;
    if(correct)score++;
    answers.push({
        choice,correct
    });
    $('score').textContent=`Score: ${score}`;
    $('safe').disabled=true;
    $('scam').disabled=true;
    $('fill').style.width=`${(index+1)/scenarios.length*100}%`;
    document.querySelector('.track').setAttribute('aria-valuenow',index+1);
    $('verdict').textContent=(correct?'Correct! ':'Not quite. ')+(s.scam?'This is a scam.':'This is safe in this scenario.');
    $('explanation').textContent=s.why;
    $('clues').replaceChildren(...s.clues.map(c=>{
        const li=document.createElement('li');
        li.textContent=c;
        return li
    }));
    $('feedback').classList.toggle('wrong',!correct);
    $('feedback').hidden=false;
    $('next').textContent=index===scenarios.length-1?'View results →':'Next scenario →';
    $('next').focus()
}
function finish(){
    screen('results');
    $('finalScore').textContent=`${Math.round(score/scenarios.length*100)}%`;
    $('summary').textContent=score===8?'Excellent work! You identified every message correctly.':score>=5?'Good progress! Review the missed scenarios to strengthen your scam detection skills.':'Keep practicing! Review the warning signs below and try again.';
    $('correctCount').textContent=`${score} / 8`;
    $('missedCount').textContent=8-score;
    $('scamsCount').textContent=`${answers.filter((a,i)=>a.correct&&scenarios[i].scam).length} / ${scenarios.filter(s=>s.scam).length}`;
    $('review').replaceChildren(...answers.map((a,i)=>{
        const d=document.createElement('div');
        d.className='review';
        const b=document.createElement('strong');
        b.textContent=`${a.correct?'✓ Correct':'✕ Incorrect'} — ${scenarios[i].subject}`;
        const p=document.createElement('p');
        p.textContent=`Your answer: ${a.choice?'Scam':'Safe'} · Correct answer: ${scenarios[i].scam?'Scam':'Safe'}. ${scenarios[i].why}`;
        d.append(b,p);
        return d
    }));
    $('resultTitle').focus()
}
$('start').onclick=start;
$('restart').onclick=start;
$('safe').onclick=()=>answer(false);
$('scam').onclick=()=>answer(true);
$('next').onclick=()=>{
    index++;
    if(index===scenarios.length)finish();
    else render()
};
