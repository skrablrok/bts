/* i18n.js — jezik strani in prevodi besedil v skriptah.
   Na slovenskih straneh ni prevodov (BTS_I18N ni naložen) → besedila ostanejo slovenska.
   Na /en/ in /bs/ straneh se prej naloži js/lang/<jezik>.js (ustvari ga orodja/prevodi/prevedi.js). */
(function () {
  var html = document.documentElement;
  window.BTS_LANG = (html.getAttribute('lang') || 'sl').slice(0, 2);
  window.BTS_ROOT = html.getAttribute('data-root') || '';
  window.BTS_T = function (s) {
    var d = window.BTS_I18N;
    return d && Object.prototype.hasOwnProperty.call(d, s) ? d[s] : s;
  };
})();
