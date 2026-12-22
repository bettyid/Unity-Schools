// Book a session -> WhatsApp (Unity Schools, 0803 656 1110)
(function () {
  var form = document.getElementById('bookForm');
  var nameEl = document.getElementById('bookName');
  var phoneEl = document.getElementById('bookPhone');
  var classEl = document.getElementById('bookClass');
  var topicEl = document.getElementById('bookTopic');
  var dateEl = document.getElementById('bookDate');
  var timeEl = document.getElementById('bookTime');
  var review = document.getElementById('bookReview');
  var formError = document.getElementById('bookError');
  var hint = document.getElementById('whenHint');

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmtTime(h, m) {
    var suffix = h >= 12 ? 'pm' : 'am';
    var hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ':' + pad(m) + suffix;
  }
  function parseDate(v) {
    if (!v) return null;
    var p = v.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function isWeekday(d) { return d && d.getDay() >= 1 && d.getDay() <= 5; }

  var today = new Date(); today.setHours(0, 0, 0, 0);
  dateEl.min = iso(today);

  // Time slots: 8:00am-4:30pm starts, every 30 min (school closes 5pm)
  function buildTimes() {
    var chosen = timeEl.value;
    var d = parseDate(dateEl.value);
    var now = new Date();
    var isToday = d && iso(d) === iso(now);
    timeEl.innerHTML = '<option value="">Choose a time</option>';
    var count = 0;
    for (var mins = 8 * 60; mins <= 16 * 60 + 30; mins += 30) {
      var h = Math.floor(mins / 60), m = mins % 60;
      if (isToday && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()))) continue;
      var opt = document.createElement('option');
      opt.value = pad(h) + ':' + pad(m);
      opt.textContent = fmtTime(h, m);
      timeEl.appendChild(opt);
      count++;
    }
    if (chosen && timeEl.querySelector('option[value="' + chosen + '"]')) timeEl.value = chosen;
    if (d && !isWeekday(d)) hint.textContent = 'The school is closed on weekends — please choose Monday to Friday.';
    else if (d && count === 0) hint.textContent = 'No times left today — please choose the next school day.';
    else if (d) hint.textContent = 'Times shown are within school hours, 8am to 5pm. The school confirms on WhatsApp.';
    else hint.textContent = 'Pick a day and we will show the times still available that day.';
  }

  function prettyWhen() {
    var d = parseDate(dateEl.value);
    if (!d || !timeEl.value) return '';
    var p = timeEl.value.split(':').map(Number);
    var day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return day + ' at ' + fmtTime(p[0], p[1]);
  }

  function buildMessage() {
    var lines = ['Hello Unity Schools, I would like to book a session.'];
    if (nameEl.value.trim()) lines.push('My name is ' + nameEl.value.trim() + '.');
    if (phoneEl.value.trim()) lines.push('My phone number is ' + phoneEl.value.trim() + '.');
    if (classEl.value) lines.push("Child's class: " + classEl.value + '.');
    if (topicEl.value.trim()) lines.push('I would like to discuss: ' + topicEl.value.trim());
    var when = prettyWhen();
    lines.push('Preferred date and time: ' + (when || '(choose a date and time)'));
    lines.push('Will you be available, sir, by this time? If not, tell me the time you would be available for me to book a session with you.');
    return lines.join('\n');
  }
  function refresh() { review.textContent = buildMessage(); }

  function setError(el, errId, bad) {
    el.setAttribute('aria-invalid', bad ? 'true' : 'false');
    document.getElementById(errId).hidden = !bad;
    return !bad;
  }
  function validate() {
    var d = parseDate(dateEl.value);
    var dateBad = !d || !isWeekday(d) || d < today;
    var checks = [
      [nameEl, 'err-name', !nameEl.value.trim()],
      [phoneEl, 'err-phone', phoneEl.value.replace(/\D/g, '').length < 7],
      [dateEl, 'err-date', dateBad],
      [timeEl, 'err-time', !timeEl.value]
    ];
    var firstBad = null;
    checks.forEach(function (c) {
      var ok = setError(c[0], c[1], c[2]);
      if (!ok && !firstBad) firstBad = c[0];
    });
    return firstBad;
  }

  [nameEl, phoneEl, classEl, topicEl].forEach(function (el) {
    el.addEventListener('input', refresh);
    el.addEventListener('change', refresh);
  });
  dateEl.addEventListener('change', function () { buildTimes(); refresh(); });
  timeEl.addEventListener('change', refresh);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) {
      formError.textContent = 'Please complete the highlighted fields, then send again.';
      formError.hidden = false;
      bad.focus();
      return;
    }
    formError.hidden = true;
    var url = 'https://wa.me/2348036561110?text=' + encodeURIComponent(buildMessage());
    window.open(url, '_blank', 'noopener');
  });

  buildTimes();
  refresh();
})();
