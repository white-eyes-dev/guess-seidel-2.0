const $=id=>document.getElementById(id);
let mode='diff';
// floating math background
(function(){const s=['∫','∑','π','∞','dx','√','Δ','θ','sin x','eˣ','f′(x)','lim','x²','∂','λ','≈','cos x','ln x'];const b=$('sym');
for(let i=0;i<30;i++){const e=document.createElement('span');e.textContent=s[i%s.length];e.style.left=Math.random()*100+'%';e.style.fontSize=(18+Math.random()*46)+'px';e.style.animationDuration=(25+Math.random()*35)+'s';e.style.animationDelay=(-Math.random()*50)+'s';b.appendChild(e);}})();
// keys
[['sin(','sin'],['cos(','cos'],['tan(','tan'],['ln(','ln'],['e^','eˣ'],['sqrt(','√'],['abs(','|x|'],['^','xⁿ'],['pi','π'],['(',' ( '],[')',' ) ']].forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{const i=$('f');const p=i.selectionStart??i.value.length;i.value=i.value.slice(0,p)+v+i.value.slice(i.selectionEnd??p);i.focus();i.setSelectionRange(p+v.length,p+v.length)};$('keys').appendChild(b)});
function field(id,l,v){return `<div><label>${l}</label><input type="text" id="${id}" value="${v}" autocomplete="off"></div>`}
function setMode(m,vals={}){mode=m;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.m===m));
const g=m==='gs';$('calcBox').style.display=g?'none':'block';$('gsBox').style.display=g?'block':'none';$('out').style.display='none';$('gcard').style.display='none';$('gsCard').style.display='none';$('go').textContent=g?'Solve':'Calculate';if(g){gsBuild(gn);return}
$('lf').textContent='f(x) =';
$('extra').innerHTML=m==='diff'?field('ord','Order of derivative (1, 2, 3…)','1'):m==='defint'?field('a','Lower bound a','0')+field('b','Upper bound b','pi'):m==='lim'?field('a','x approaches (number, inf or -inf)','0'):'';
if(vals.f)$('f').value=vals.f;if(vals.a&&$('a'))$('a').value=vals.a;if(vals.b&&$('b'))$('b').value=vals.b;}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>setMode(t.dataset.m));setMode('diff');
// guide
$('helpBtn').onclick=()=>$('modal').classList.add('show');$('close').onclick=()=>$('modal').classList.remove('show');
$('modal').onclick=e=>{if(e.target.id==='modal')$('modal').classList.remove('show')};
document.querySelectorAll('.ex').forEach(e=>e.onclick=()=>{setMode(e.dataset.m,{f:e.dataset.f,a:e.dataset.a,b:e.dataset.b});$('modal').classList.remove('show');calc()});
// helpers
const prep=s=>s.trim().replace(/\bln\s*\(/gi,'log(').replace(/\bπ\b/g,'pi').replace(/\^/g,'^').replace(/\bexp\(/g,'e^(');
const fmt=n=>{if(!isFinite(n))return String(n);const r=Math.round(n);if(Math.abs(n-r)<1e-7)return String(r);return String(+n.toPrecision(10))};
const pretty=s=>s.replace(/\*/g,'·').replace(/\bpi\b/g,'π').replace(/sqrt\(/g,'√(').replace(/log\(/g,'ln(');
const num=s=>{s=s.trim().toLowerCase();if(s==='inf'||s==='+inf'||s==='∞')return Infinity;if(s==='-inf'||s==='-∞')return -Infinity;return math.evaluate(s.replace(/π/g,'pi'))};
function mk(expr){const c=math.compile(prep(expr));return x=>{try{const v=c.evaluate({x});return typeof v==='number'?v:NaN}catch(e){return NaN}}}
function simpson(f,a,b,n=4000){const h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=f(a+i*h)*(i%2?4:2);return s*h/3}
function symInt(e){try{const r=nerdamer.integrate(prep(e),'x').toString();return /integrate\(/.test(r)?null:r}catch(x){return null}}
function show(title,txt,note,err){$('out').style.display='block';$('otitle').textContent=title;const r=$('res');r.textContent=txt;r.className='res'+(err?' err':'');$('note').textContent=note||''}
function calc(){if(mode==='gs')return gsCalc();$('gsCard').style.display='none';
const e=$('f').value;if(!e.trim())return show('Error','Please enter a function of x.','',1);
let f,rf=null,sh=null,title,txt,note='';
try{f=mk(e);
if(mode==='diff'){const n=Math.max(1,parseInt($('ord').value)||1);const r=nerdamer.diff(prep(e),'x',n).toString();
 title=(n===1?"f′(x)":"f"+"⁽"+n+"⁾(x)")+" = d"+(n>1?"^"+n:"")+"/dx"+(n>1?"^"+n:"");txt=pretty(r);rf=mk(r);note='Derivative of '+pretty(e)}
else if(mode==='int'){const r=symInt(e);if(!r)throw new Error('No closed-form antiderivative found. Try the Definite mode for a numeric answer.');
 title='∫ f(x) dx';txt=pretty(r)+' + C';rf=mk(r);note='C is the constant of integration. Graph shows C = 0.'}
else if(mode==='defint'){const a=num($('a').value),b=num($('b').value);if(!isFinite(a)||!isFinite(b))throw new Error('Bounds must be finite numbers.');
 const v=simpson(f,a,b);if(!isFinite(v))throw new Error('The function is not defined on all of [a, b].');
 title='∫ from '+fmt(a)+' to '+fmt(b);txt=fmt(v);sh=[a,b];const s=symInt(e);if(s)try{const F=mk(s);const ex=F(b)-F(a);if(isFinite(ex))txt=fmt(ex)}catch(_){}
 note='Computed with Simpson’s rule (4000 steps) and checked against the antiderivative when available.'}
else{const a=num($('a').value);let L,R,big=!isFinite(a);
 if(big){const s=a>0?1:-1;L=R=f(s*1e8);const v2=f(s*1e10);if(!isFinite(L)||Math.abs(L-v2)>1e-4*Math.max(1,Math.abs(L))){txt=isFinite(L)&&Math.abs(L)>1e6?(L>0?'∞':'-∞'):'Does not exist';title='Limit';show(title,txt,'Numerical check as x → '+(s>0?'+∞':'-∞'));draw(f,null,null);return}
 txt=fmt(L)}
 else{const g=[];for(let k=4;k<=9;k+=1)g.push(Math.pow(10,-k));L=f(a-g[2]);const L2=f(a-g[4]);R=f(a+g[2]);const R2=f(a+g[4]);
  const lv=isFinite(L2)?L2:L,rv=isFinite(R2)?R2:R;
  const close=Math.abs(lv-rv)<1e-4*Math.max(1,Math.abs(lv));
  if(close&&isFinite(lv))txt=fmt((lv+rv)/2);else if(Math.abs(lv)>1e5&&Math.abs(rv)>1e5&&Math.sign(lv)===Math.sign(rv))txt=lv>0?'∞':'-∞';else txt='Does not exist';
  note='Left side → '+fmt(lv)+', right side → '+fmt(rv)}
 title='lim x→'+fmt(a)}
$('out').style.display='block';show(title,txt,note);draw(f,rf,sh,mode==='lim'&&isFinite(num($('a').value))?num($('a').value):0);
}catch(err){show('Error',err.message&&!/Undefined|Parenthesis|Unexpected|Value expected|Syntax|parse/i.test(err.message)?err.message:'Could not understand that expression. Check the guide (?) for how to type it.','',1)}}
// plot
function draw(f,g,sh,cx=0){const c=$('cv');$('gcard').style.display='block';const W=c.width=c.clientWidth*2,H=c.height=640,x=c.getContext('2d');
let a=sh?sh[0]:cx-8,b=sh?sh[1]:cx+8;if(sh){const p=(b-a)*.25||1;a-=p;b+=p}
const N=500,fs=[f,g].filter(Boolean);let lo=1e9,hi=-1e9;fs.forEach(q=>{for(let i=0;i<=N;i++){const v=q(a+(b-a)*i/N);if(isFinite(v)&&Math.abs(v)<1e4){lo=Math.min(lo,v);hi=Math.max(hi,v)}}});
if(lo>hi){lo=-1;hi=1}if(sh||(lo>0))lo=Math.min(lo,0);if(hi<0)hi=0;if(hi-lo>60){const m=(hi+lo)/2;lo=m-30;hi=m+30}const pd=(hi-lo)*.1||1;lo-=pd;hi+=pd;
const X=v=>(v-a)/(b-a)*W,Y=v=>H-(v-lo)/(hi-lo)*H;x.clearRect(0,0,W,H);
x.strokeStyle='rgba(120,160,255,.15)';x.lineWidth=1;x.font='20px sans-serif';x.fillStyle='#93a3d1';
const st=(m=>{const r=(m)/8,p=Math.pow(10,Math.floor(Math.log10(r))),q=r/p;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*p})(b-a);
for(let v=Math.ceil(a/st)*st;v<=b;v+=st){x.beginPath();x.moveTo(X(v),0);x.lineTo(X(v),H);x.stroke();x.fillText(+v.toFixed(6),X(v)+3,Math.min(H-6,Math.max(20,Y(0)-6)))}
const sy=(m=>{const r=m/5,p=Math.pow(10,Math.floor(Math.log10(r))),q=r/p;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*p})(hi-lo);
for(let v=Math.ceil(lo/sy)*sy;v<=hi;v+=sy){x.beginPath();x.moveTo(0,Y(v));x.lineTo(W,Y(v));x.stroke();x.fillText(+v.toFixed(6),4,Y(v)-4)}
x.strokeStyle='rgba(200,220,255,.7)';x.lineWidth=2;x.beginPath();x.moveTo(0,Y(0));x.lineTo(W,Y(0));x.moveTo(X(0),0);x.lineTo(X(0),H);x.stroke();
if(sh){x.fillStyle='rgba(91,140,255,.35)';x.beginPath();x.moveTo(X(sh[0]),Y(0));for(let i=0;i<=N;i++){const t=sh[0]+(sh[1]-sh[0])*i/N,v=f(t);x.lineTo(X(t),Y(isFinite(v)?v:0))}x.lineTo(X(sh[1]),Y(0));x.fill()}
[[g,'#35e0c2'],[f,'#5b8cff']].forEach(([q,col])=>{if(!q)return;x.strokeStyle=col;x.lineWidth=3.5;x.beginPath();let on=false,pv=null;for(let i=0;i<=N;i++){const t=a+(b-a)*i/N,v=q(t);if(!isFinite(v)||Math.abs(v)>1e4||(pv!==null&&Math.abs(v-pv)>(hi-lo)*2)){on=false;pv=isFinite(v)?v:null;continue}pv=v;if(on)x.lineTo(X(t),Y(v));else{x.moveTo(X(t),Y(v));on=true}}x.stroke()})}
var gn=3;
function gsBuild(n){gn=n;let h='<div class="row" style="align-items:end"><div style="max-width:170px"><label>Number of variables</label><select id="gn">'+[2,3,4,5,6].map(k=>`<option ${k===n?'selected':''}>${k}</option>`).join('')+'</select></div><div style="flex:0"><button class="mini" id="gex">Load example</button></div></div>';
h+='<label>Matrix A and vector b &nbsp;(A·x = b)</label><div class="mgrid" style="grid-template-columns:repeat('+(n+1)+',1fr)">';
for(let i=0;i<n;i++){for(let j=0;j<n;j++)h+=`<input type="text" class="mc" id="A${i}_${j}" placeholder="a${i+1}${j+1}" inputmode="decimal" autocomplete="off">`;h+=`<input type="text" class="mc bb" id="B${i}" placeholder="b${i+1}" inputmode="decimal" autocomplete="off">`}
h+='</div><div class="row"><div><label>Initial guess (comma separated, blank = zeros)</label><input type="text" id="x0" placeholder="0,0,0"></div><div><label>Tolerance</label><input type="text" id="tol" value="0.0001"></div><div><label>Max iterations</label><input type="text" id="mit" value="50"></div></div>';
$('gsBox').innerHTML=h;$('gn').onchange=e=>{gsBuild(+e.target.value);$('out').style.display='none';$('gsCard').style.display='none'};$('gex').onclick=()=>{gsBuild(3);const A=[[4,-1,1],[4,-8,1],[-2,1,5]],B=[7,-21,15];A.forEach((r,i)=>{r.forEach((v,j)=>$('A'+i+'_'+j).value=v);$('B'+i).value=B[i]})}}
function gsCalc(){$('gcard').style.display='none';
try{const n=gn,A=[],b=[];
for(let i=0;i<n;i++){A.push([]);for(let j=0;j<n;j++){const v=$('A'+i+'_'+j).value;if(!v.trim())throw new Error('Fill every cell of the matrix (type 0 for empty entries).');A[i].push(num(v))}const t=$('B'+i).value;if(!t.trim())throw new Error('Fill every value of the b column.');b.push(num(t))}
let x=$('x0').value.trim()?$('x0').value.split(',').map(num):Array(n).fill(0);if(x.length!==n||x.some(v=>!isFinite(v)))throw new Error('The initial guess needs exactly '+n+' numbers.');
const tol=num($('tol').value),mit=Math.min(1000,Math.max(1,Math.floor(num($('mit').value))));if(!(tol>0)||!isFinite(mit))throw new Error('Tolerance must be positive and max iterations a number.');
for(let i=0;i<n;i++)if(A[i][i]===0)throw new Error('Diagonal entry a'+(i+1)+(i+1)+' is zero. Reorder the equations so the diagonal has no zeros.');
const dom=A.every((r,i)=>Math.abs(r[i])>=r.reduce((s,v,j)=>j===i?s:s+Math.abs(v),0));
const rows=[[0,...x,null]];let err=Infinity,it=0,div=false;
while(it<mit&&err>tol){const old=x.slice();for(let i=0;i<n;i++){let s=b[i];for(let j=0;j<n;j++)if(j!==i)s-=A[i][j]*x[j];x[i]=s/A[i][i]}err=Math.max(...x.map((v,i)=>Math.abs(v-old[i])));it++;rows.push([it,...x,err]);if(!x.every(isFinite)||err>1e100){div=true;break}}
const f6=v=>isFinite(v)?String(+v.toFixed(6)):String(v);const sub='₁₂₃₄₅₆';
let head='<tr><th>k</th>'+x.map((_,i)=>'<th>x'+sub[i]+'</th>').join('')+'<th>max error</th></tr>';
$('gsT').innerHTML=head+rows.map(r=>'<tr><td>'+r[0]+'</td>'+r.slice(1,n+1).map(v=>'<td>'+f6(v)+'</td>').join('')+'<td>'+(r[n+1]==null?'—':r[n+1].toExponential(2))+'</td></tr>').join('');
$('gsCard').style.display='block';
const ok=!div&&err<=tol;
show(ok?'Gauss–Seidel solution':div?'Diverged':'Stopped at max iterations',div?'The iteration diverges for this system':x.map((v,i)=>'x'+sub[i]+' = '+f6(v)).join('   '),
(ok?'Converged in '+it+' iterations (error '+err.toExponential(2)+'). ':div?'Try reordering the equations to make the matrix diagonally dominant. ':'Not converged within '+mit+' iterations (error '+err.toExponential(2)+'). Increase the max iterations or check convergence. ')+(dom?'Matrix is diagonally dominant, so convergence is guaranteed.':'Matrix is not diagonally dominant, so convergence is not guaranteed.'),div||!ok&&false);
}catch(err){$('gsCard').style.display='none';show('Error',/Fill|diagonal|initial|Tolerance/i.test(err.message)?err.message:'Could not read the numbers. Use plain numbers or fractions like 1/2.','',1)}}
$('go').onclick=calc;document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('modal').classList.contains('show'))calc();if(e.key==='Escape')$('modal').classList.remove('show')});
