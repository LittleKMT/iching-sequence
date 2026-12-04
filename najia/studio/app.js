'use strict';

const main = document.querySelector('main');
const lineNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];
const steps = ['認卦名','判幾世','定八宮','標世應','裝六爻'];
const studyTips = [
  '先認下三爻與上三爻各是哪一個八卦，再把兩個卦象合起來認卦名。',
  '跟同一宮的本宮卦比對變爻順序。初爻一路變到五爻，依序是一世到五世。還有遊魂和歸魂兩種變法。',
  '從各宮本宮卦依八宮變卦規則找原卦。定宮後，宮的五行就是判斷六親時的「我」。',
  '先依卦的世次找世爻。應爻與世爻相隔三位，例如世在四爻，應就在初爻。',
  '先按內卦、外卦依序填天干和地支。再把各爻地支的五行和宮五行相比：同我兄弟、生我父母、我生子孫、剋我官鬼、我剋妻財。'
];
const explanations = [
  r => '上卦為' + trigram(r.bits >> 3).n + '、下卦為' + trigram(r.bits & 7).n + '，合起來是「' + fullName(r) + '」。',
  r => {
    const changes = [0,1,2,3,4,5].filter(i => masks[generations.indexOf(r.generation)] & (1 << i)).map(i => lineNames[i]);
    return changes.length ? '和' + r.palace + '為本宮的純卦相比，改變的是' + changes.join('、') + '，在八宮變卦次序中屬於' + r.generation + '。' : '上下皆為' + r.palace + '，沒有變爻，屬於本宮卦。';
  },
  r => '回到未變前的本宮純卦，就是' + r.palace + '宮，宮五行為' + r.element + '。',
  r => '世在' + lineNames[r.world - 1] + '，相隔三位的應在' + lineNames[r.response - 1] + '。',
  r => '此卦以' + r.palace + '宮的' + r.element + '為我。' + studyTips[4]
];
const storeKey = 'najia-studio-progress-v1';
let attempt;
let selected = 0;
let order = 'sequence';
let progress = readProgress();

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    if (saved && Number.isSafeInteger(saved.guided) && saved.guided >= 0 && Array.isArray(saved.results)) {
      return {
        guided: saved.guided,
        results: saved.results.filter(item => item && Number.isInteger(item.index) && item.index >= 0 &&
          item.index < 64 && Array.isArray(item.missed) && item.missed.every(i => Number.isInteger(i) && i >= 0 && i < steps.length)).slice(-100)
      };
    }
  } catch {}
  return {guided: 0, results: []};
}

function saveProgress() {
  try { localStorage.setItem(storeKey, JSON.stringify(progress)); } catch {}
}

function trigram(bits) {
  return palaces.find(p => p.t === bits);
}

function fullName(r) {
  const upper = trigram(r.bits >> 3).n;
  const lower = trigram(r.bits & 7).n;
  if (upper === lower) return upper + '為' + trigramNatureNames[upper];
  return trigramNatureNames[upper] + trigramNatureNames[lower] + r.name;
}

function yao(r, i) {
  return '<span class="yao" aria-hidden="true"><i></i>' + (r.bits & (1 << i) ? '' : '<i></i>') + '</span>';
}

function hex(r, decorative = false) {
  const lines = [5,4,3,2,1,0];
  const description = lines.map(i => (r.bits & (1 << i) ? '陽' : '陰')).join('、');
  return '<span class="hex" ' + (decorative ? 'aria-hidden="true"' : 'role="img" aria-label="六爻由上而下：' + description + '"') + '>' +
    lines.map(i => yao(r, i)).join('') + '</span>';
}

function setView(html) {
  main.innerHTML = html;
}

function focusHeading() {
  const title = main.querySelector('h1');
  if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
  window.scrollTo(0,0);
}

function home() {
  setView(`
    <section class="hero">
      <div class="hero-copy"><div class="kicker">納甲入門・免費練習</div>
        <h1>一步一步，<br>裝出一卦。</h1>
        <p>從認卦名到安世應、填六親。跟著做一遍，下一卦換你自己來。</p>
        <div class="actions"><a class="button primary" href="#guided">跟著裝一卦 →</a><a class="button" href="#challenge">獨立裝卦</a></div>
      </div>
      <div class="hero-art"><figure>${hex(records[10],true)}<figcaption>地天泰</figcaption></figure></div>
    </section>
    <div class="section-head"><h2>你今天想練什麼？</h2></div>
    <div class="grid">
      <a class="tile" href="#guided"><div class="kicker">首次學習</div><h3>五步跟做</h3><p class="muted">每一步都有提示，答對再往下走。</p></a>
      <a class="tile" href="#challenge"><div class="kicker">完整練習</div><h3>從空白裝一卦</h3><p class="muted">自己填完整張卦盤，交卷後逐格核對。</p></a>
      <a class="tile" href="#library"><div class="kicker">課後查閱</div><h3>六十四卦譜</h3><p class="muted">依卦序或八宮查對，隨時複習。</p></a>
    </div>`);
}

function guidedHint(r, step) {
  if (step === 0) return studyTips[step] + ' 這一卦上' + trigram(r.bits >> 3).n + '下' + trigram(r.bits & 7).n + '。';
  if (step === 1) return studyTips[step] + ' 遊魂在五世卦變回四爻，歸魂在遊魂卦再把內卦三爻變回。';
  if (step === 3) return studyTips[step] + ' 這一卦是' + r.generation + '。';
  if (step === 4) {
    const inner = r.bits & 7, outer = r.bits >> 3;
    return studyTips[step] + ' 這一卦以' + r.element + '為我。內卦' + trigram(inner).n + '從初爻往上依序是' +
      najia[inner].i.join('、') + '。外卦' + trigram(outer).n + '從四爻往上依序是' + najia[outer].o.join('、') + '。';
  }
  return studyTips[step];
}

function selectField(key, label, choices, accessibleLabel = label) {
  return '<label class="field"><span>' + label + '</span><select name="' + key + '" aria-label="' + accessibleLabel + '" required>' +
    '<option value="">選填</option>' + choices.map(choice => {
      const [value, text] = Array.isArray(choice) ? choice : [choice, choice];
      return '<option value="' + value + '">' + text + '</option>';
    }).join('') + '</select></label>';
}

const branchChoices = Array.from('子丑寅卯辰巳午未申酉戌亥').map(b => [b, b + branchElement[b]]);
function groupFields(group) {
  if (group === 0) return selectField('name','卦名',records.map(r => [r.name,fullName(r)]));
  if (group === 1) return selectField('generation','幾世卦',generations);
  if (group === 2) return selectField('palace','卦宮',palaceChoices.map(p => [p,p + '宮']));
  if (group === 3) {
    const positions = lineNames.map((name,i) => [i+1,name]);
    return selectField('world','世爻',positions) + selectField('response','應爻',positions);
  }
  return '<div class="lines">' + [5,4,3,2,1,0].map(i => `<div class="line" style="--columns:3">
    <div class="line-head"><span>${lineNames[i]}</span>${yao(attempt.record,i)}</div>
    ${selectField('stem'+i,'天干',Array.from('甲乙丙丁戊己庚辛壬癸'),lineNames[i]+'天干')}
    ${selectField('branch'+i,'地支',branchChoices,lineNames[i]+'地支五行')}
    ${selectField('kin'+i,'六親',kinChoices,lineNames[i]+'六親')}
    </div>`).join('') + '</div>';
}

function answers(r, group) {
  if (group === 0) return {name:r.name};
  if (group === 1) return {generation:r.generation};
  if (group === 2) return {palace:r.palace};
  if (group === 3) return {world:r.world,response:r.response};
  return Object.fromEntries(r.lines.flatMap((line,i) => [
    ['stem'+i,line.stemBranch[0]], ['branch'+i,line.stemBranch[1]], ['kin'+i,line.kin]
  ]));
}

function randomRecord(except) {
  const pool = records.filter(r => r.index !== except);
  return pool[Math.floor(Math.random() * pool.length)];
}

function start(mode, record) {
  attempt = {mode, record: record ?? (mode === 'guided' && !progress.guided ? records[10] : randomRecord()), step:0, logged:false};
  renderAttempt();
}

function renderAttempt() {
  const {mode,record,step} = attempt;
  const guided = mode === 'guided';
  const stepList = steps.map((label,i) => '<li ' + (i === step ? 'aria-current="step"' : i < step ? 'class="done"' : '') + '>' + label + '</li>').join('');
  const groups = guided ? [step] : [0,1,2,3];
  setView(`<div class="work stack">
    <div><div class="kicker">${guided ? '跟著裝一卦・第 '+(step+1)+' 步，共五步' : '獨立裝卦'}</div>
    <h1 class="work-title">${guided ? steps[step] : '從空白裝一卦'}</h1>
    <p class="muted">${guided ? '先試著作答，需要時可以打開提示。' : '保留六爻卦象，其餘由你填寫。'}</p></div>
    ${guided ? '<ol class="steps" aria-label="裝卦步驟">'+stepList+'</ol>' : ''}
    <div class="diagram">${hex(record)}<div><strong>${guided && step > 0 ? fullName(record) : '觀察卦象'}</strong><div class="mini">${guided && step > 2 ? record.generation+'・'+record.palace+'宮' : '上三爻為外卦，下三爻為內卦'}</div></div></div>
    <form class="panel stack">
      <div class="form-grid">${groups.map(i => i < 4 ? groupFields(i) : '').join('')}</div>
      ${!guided || step === 4 ? groupFields(4) : ''}
      <div id="feedback" role="status" class="feedback" hidden></div>
      ${guided ? '<details class="feedback hint"><summary>看提示</summary><p>'+guidedHint(record,step)+'</p></details>' : ''}
      <div class="actions"><button class="primary" type="submit">${guided ? '確認這一步' : '交卷並批改'}</button>
      <button id="next" type="button" hidden>${guided && step === 4 ? '完成跟做' : '下一步 →'}</button>
      <a href="#home">回練習首頁</a></div>
    </form></div>`);
  const form = main.querySelector('form');
  form.onsubmit = event => {
    event.preventDefault();
    if (guided) gradeStep(form);
    else gradeChallenge(form);
  };
  main.querySelector('#next').onclick = () => {
    if (step === 4) {
      progress.guided++;
      saveProgress();
      setView(`<section class="panel work stack"><div class="kicker">五步跟做</div>
        <h1>跟做完成</h1><p>你已完成${fullName(record)}的五個步驟。換一卦試試看，看看哪一步需要再練。</p>
        <div class="actions"><a class="button primary" href="#challenge">挑戰獨立裝卦 →</a><a class="button" href="#home">回首頁</a></div></section>`);
    } else {
      attempt.step++;
      renderAttempt();
    }
    focusHeading();
  };
  if (!guided) {
    form.noValidate = true;
    form.oninput = event => event.target.removeAttribute('aria-invalid');
  }
}

function checkGroup(form, group) {
  return Object.entries(answers(attempt.record,group)).filter(([name,value]) => {
    const field = form.elements.namedItem(name);
    const wrong = field.value !== String(value);
    if (wrong) field.setAttribute('aria-invalid','true');
    else field.removeAttribute('aria-invalid');
    return wrong;
  });
}

function feedback(message, bad) {
  const region = main.querySelector('#feedback');
  region.hidden = false;
  region.classList.toggle('bad',bad);
  region.textContent = message;
}

function gradeStep(form) {
  const wrong = checkGroup(form,attempt.step);
  if (wrong.length) {
    feedback('還有 '+wrong.length+' 格需要修正。'+explanations[attempt.step](attempt.record),true);
    form.elements.namedItem(wrong[0][0]).focus();
    return;
  }
  feedback('答對了。'+explanations[attempt.step](attempt.record),false);
  form.querySelectorAll('select, button[type=submit]').forEach(field => field.disabled = true);
  const next = main.querySelector('#next');
  next.hidden = false;
  next.focus();
}

function gradeChallenge(form) {
  const blank = [...form.querySelectorAll('select')].filter(field => !field.value);
  if (blank.length) {
    feedback('還有 '+blank.length+' 格沒有填寫。填完再交卷。',true);
    blank[0].focus();
    return;
  }
  const missed = steps.map((_,i) => checkGroup(form,i));
  const first = missed.findIndex(group => group.length);
  if (!attempt.logged) {
    progress.results = [...progress.results,{index:attempt.record.index,missed:missed.flatMap((group,i) => group.length ? [i] : [])}].slice(-100);
    attempt.logged = true;
    saveProgress();
  }
  if (first >= 0) {
    feedback('先修正「'+steps[first]+'」。'+explanations[first](attempt.record),true);
    form.elements.namedItem(missed[first][0][0]).focus();
    return;
  }
  feedback('全部答對。你完成了'+fullName(attempt.record)+'的裝卦。',false);
  form.querySelectorAll('select, button[type=submit]').forEach(field => field.disabled = true);
  const next = main.querySelector('#next');
  next.hidden = false;
  next.textContent = '換一卦 →';
  next.onclick = () => { start('challenge',randomRecord(attempt.record.index)); focusHeading(); };
  next.focus();
}

function library() {
  const r = records[selected];
  const sorted = order === 'palace'
    ? palaceChoices.flatMap(p => generations.map(g => records.find(item => item.palace === p && item.generation === g)))
    : records;
  setView(`<div class="stack"><div><div class="kicker">六十四卦</div><h1>卦譜</h1></div>
    <section class="panel stack" aria-labelledby="hex-title"><div class="diagram">${hex(r)}
      <div><h2 id="hex-title" tabindex="-1">${fullName(r)}</h2><p>${r.palace}宮・${r.generation}・宮五行${r.element}</p></div></div>
      <div class="lines">${[...r.lines].reverse().map(line => `<div class="line">
        <div class="line-head"><span>${lineNames[line.line-1]}</span>${yao(r,line.line-1)}</div>
        <span>${line.stemBranch}${line.element}・${line.kin}</span>
        <strong>${line.line === r.world ? '世' : line.line === r.response ? '應' : ''}</strong></div>`).join('')}</div>
      <button id="practice-this">練習這一卦</button></section>
    <div class="row"><h2>選一卦</h2><label>排列 <select id="order"><option value="sequence">依卦序</option><option value="palace">依八宮</option></select></label></div>
    <div class="catalog">${sorted.map(item => `<button data-index="${item.index}" aria-pressed="${item.index===selected}">${hex(item,true)}${item.name}</button>`).join('')}</div></div>`);
  const orderSelect = main.querySelector('#order');
  orderSelect.value = order;
  orderSelect.onchange = () => { order = orderSelect.value; library(); main.querySelector('#order').focus(); };
  main.querySelector('#practice-this').onclick = () => {
    attempt = {mode:'challenge',record:r,step:0,logged:false};
    location.hash = 'challenge';
  };
  main.querySelectorAll('[data-index]').forEach(button => {
    button.onclick = () => { selected = Number(button.dataset.index); library(); main.querySelector('#hex-title').focus(); };
  });
}

function showProgress() {
  const count = progress.results.length;
  const perfect = progress.results.filter(item => !item.missed.length).length;
  const misses = steps.map((_,i) => progress.results.filter(item => item.missed.includes(i)).length);
  const weakest = misses.indexOf(Math.max(...misses));
  setView(`<div class="stack"><div><div class="kicker">本機進度</div><h1>練習紀錄</h1><p class="muted">獨立裝卦以第一次交卷計算，保留最近 100 次。</p></div>
    <div class="grid"><div class="panel"><div>完成跟做</div><strong class="score">${progress.guided}</strong></div>
      <div class="panel"><div>獨立交卷</div><strong class="score">${count}</strong></div>
      <div class="panel"><div>首答全對</div><strong class="score">${perfect}</strong></div></div>
    <section class="panel stack"><h2>哪些步驟需要再練</h2>${count ?
      steps.map((step,i) => '<div class="row"><span>'+step+'</span><strong>'+misses[i]+' 次</strong></div>').join('') :
      '<p>完成一題獨立裝卦後，這裡會顯示各步驟的錯題次數。</p>'}
      ${misses[weakest] ? '<button id="review" class="primary">重練最近在「'+steps[weakest]+'」失分的一卦</button>' : '<a class="button primary" href="#challenge">開始獨立裝卦</a>'}
    </section></div>`);
  const review = main.querySelector('#review');
  if (review) review.onclick = () => {
    const last = [...progress.results].reverse().find(item => item.missed.includes(weakest));
    attempt = {mode:'challenge',record:records[last.index],step:0,logged:false};
    location.hash = 'challenge';
  };
}

function route() {
  const page = location.hash.slice(1);
  if (page === 'main') return;
  document.querySelectorAll('nav a').forEach(link => {
    const current = ['library','progress'].includes(page) ? page : 'home';
    if (link.hash === '#'+current) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if (page === 'guided' || page === 'challenge') {
    if (attempt?.mode === page) renderAttempt();
    else start(page);
  } else {
    attempt = undefined;
    if (page === 'library') library();
    else if (page === 'progress') showProgress();
    else home();
  }
  focusHeading();
}

window.addEventListener('hashchange',route);
route();
