// Sample of the extension: a small page, its map, and Previous / Next
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var sheet = $('sheet'), links = [].slice.call(sheet.querySelectorAll('a')), bad = links.filter(function (a) { return a.dataset.kind; });
  var now = -1, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function middle(a) { return a.offsetTop + a.offsetHeight / 2; }

  function drawMap() {
    $('map').replaceChildren.apply($('map'), links.map(function (a) {
      var i = document.createElement('i');
      i.style.top = 3 + 94 * middle(a) / sheet.scrollHeight + '%';
      if (a.dataset.kind) i.className = 'bad k-' + a.dataset.kind + (bad[now] === a ? ' now' : '');
      return i;
    }));
  }

  bad.forEach(function (a, i) {
    var li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('span'), k = document.createElement('em');
    b.type = 'button';
    b.className = 'k-' + a.dataset.kind;
    t.textContent = a.textContent;
    k.textContent = a.dataset.kind;
    s.append(k, ' ' + a.dataset.host);
    b.append(t, s);
    b.addEventListener('click', function () { show(i); });
    li.append(b);
    $('popList').append(li);
  });

  function show(i) {
    now = (i + bad.length) % bad.length;
    var a = bad[now];
    sheet.scrollTo({ top: middle(a) - sheet.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' });
    if (!calm && a.animate) a.animate([{ outlineOffset: '14px' }, { outlineOffset: '2px' }], { duration: 450, iterations: 2, delay: 200, easing: 'ease-out' });
    [].forEach.call($('popList').querySelectorAll('button'), function (b, n) { b.setAttribute('aria-current', n === now); });
    $('dNext').textContent = 'Next';
    $('popSum').textContent = (now + 1) + ' of ' + bad.length + ' dangerous links';
    drawMap();
  }
  $('dNext').addEventListener('click', function () { show(now + 1); });
  $('dPrev').addEventListener('click', function () { show(now < 0 ? bad.length - 1 : now - 1); });
  drawMap();
  addEventListener('resize', drawMap);
  addEventListener('load', drawMap);
})();

// Check one link with the live server. The link is never opened.
(function () {
  var form = document.getElementById('checkForm'), input = document.getElementById('url'), out = document.getElementById('answer');
  var button = form.querySelector('button');
  var TEXT = {
    SAFE: ['No danger found', ' in this address. The model can miss new threats, so be careful if the message was unexpected.'],
    PHISHING: ['This looks like phishing.', ' It may copy a real site to steal passwords or money. Don\'t open it.'],
    MALWARE: ['This looks like malware.', ' It may try to install harmful software. Don\'t open it.'],
    DEFACEMENT: ['This looks like a hacked page.', ' Someone may have changed the site. Don\'t open it.']
  };
  function say(strong, rest, kind) {
    var b = document.createElement('b');
    b.textContent = strong;
    out.className = kind ? 'k-' + kind : '';
    out.replaceChildren(b, rest || '');
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var url = input.value.trim();
    if (!/^(https?:\/\/)?[^\s\/.]+\.[^\s]{2,}$/i.test(url)) {
      say('Enter a full link,', ' such as https://www.example.com/page');
      input.focus();
      return;
    }
    button.disabled = true;
    say('Checking the link', '');
    var slow = setTimeout(function () { say('Still checking.', ' The free server may be waking up, which can take a minute.'); }, 5000);
    try {
      var r = await fetch('https://malurl-final.onrender.com/predict', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: url }), signal: AbortSignal.timeout(90000)
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var label = (await r.json()).prediction, t = TEXT[label];
      if (!t) throw new Error('unknown answer');
      say(t[0], t[1], label);
    } catch (err) {
      say('The server didn\'t answer.', ' Try again in a minute, or use the extension, which works without the server.');
    }
    clearTimeout(slow);
    button.disabled = false;
  });
})();

// Show the version that the download on GitHub has now
fetch("https://raw.githubusercontent.com/iamsantanu21/MalURLX/main/extension/manifest.json")
  .then((r) => r.json())
  .then((m) => { if (/^[\d.]+$/.test(m.version)) document.getElementById("version").textContent = m.version; })
  .catch(() => {}); // the number written in the page stays
