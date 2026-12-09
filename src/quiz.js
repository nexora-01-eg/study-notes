/* Exam practice for one course page.
   Questions come from the course file itself, embedded as JSON by the build.
   No network, no storage, no framework. */
(function () {
  var holder = document.getElementById('quiz-data');
  var root = document.getElementById('quiz');
  if (!holder || !root) return;

  var questions;
  try { questions = JSON.parse(holder.textContent); } catch (e) { return; }
  if (!questions || !questions.length) return;

  var order = [], i = 0, marks = [], answered = false, picked = null;

  var el = {
    intro: root.querySelector('.q-intro'),
    stage: root.querySelector('.q-stage'),
    bar: root.querySelector('.q-bar i'),
    count: root.querySelector('.q-count'),
    chip: root.querySelector('.q-chip'),
    q: root.querySelector('.q-text'),
    body: root.querySelector('.q-body'),
    verdict: root.querySelector('.q-verdict'),
    next: root.querySelector('.q-next'),
    done: root.querySelector('.q-done')
  };

  function shuffle(a) {
    for (var k = a.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = a[k]; a[k] = a[j]; a[j] = t;
    }
    return a;
  }

  function label(t) {
    return t === 'tf' ? 'صح أم خطأ' : (t === 'essay' ? 'سؤال مقالي' : 'مسألة');
  }

  function start() {
    order = shuffle(questions.map(function (_, k) { return k; }));
    i = 0; marks = [];
    el.intro.hidden = true;
    el.done.hidden = true;
    el.stage.hidden = false;
    render();
  }

  function render() {
    answered = false; picked = null;
    var q = questions[order[i]];
    el.bar.style.width = (i / order.length * 100) + '%';
    el.count.textContent = 'السؤال ' + (i + 1) + ' من ' + order.length;
    el.chip.textContent = label(q.t);
    el.q.textContent = q.q;
    el.verdict.hidden = true;
    el.verdict.className = 'q-verdict';
    el.verdict.innerHTML = '';
    el.next.hidden = true;
    el.body.innerHTML = '';

    if (q.t === 'tf') {
      var row = document.createElement('div');
      row.className = 'q-options';
      ['صح', 'خطأ'].forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'q-opt';
        b.textContent = opt;
        b.addEventListener('click', function () { grade(opt, q, b, row); });
        row.appendChild(b);
      });
      el.body.appendChild(row);
    } else {
      var ta = document.createElement('textarea');
      ta.className = 'q-write';
      ta.rows = 4;
      ta.placeholder = q.t === 'case'
        ? 'اكتب خطوات الحل هنا قبل ما تشوف الإجابة (اختياري)'
        : 'اكتب نقاط إجابتك هنا قبل ما تشوف الإجابة (اختياري)';
      ta.setAttribute('aria-label', 'إجابتك');
      el.body.appendChild(ta);

      var show = document.createElement('button');
      show.type = 'button';
      show.className = 'q-btn';
      show.textContent = 'أظهر الإجابة النموذجية';
      show.addEventListener('click', function () {
        show.hidden = true;
        ta.readOnly = true;
        revealModel(q);
      });
      el.body.appendChild(show);
    }
  }

  function revealModel(q) {
    var box = document.createElement('div');
    box.className = 'q-model';
    box.innerHTML = '<p class="q-model-h">الإجابة النموذجية</p>';
    var p = document.createElement('p');
    p.textContent = q.model;
    box.appendChild(p);

    var ask = document.createElement('p');
    ask.className = 'q-self';
    ask.textContent = 'قارن إجابتك بها بصراحة:';
    box.appendChild(ask);

    var row = document.createElement('div');
    row.className = 'q-options';
    [['أجبت صح', true], ['أجبت غلط', false]].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.textContent = pair[0];
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        marks.push({ i: order[i], ok: pair[1] });
        Array.prototype.forEach.call(row.children, function (c) { c.disabled = true; });
        b.classList.add(pair[1] ? 'is-right' : 'is-wrong');
        verdict(pair[1] ? 'تمام، سجّلناها صح.' : 'مفيش مشكلة، سجّلناها غلط وراجعها بعدين.', pair[1]);
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    el.body.appendChild(box);
    box.scrollIntoView({ block: 'nearest' });
  }

  function grade(choice, q, btn, row) {
    if (answered) return;
    answered = true;
    var ok = choice === q.a;
    marks.push({ i: order[i], ok: ok });
    Array.prototype.forEach.call(row.children, function (c) {
      c.disabled = true;
      if (c.textContent === q.a) c.classList.add('is-right');
    });
    if (!ok) btn.classList.add('is-wrong');

    var msg = ok ? 'صح. ' + (q.why || '') : 'الإجابة الصحيحة: ' + q.a + '. ' + (q.why || '');
    verdict(msg, ok);
  }

  function verdict(text, ok) {
    el.verdict.hidden = false;
    el.verdict.className = 'q-verdict ' + (ok ? 'ok' : 'no');
    el.verdict.textContent = text;
    el.next.hidden = false;
    el.next.focus({ preventScroll: true });
  }

  function next() {
    i++;
    if (i >= order.length) return finish();
    render();
  }

  function finish() {
    el.bar.style.width = '100%';
    el.stage.hidden = true;
    el.done.hidden = false;
    var right = marks.filter(function (m) { return m.ok; }).length;
    var pct = Math.round(right / order.length * 100);
    var msg = pct >= 85 ? 'جاهز للامتحان. راجع الأخطاء مرة واحدة وخلاص.'
      : pct >= 70 ? 'مستواك كويس. الأخطاء اللي تحت هي اللي تستحق نص ساعة كمان.'
      : pct >= 50 ? 'نص الطريق. ارجع للوحدات اللي جبت فيها أخطاء قبل ما تعيد الاختبار.'
      : 'المادة لسه محتاجة مراجعة. اقرا الوحدات تاني، وبعدها اعيد الاختبار.';

    el.done.innerHTML = '';
    var h = document.createElement('p');
    h.className = 'q-score';
    h.innerHTML = '<strong>' + right + '</strong> من ' + order.length + ' <span>(' + pct + '%)</span>';
    el.done.appendChild(h);
    var p = document.createElement('p');
    p.className = 'q-score-msg';
    p.textContent = msg;
    el.done.appendChild(p);

    var wrong = marks.filter(function (m) { return !m.ok; });
    if (wrong.length) {
      var h2 = document.createElement('p');
      h2.className = 'q-model-h';
      h2.textContent = 'الأخطاء (' + wrong.length + ')';
      el.done.appendChild(h2);
      var list = document.createElement('ol');
      list.className = 'q-review';
      wrong.forEach(function (m) {
        var q = questions[m.i];
        var li = document.createElement('li');
        var qp = document.createElement('p');
        qp.className = 'q-review-q';
        qp.textContent = q.q;
        li.appendChild(qp);
        var ap = document.createElement('p');
        ap.className = 'q-review-a';
        ap.textContent = q.t === 'tf' ? ('الصحيح: ' + q.a + '. ' + (q.why || '')) : q.model;
        li.appendChild(ap);
        list.appendChild(li);
      });
      el.done.appendChild(list);
    }

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'q-btn q-again';
    again.textContent = 'أعد الاختبار بترتيب جديد';
    again.addEventListener('click', start);
    el.done.appendChild(again);
    el.done.scrollIntoView({ block: 'nearest' });
  }

  root.querySelector('.q-start').addEventListener('click', start);
  el.next.addEventListener('click', next);
})();
