/* ==========================================================================
   PokéLab · 交互脚本
   1) 滚动入场动画  2) 图鉴属性筛选  3) 属性相克查询  4) 对战知识小测
   全部页面通过相对路径 js/main.js 引用，无任何外部依赖。
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------- 1. 滚动入场 ---------------- */
  var revealEls = document.querySelectorAll(".reveal");

  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              entries[i].target.classList.add("is-in");
              io.unobserve(entries[i].target);
            }
          }
        },
        { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
      );
      for (var r = 0; r < revealEls.length; r++) io.observe(revealEls[r]);
    } else {
      for (var k = 0; k < revealEls.length; k++) revealEls[k].classList.add("is-in");
    }

    /* 兜底：若 1.5 秒内没有任何元素被标记（例如观察器异常），
       直接全部显示，杜绝「内容看不见」的情况 */
    window.setTimeout(function () {
      if (!document.querySelector(".reveal.is-in")) {
        for (var n = 0; n < revealEls.length; n++) revealEls[n].classList.add("is-in");
      }
    }, 1500);
  }

  /* 取 SVG 图标（sprite 定义在同页面的 <svg> 中） */
  function icon(id) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + id + '"></use></svg>';
  }

  /* ---------------- 2. 图鉴筛选 ---------------- */
  var filterBar = document.getElementById("filterBar");

  if (filterBar) {
    var cards = document.querySelectorAll(".dex-card");
    var counter = document.getElementById("dexCount");
    var emptyTip = document.getElementById("dexEmpty");

    filterBar.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".filter-btn");
      if (!btn) return;

      var all = filterBar.querySelectorAll(".filter-btn");
      for (var i = 0; i < all.length; i++) all[i].setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true");

      var want = btn.getAttribute("data-filter");
      var shown = 0;

      for (var j = 0; j < cards.length; j++) {
        var types = " " + cards[j].getAttribute("data-types") + " ";
        var hit = want === "all" || types.indexOf(" " + want + " ") !== -1;
        cards[j].classList.toggle("is-hidden", !hit);
        if (hit) shown++;
      }

      if (counter) counter.textContent = shown;
      if (emptyTip) emptyTip.classList.toggle("is-on", shown === 0);
    });
  }

  /* ---------------- 3. 属性相克查询 ---------------- */
  var typePicker = document.getElementById("typePicker");

  if (typePicker && window.PK) {
    var PK = window.PK;
    var panel = document.getElementById("typePanel");

    function chip(key) {
      var t = PK.byKey(key);
      if (!t) return "";
      return (
        '<span class="mini-chip" style="background:' + t.color + '">' +
        icon(key) + t.zh + "</span>"
      );
    }

    function row(cls, tag, list, emptyText) {
      var body = "";
      if (list && list.length) {
        for (var i = 0; i < list.length; i++) body += chip(list[i]);
      } else {
        body = '<em class="type-row__none">' + emptyText + "</em>";
      }
      return (
        '<div class="type-row"><span class="type-row__tag ' + cls + '">' + tag +
        '</span><div class="type-row__list">' + body + "</div></div>"
      );
    }

    function renderType(key) {
      var t = PK.byKey(key);
      var c = PK.CHART[key];
      if (!t || !c) return;

      panel.innerHTML =
        '<div class="type-panel__head">' +
          '<div class="type-panel__mark" style="background:' + t.color + '">' + icon(key) + "</div>" +
          "<div>" +
            '<h2 class="type-panel__title">' + t.zh + ' 属性</h2>' +
            '<span class="type-panel__en">' + t.en + " · Attacking</span>" +
          "</div>" +
        "</div>" +
        row("tag-x2", "效果绝佳 ×2", c.x2, "对本属性招式没有额外优势") +
        row("tag-half", "效果不好 ×0.5", c.half, "没有减伤的属性") +
        row("tag-zero", "没有效果 ×0", c.zero, "没有完全免疫的属性") +
        '<div class="note-box">上表为<b>「' + t.zh +
        '」属性作为攻击方</b>时的克制关系。若防守方是双属性宝可梦，' +
        "两种属性的倍率会相乘：例如「草／冰」被火属性招式命中时承受 <b>4 倍</b>伤害。</div>";

      var btns = typePicker.querySelectorAll(".type-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-type") === key ? "true" : "false");
      }
    }

    /* 生成 18 个属性按钮 */
    var btnHtml = "";
    for (var b = 0; b < PK.TYPES.length; b++) {
      var tb = PK.TYPES[b];
      btnHtml +=
        '<button class="type-btn" type="button" data-type="' + tb.key +
        '" aria-pressed="false" style="--c:' + tb.color + '">' +
        '<span style="color:' + tb.color + ';display:inline-flex">' + icon(tb.key) + "</span>" +
        tb.zh + "</button>";
    }
    typePicker.innerHTML = btnHtml;

    typePicker.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".type-btn");
      if (btn) renderType(btn.getAttribute("data-type"));
    });

    renderType("fire");
  }

  /* ---------------- 4. 知识小测 ---------------- */
  var quiz = document.getElementById("quiz");

  if (quiz) {
    var QUESTIONS = [
      {
        q: "「电」属性的招式，对下列哪一种属性的宝可梦完全没有效果？",
        options: ["飞行", "水", "地面", "草"],
        answer: 2,
        tip: "地面属性对电属性招式免疫，这也是地面系宝可梦常见的联防手段。"
      },
      {
        q: "「妖精」属性招式对哪一种属性效果绝佳？",
        options: ["钢", "龙", "火", "毒"],
        answer: 1,
        tip: "妖精属性自第六世代加入，专门克制当时过于强势的龙属性。"
      },
      {
        q: "宝可梦使用与自身属性相同的招式时，伤害获得的加成倍数约为？",
        options: ["1.0 倍", "1.2 倍", "1.5 倍", "2.0 倍"],
        answer: 2,
        tip: "这个机制通常称为 STAB（Same-Type Attack Bonus），倍率是 1.5。"
      },
      {
        q: "下列哪一项不属于「状态异常」？",
        options: ["中毒", "麻痹", "混乱", "灼伤"],
        answer: 2,
        tip: "混乱属于会自行解除的「临时状态」，而中毒、麻痹、灼伤、睡眠、冰冻会持续到被治愈。"
      },
      {
        q: "双属性宝可梦有可能承受 4 倍伤害，原因是？",
        options: ["两个属性都被该招式克制", "自身等级过低", "招式威力超过 100", "天气加成叠加"],
        answer: 0,
        tip: "双属性的倍率相乘：2 × 2 = 4 倍，这也是「草／冰」等组合的致命弱点。"
      }
    ];

    var idxEl = document.getElementById("quizIdx");
    var qEl = document.getElementById("quizQ");
    var optEl = document.getElementById("quizOptions");
    var fbEl = document.getElementById("quizFeedback");
    var scoreEl = document.getElementById("quizScore");
    var nextBtn = document.getElementById("quizNext");

    var current = 0;
    var score = 0;
    var locked = false;
    var finished = false;

    function paint() {
      var item = QUESTIONS[current];
      locked = false;
      idxEl.textContent = "Q" + (current + 1);
      qEl.textContent = item.q;
      fbEl.textContent = "";
      nextBtn.textContent = current === QUESTIONS.length - 1 ? "查看结果" : "下一题";
      nextBtn.disabled = true;
      nextBtn.style.opacity = "0.45";

      var html = "";
      for (var i = 0; i < item.options.length; i++) {
        html += '<button class="quiz__opt" type="button" data-i="' + i + '">' +
          String.fromCharCode(65 + i) + ". " + item.options[i] + "</button>";
      }
      optEl.innerHTML = html;
    }

    optEl.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".quiz__opt");
      if (!btn || locked) return;

      locked = true;
      var pick = parseInt(btn.getAttribute("data-i"), 10);
      var item = QUESTIONS[current];
      var all = optEl.querySelectorAll(".quiz__opt");

      for (var i = 0; i < all.length; i++) {
        all[i].disabled = true;
        if (parseInt(all[i].getAttribute("data-i"), 10) === item.answer) {
          all[i].classList.add("is-correct");
        }
      }

      if (pick === item.answer) {
        score++;
        fbEl.textContent = "答对了。" + item.tip;
      } else {
        btn.classList.add("is-wrong");
        fbEl.textContent = "正确答案是 " + String.fromCharCode(65 + item.answer) + "。" + item.tip;
      }

      scoreEl.textContent = score;
      nextBtn.disabled = false;
      nextBtn.style.opacity = "1";
    });

    nextBtn.addEventListener("click", function () {
      if (finished) {
        current = 0;
        score = 0;
        finished = false;
        scoreEl.textContent = "0";
        paint();
        return;
      }

      if (!locked) return;

      if (current < QUESTIONS.length - 1) {
        current++;
        paint();
        return;
      }

      finished = true;
      qEl.textContent = "小测结束，你答对了 " + score + " / " + QUESTIONS.length + " 题。";
      idxEl.textContent = "END";
      optEl.innerHTML = "";
      fbEl.textContent =
        score === QUESTIONS.length
          ? "属性相克是宝可梦对战的地基，你已经掌握得相当扎实。"
          : "属性相克表不用背，打多了自然会形成直觉，回到上方相克查询多刷几次即可。";
      nextBtn.textContent = "重新作答";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "1";
    });

    paint();
  }

  /* ---------------- 5. 孵蛋：蛋群配对检查 ---------------- */
  var pairA = document.getElementById("pairA");

  if (pairA) {
    /* 十五个蛋群的中文名 */
    var EGG_GROUPS = {
      monster: "怪兽", water1: "水中1", water2: "水中2", water3: "水中3",
      bug: "虫", flying: "飞行", field: "陆上", fairy: "妖精",
      plant: "植物", humanlike: "人形", mineral: "矿物", amorphous: "不定形",
      dragon: "龙", ditto: "百变怪", undiscovered: "未发现"
    };

    /* male：雄性比例（%），null 表示无性别；child：子代的最初形态（默认与自身同名） */
    var BREED_DEX = [
      { key: "bulbasaur", zh: "妙蛙种子", groups: ["monster", "plant"], male: 87.5 },
      { key: "charmander", zh: "小火龙", groups: ["monster", "dragon"], male: 87.5 },
      { key: "squirtle", zh: "杰尼龟", groups: ["monster", "water1"], male: 87.5 },
      { key: "pikachu", zh: "皮卡丘", groups: ["field", "fairy"], male: 50, child: "皮丘" },
      { key: "eevee", zh: "伊布", groups: ["field"], male: 87.5 },
      { key: "vulpix", zh: "六尾", groups: ["field"], male: 25 },
      { key: "pidgey", zh: "波波", groups: ["flying"], male: 50 },
      { key: "magikarp", zh: "鲤鱼王", groups: ["water2", "dragon"], male: 50 },
      { key: "dratini", zh: "迷你龙", groups: ["water1", "dragon"], male: 50 },
      { key: "snorlax", zh: "卡比兽", groups: ["monster"], male: 87.5, child: "小卡比兽" },
      { key: "gastly", zh: "鬼斯", groups: ["amorphous"], male: 50 },
      { key: "magnemite", zh: "小磁怪", groups: ["mineral"], male: null },
      { key: "ditto", zh: "百变怪", groups: ["ditto"], male: null },
      { key: "mewtwo", zh: "超梦", groups: ["undiscovered"], male: null }
    ];

    var pairB = document.getElementById("pairB");
    var pairAGender = document.getElementById("pairAGender");
    var pairBGender = document.getElementById("pairBGender");
    var pairResult = document.getElementById("pairResult");

    function findMon(key) {
      for (var i = 0; i < BREED_DEX.length; i++) {
        if (BREED_DEX[i].key === key) return BREED_DEX[i];
      }
      return null;
    }

    function groupNames(mon) {
      var out = [];
      for (var i = 0; i < mon.groups.length; i++) out.push(EGG_GROUPS[mon.groups[i]]);
      return out;
    }

    function groupChips(mon) {
      var names = groupNames(mon);
      var html = "";
      for (var i = 0; i < names.length; i++) {
        html += '<span class="chip chip--plain">' + names[i] + "</span>";
      }
      return html;
    }

    function sharedGroups(a, b) {
      var out = [];
      for (var i = 0; i < a.groups.length; i++) {
        if (b.groups.indexOf(a.groups[i]) !== -1) out.push(a.groups[i]);
      }
      return out;
    }

    function syncGender(sel, mon) {
      if (mon.male === null) {
        sel.innerHTML = '<option value="x">无性别</option>';
        sel.disabled = true;
        return;
      }
      var keep = sel.disabled ? "m" : sel.value;
      sel.innerHTML = '<option value="m">♂ 雄性</option><option value="f">♀ 雌性</option>';
      sel.disabled = false;
      sel.value = keep === "f" ? "f" : "m";
    }

    function renderPair() {
      var A = findMon(pairA.value);
      var B = findMon(pairB.value);
      if (!A || !B) return;

      syncGender(pairAGender, A);
      syncGender(pairBGender, B);

      var ga = pairAGender.value;
      var gb = pairBGender.value;
      var both = sharedGroups(A, B);
      var ok = false;
      var why = "";
      var child = "";

      if (A.groups.indexOf("undiscovered") !== -1 || B.groups.indexOf("undiscovered") !== -1) {
        why = "「未发现」蛋群永远不会生蛋——传说宝可梦、幻兽与大部分幼年宝可梦都在这一组，只能靠交换或官方活动获得第二只。";
      } else if (A.key === "ditto" && B.key === "ditto") {
        why = "两只百变怪放在一起不会生蛋。它只能作为「万能配偶」与非百变怪的宝可梦配对。";
      } else if (A.key === "ditto" || B.key === "ditto") {
        var other = A.key === "ditto" ? B : A;
        ok = true;
        child = other.child || other.zh;
        why = "百变怪可以与任何非「未发现」组的宝可梦生蛋，不需要考虑蛋群和性别，子代是另一方的最初形态。";
      } else if (both.length === 0) {
        why = "两者没有共同的蛋群：" + A.zh + " 属于「" + groupNames(A).join("／") +
          "」，" + B.zh + " 属于「" + groupNames(B).join("／") + "」，培育屋不会产出蛋。";
      } else if (A.male === null || B.male === null) {
        why = "无性别的宝可梦（" + (A.male === null ? A.zh : B.zh) + "）不能与同类配对，只能和百变怪生蛋。";
      } else if (ga === gb) {
        why = "两只都是" + (ga === "m" ? "雄性" : "雌性") + "，同性不能生蛋。把其中一只的性别改掉再试。";
      } else {
        var mother = ga === "f" ? A : B;
        ok = true;
        child = mother.child || mother.zh;
        why = "两者共有蛋群「" + both.map(function (k) { return EGG_GROUPS[k]; }).join("／") +
          "」，性别也不同。子代由母方（" + mother.zh + "）的最初形态决定。";
      }

      pairResult.innerHTML =
        '<div class="pair-result__flag ' + (ok ? "pair-result__flag--ok" : "pair-result__flag--no") + '">' +
          (ok ? "✓ 可以生蛋" : "✕ 不能生蛋") +
        "</div>" +
        '<p class="pair-result__why">' + why + "</p>" +
        '<div class="pair-result__grid">' +
          '<span class="pair-result__k">A 蛋群</span><span class="pair-chips">' + groupChips(A) + "</span>" +
          '<span class="pair-result__k">B 蛋群</span><span class="pair-chips">' + groupChips(B) + "</span>" +
          '<span class="pair-result__k">子代</span><span class="pair-result__v' +
            (ok ? "" : " pair-result__v--muted") + '">' + (ok ? child : "—") + "</span>" +
        "</div>";
    }

    /* 生成两个下拉框 */
    var optionsHtml = "";
    for (var p = 0; p < BREED_DEX.length; p++) {
      optionsHtml += '<option value="' + BREED_DEX[p].key + '">' + BREED_DEX[p].zh + "</option>";
    }
    pairA.innerHTML = optionsHtml;
    pairB.innerHTML = optionsHtml;
    pairA.value = "pikachu";
    pairB.value = "eevee";
    pairAGender.value = "m";
    pairBGender.value = "f";

    pairA.addEventListener("change", renderPair);
    pairB.addEventListener("change", renderPair);
    pairAGender.addEventListener("change", renderPair);
    pairBGender.addEventListener("change", renderPair);

    renderPair();
  }

  /* ---------------- 6. 孵蛋：步数估算 ---------------- */
  var hatchMon = document.getElementById("hatchMon");

  if (hatchMon) {
    /* cycles 为孵化周期数，一个周期约 255 步 */
    var HATCH_DEX = [
      { zh: "鲤鱼王", cycles: 5 },
      { zh: "皮卡丘", cycles: 10 },
      { zh: "波波", cycles: 15 },
      { zh: "妙蛙种子", cycles: 20 },
      { zh: "小火龙", cycles: 20 },
      { zh: "杰尼龟", cycles: 20 },
      { zh: "六尾", cycles: 20 },
      { zh: "小磁怪", cycles: 20 },
      { zh: "伊布", cycles: 35 },
      { zh: "迷你龙", cycles: 40 },
      { zh: "卡比兽", cycles: 40 }
    ];

    var hatchFlame = document.getElementById("hatchFlame");
    var hatchOut = document.getElementById("hatchOut");

    var hatchOptions = "";
    for (var h = 0; h < HATCH_DEX.length; h++) {
      hatchOptions += '<option value="' + h + '">' + HATCH_DEX[h].zh + "</option>";
    }
    hatchMon.innerHTML = hatchOptions;

    function renderHatch() {
      var mon = HATCH_DEX[parseInt(hatchMon.value, 10)] || HATCH_DEX[0];
      var steps = mon.cycles * 255;
      if (hatchFlame.checked) steps = Math.round(steps / 2);

      var meters = steps * 0.75;
      var laps = meters / 400;
      var minutes = steps / 100;
      var timeHtml = minutes >= 60
        ? (minutes / 60).toFixed(1) + "<small>小时</small>"
        : Math.round(minutes) + "<small>分钟</small>";

      hatchOut.innerHTML =
        "<div>" +
          '<div class="calc__num">' + steps.toLocaleString("en-US") + "<small>步</small></div>" +
          '<div class="calc__label">' + mon.cycles + " 个孵化周期" +
            (hatchFlame.checked ? " · 已减半" : "") + "</div>" +
        "</div>" +
        "<div>" +
          '<div class="calc__num">' + laps.toFixed(1) + "<small>圈</small></div>" +
          '<div class="calc__label">400 米操场 · 共 ' + (meters / 1000).toFixed(2) + " 公里</div>" +
        "</div>" +
        "<div>" +
          '<div class="calc__num">' + timeHtml + "</div>" +
          '<div class="calc__label">按每分钟 100 步散步</div>' +
        "</div>";
    }

    hatchMon.addEventListener("change", renderHatch);
    hatchFlame.addEventListener("change", renderHatch);
    renderHatch();
  }
})();
