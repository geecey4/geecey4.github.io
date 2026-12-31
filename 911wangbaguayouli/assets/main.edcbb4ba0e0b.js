
(function () {
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function setNav(open) {
    mainNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  navToggle.addEventListener('click', function () {
    setNav(!mainNav.classList.contains('open'));
  });

  mainNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setNav(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (mainNav.classList.contains('open')) setNav(false);
      closeAllModals();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 900) setNav(false);
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- 搜索 + 标签筛选 ---------- */
  var searchInput = document.getElementById('topicSearch');
  var tagWrap = document.getElementById('tagFilters');
  var grid = document.getElementById('topicGrid');
  var resultHint = document.getElementById('resultHint');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var activeTag = 'all';

  var emptyBox = document.createElement('div');
  emptyBox.className = 'empty';
  emptyBox.textContent = '没有找到匹配的话题，换个关键词或选择「全部」标签试试。';

  function applyFilter() {
    var kw = (searchInput.value || '').trim().toLowerCase();
    var shown = 0;

    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tags') || '');
      var keys = (card.getAttribute('data-keys') || '') + ' ' + card.textContent;
      var matchTag = (activeTag === 'all') || tags.indexOf(activeTag) !== -1;
      var matchKw = !kw || keys.toLowerCase().indexOf(kw) !== -1;
      var ok = matchTag && matchKw;
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });

    if (shown === 0) {
      if (!grid.contains(emptyBox)) grid.appendChild(emptyBox);
    } else if (grid.contains(emptyBox)) {
      grid.removeChild(emptyBox);
    }

    var tagText = activeTag === 'all' ? '全部' : activeTag;
    resultHint.textContent = '共 ' + shown + ' 条话题，标签：' + tagText +
      (kw ? '，关键词：「' + kw + '」' : '') + '。';
  }

  searchInput.addEventListener('input', applyFilter);

  tagWrap.addEventListener('click', function (e) {
    var btn = e.target.closest('.tag');
    if (!btn) return;
    activeTag = btn.getAttribute('data-tag');
    Array.prototype.forEach.call(tagWrap.querySelectorAll('.tag'), function (t) {
      t.setAttribute('aria-pressed', t === btn ? 'true' : 'false');
    });
    applyFilter();
  });

  /* ---------- 点赞 / 收藏 / 复制 ---------- */
  grid.addEventListener('click', function (e) {
    var likeBtn = e.target.closest('.js-like');
    if (likeBtn) {
      var pressed = likeBtn.getAttribute('aria-pressed') === 'true';
      var base = parseInt(likeBtn.getAttribute('data-base'), 10);
      var numEl = likeBtn.querySelector('span');
      likeBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      likeBtn.classList.toggle('liked', !pressed);
      numEl.textContent = pressed ? base : base + 1;
      showToast(pressed ? '已取消点赞' : '感谢点赞，热度 +1');
      return;
    }

    var saveBtn = e.target.closest('.js-save');
    if (saveBtn) {
      var saved = saveBtn.getAttribute('aria-pressed') === 'true';
      saveBtn.setAttribute('aria-pressed', saved ? 'false' : 'true');
      saveBtn.classList.toggle('saved', !saved);
      saveBtn.querySelector('.js-save-text').textContent = saved ? '收藏' : '已收藏';
      showToast(saved ? '已取消收藏' : '已加入收藏夹');
      return;
    }

    var copyBtn = e.target.closest('.js-copy');
    if (copyBtn) {
      var card = copyBtn.closest('.card');
      var title = card ? card.querySelector('h3').textContent.trim() : document.title;
      var link = location.href.split('#')[0] + '#topics';
      var text = title + ' ' + link;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('链接已复制，去分享给朋友吧');
        }).catch(function () {
          showToast('复制失败，请手动复制地址栏链接');
        });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast('链接已复制，去分享给朋友吧');
        } catch (err) {
          showToast('复制失败，请手动复制地址栏链接');
        }
        document.body.removeChild(ta);
      }
    }
  });

  /* ---------- FAQ 折叠 ---------- */
  var faqList = document.getElementById('faqList');
  faqList.addEventListener('click', function (e) {
    var q = e.target.closest('.faq-q');
    if (!q) return;
    var isOpen = q.getAttribute('aria-expanded') === 'true';
    var panel = q.parentElement.nextElementSibling;
    q.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    if (panel) panel.classList.toggle('open', !isOpen);
  });

  /* ---------- 弹窗 ---------- */
  var backdrops = Array.prototype.slice.call(document.querySelectorAll('.modal-back'));

  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    closeAllModals();
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
    var firstField = m.querySelector('input, textarea, select, button');
    if (firstField) firstField.focus();
  }

  function closeAllModals() {
    backdrops.forEach(function (b) { b.classList.remove('open'); });
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-modal]');
    if (opener) {
      openModal(opener.getAttribute('data-open-modal'));
      return;
    }
    if (e.target.closest('[data-close-modal]')) {
      closeAllModals();
      return;
    }
    if (e.target.classList && e.target.classList.contains('modal-back')) {
      closeAllModals();
    }
  });

  /* 焦点陷阱（简单实现） */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var open = document.querySelector('.modal-back.open');
    if (!open) return;
    var focusables = open.querySelectorAll('button, input, textarea, select, a[href]');
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------- 提交爆料 ---------- */
  var submitSend = document.getElementById('submitSend');
  var submitMsg = document.getElementById('submitMsg');

  submitSend.addEventListener('click', function () {
    var title = document.getElementById('subTitle').value.trim();
    var desc = document.getElementById('subDesc').value.trim();
    if (title.length < 4) {
      submitMsg.textContent = '请填写至少 4 个字的话题标题。';
      document.getElementById('subTitle').focus();
      return;
    }
    if (desc.length < 12) {
      submitMsg.textContent = '请补充更完整的线索描述（不少于 12 个字）。';
      document.getElementById('subDesc').focus();
      return;
    }
    submitMsg.textContent = '';
    document.getElementById('submitForm').reset();
    closeAllModals();
    showToast('线索已提交，编辑核对后会安排展示');
  });

  /* ---------- 提交反馈 ---------- */
  var fbSend = document.getElementById('fbSend');
  var fbMsg = document.getElementById('fbMsg');

  fbSend.addEventListener('click', function () {
    var desc = document.getElementById('fbDesc').value.trim();
    if (desc.length < 6) {
      fbMsg.textContent = '请填写至少 6 个字的补充说明。';
      document.getElementById('fbDesc').focus();
      return;
    }
    fbMsg.textContent = '';
    document.getElementById('feedbackForm').reset();
    closeAllModals();
    showToast('反馈已收到，感谢你的更正与建议');
  });

  /* ---------- 订阅 ---------- */
  var subForm = document.getElementById('subForm');
  var subMsg = document.getElementById('subMsg');

  subForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('subEmail').value.trim();
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(email)) {
      subMsg.textContent = '邮箱格式似乎不正确，请检查后重试。';
      return;
    }
    subMsg.textContent = '订阅成功，每周话题精选将发送至 ' + email + '。';
    subForm.reset();
    showToast('订阅成功');
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  var ticking = false;

  function updateToTop() {
    var show = window.scrollY > 420;
    toTop.classList.toggle('show', show);
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateToTop);
      ticking = true;
    }
  }, { passive: true });

  updateToTop();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 卡片键盘可达性：空格/回车触发按钮 ---------- */
  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var btn = e.target.closest('.act');
    if (btn && e.target === btn) {
      e.preventDefault();
      btn.click();
    }
  });

  applyFilter();
})();
