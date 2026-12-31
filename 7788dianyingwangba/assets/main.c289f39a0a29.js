
(function(){
  "use strict";

  /* ---------- 数据 ---------- */
  var movies = [
    {title:"长夜将明", genre:"悬疑", year:2026, score:"8.9", tag:"新片", desc:"一桩旧案牵出小镇秘密，线索层层回收，适合喜欢推理节奏的观众。", img:"https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=70", alt:"悬疑电影《长夜将明》海报：夜晚影院中一排红色座椅"},
    {title:"潮汐之上", genre:"剧情", year:2025, score:"8.4", tag:"口碑", desc:"海岛家庭十年变迁，以克制镜头讲述亲情与选择，适合静心观看。", img:"https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=800&q=70", alt:"剧情电影《潮汐之上》剧照：海边日落与远处灯塔"},
    {title:"星轨计划", genre:"科幻", year:2026, score:"8.7", tag:"热映", desc:"近未来太空工程题材，设定完整，视效与人物弧光兼顾。", img:"https://images.unsplash.com/photo-1446776681223-5b7d6aeed3fb?auto=format&fit=crop&w=800&q=70", alt:"科幻电影《星轨计划》概念图：星空下的环形空间站"},
    {title:"纸飞机旅行", genre:"动画", year:2025, score:"8.2", tag:"治愈", desc:"手绘风格动画，讲述少年与纸飞机的城市漫游，画面温暖细腻。", img:"https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=70", alt:"动画电影《纸飞机旅行》画面：电影院内放映的柔和光影"},
    {title:"银色公路", genre:"动作", year:2026, score:"8.1", tag:"爽片", desc:"长途追车与定时任务双线推进，动作设计干净利落。", img:"https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=70", alt:"动作电影《银色公路》剧照：黄昏公路上的车辆灯光"},
    {title:"山野手记", genre:"纪录片", year:2025, score:"8.6", tag:"纪录", desc:"跟随护林员一年四季的巡护日常，素材真实，节奏舒缓。", img:"https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=800&q=70", alt:"纪录片《山野手记》剧照：晨雾中的山林与栈道"},
    {title:"第三个证人", genre:"悬疑", year:2025, score:"8.5", tag:"烧脑", desc:"多视角叙述拼出完整真相，结尾反转建立在前期细节之上。", img:"https://images.unsplash.com/photo-1596727147705-61a532a659bd?auto=format&fit=crop&w=800&q=70", alt:"悬疑电影《第三个证人》画面：胶片卷盘与放映机光束"},
    {title:"夏末合唱团", genre:"剧情", year:2026, score:"8.3", tag:"校园", desc:"关于音乐社团与成长的故事，群像刻画自然，适合与朋友共看。", img:"https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=70", alt:"剧情电影《夏末合唱团》剧照：排练室里的乐谱与椅子"}
  ];

  var state = {
    filter:"all",
    keyword:"",
    likes:{},
    saved:{}
  };

  /* ---------- 元素 ---------- */
  var grid = document.getElementById("movieGrid");
  var hint = document.getElementById("resultHint");
  var empty = document.getElementById("emptyState");
  var input = document.getElementById("keywordInput");
  var chipGroup = document.getElementById("chipGroup");
  var resetBtn = document.getElementById("resetBtn");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 2200);
  }

  /* ---------- 渲染 ---------- */
  function render(){
    var kw = state.keyword.trim().toLowerCase();
    var list = movies.filter(function(m){
      var okGenre = state.filter === "all" || m.genre === state.filter;
      var okKw = !kw ||
        m.title.toLowerCase().indexOf(kw) > -1 ||
        m.genre.toLowerCase().indexOf(kw) > -1 ||
        m.desc.toLowerCase().indexOf(kw) > -1 ||
        String(m.year).indexOf(kw) > -1;
      return okGenre && okKw;
    });

    grid.innerHTML = "";
    list.forEach(function(m, i){
      var card = document.createElement("article");
      card.className = "movie-card";
      card.setAttribute("data-genre", m.genre);

      var liked = !!state.likes[m.title];
      var saved = !!state.saved[m.title];

      card.innerHTML =
        '<div class="thumb">' +
          '<img src="' + m.img + '" alt="' + m.alt + '" loading="lazy" decoding="async">' +
          '<span class="tag">' + m.tag + '</span>' +
          '<span class="score">★ ' + m.score + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + m.title + '</h3>' +
          '<p class="meta">' + m.genre + ' · ' + m.year + ' · 片长参考 110 分钟</p>' +
          '<p class="desc">' + m.desc + '</p>' +
        '</div>' +
        '<div class="card-actions">' +
          '<button class="icon-btn like-btn' + (liked?' liked':'') + '" type="button" data-title="' + m.title + '" aria-pressed="' + (liked?'true':'false') + '">' +
            '<span class="dot" aria-hidden="true"></span>点赞 <span class="num">' + (liked?1:0) + '</span>' +
          '</button>' +
          '<button class="icon-btn save-btn' + (saved?' saved':'') + '" type="button" data-title="' + m.title + '" aria-pressed="' + (saved?'true':'false') + '">' +
            (saved ? '已收藏' : '收藏') +
          '</button>' +
        '</div>';

      grid.appendChild(card);
    });

    if(list.length === 0){
      empty.classList.add("show");
      hint.innerHTML = '没有匹配结果，请调整关键词或题材筛选。';
    } else {
      empty.classList.remove("show");
      var label = state.filter === "all" ? "全部" : state.filter;
      hint.innerHTML = '当前显示 <strong>' + label + '</strong> 片单，共 <strong>' + list.length + '</strong> 部影片。';
    }
  }

  /* ---------- 事件：筛选标签 ---------- */
  chipGroup.addEventListener("click", function(e){
    var btn = e.target.closest(".chip");
    if(!btn) return;
    state.filter = btn.getAttribute("data-filter");
    Array.prototype.forEach.call(chipGroup.querySelectorAll(".chip"), function(c){
      c.setAttribute("aria-pressed", c === btn ? "true" : "false");
    });
    render();
  });

  /* ---------- 事件：搜索 ---------- */
  var debounceTimer = null;
  input.addEventListener("input", function(){
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function(){
      state.keyword = input.value;
      render();
    }, 150);
  });

  resetBtn.addEventListener("click", function(){
    state.filter = "all";
    state.keyword = "";
    input.value = "";
    Array.prototype.forEach.call(chipGroup.querySelectorAll(".chip"), function(c){
      c.setAttribute("aria-pressed", c.getAttribute("data-filter") === "all" ? "true" : "false");
    });
    render();
    showToast("已重置筛选条件");
  });

  /* ---------- 事件：点赞 / 收藏 ---------- */
  grid.addEventListener("click", function(e){
    var likeBtn = e.target.closest(".like-btn");
    var saveBtn = e.target.closest(".save-btn");

    if(likeBtn){
      var t1 = likeBtn.getAttribute("data-title");
      state.likes[t1] = !state.likes[t1];
      var on = state.likes[t1];
      likeBtn.classList.toggle("liked", on);
      likeBtn.setAttribute("aria-pressed", on ? "true" : "false");
      var num = likeBtn.querySelector(".num");
      if(num) num.textContent = on ? 1 : 0;
      showToast(on ? "已为《" + t1 + "》点赞" : "已取消点赞");
      return;
    }

    if(saveBtn){
      var t2 = saveBtn.getAttribute("data-title");
      state.saved[t2] = !state.saved[t2];
      var on2 = state.saved[t2];
      saveBtn.classList.toggle("saved", on2);
      saveBtn.setAttribute("aria-pressed", on2 ? "true" : "false");
      saveBtn.textContent = on2 ? "已收藏" : "收藏";
      showToast(on2 ? "已收藏《" + t2 + "》" : "已取消收藏");
    }
  });

  /* ---------- 事件：FAQ 折叠 ---------- */
  var faqList = document.getElementById("faqList");
  faqList.addEventListener("click", function(e){
    var btn = e.target.closest(".faq-q");
    if(!btn) return;
    var item = btn.parentElement;
    var panel = item.querySelector(".faq-a");
    var isOpen = item.classList.contains("open");

    Array.prototype.forEach.call(faqList.querySelectorAll(".faq-item"), function(it){
      it.classList.remove("open");
      it.querySelector(".faq-a").style.maxHeight = "0px";
      it.querySelector(".faq-q").setAttribute("aria-expanded","false");
    });

    if(!isOpen){
      item.classList.add("open");
      panel.style.maxHeight = panel.scrollHeight + "px";
      btn.setAttribute("aria-expanded","true");
    }
  });

  /* ---------- 事件：移动端导航 ---------- */
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");

  navToggle.addEventListener("click", function(){
    var expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
    primaryNav.classList.toggle("open", !expanded);
  });

  primaryNav.addEventListener("click", function(e){
    if(e.target.tagName === "A"){
      Array.prototype.forEach.call(primaryNav.querySelectorAll("a"), function(a){
        a.classList.toggle("active", a === e.target);
      });
      if(window.innerWidth < 900){
        primaryNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded","false");
      }
    }
  });

  /* ---------- 事件：复制与分享 ---------- */
  document.getElementById("copyLinkBtn").addEventListener("click", function(){
    var url = window.location.href;
    function done(){
      showToast("页面链接已复制，可分享给好友");
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(function(){
        fallbackCopy(url, done);
      });
    } else {
      fallbackCopy(url, done);
    }
  });

  function fallbackCopy(text, cb){
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly","");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand("copy"); }catch(err){}
    document.body.removeChild(ta);
    cb();
  }

  document.getElementById("shareBtn").addEventListener("click", function(){
    var shareData = {
      title: document.title,
      text: "7788电影网：精选高清电影片单与观影指南",
      url: window.location.href
    };
    if(navigator.share){
      navigator.share(shareData).catch(function(){
        showToast("可复制页面链接后发送给好友");
      });
    } else {
      showToast("当前环境不支持直接分享，请使用“复制页面链接”");
    }
  });

  /* ---------- 事件：回到顶部 ---------- */
  var toTop = document.getElementById("toTop");
  window.addEventListener("scroll", function(){
    if(window.pageYOffset > 420){
      toTop.classList.add("show");
    } else {
      toTop.classList.remove("show");
    }
  }, { passive:true });

  toTop.addEventListener("click", function(){
    window.scrollTo({ top:0, behavior:"smooth" });
  });

  /* ---------- 初始渲染 ---------- */
  render();
})();
