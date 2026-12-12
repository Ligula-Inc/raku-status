/* らく 相模大野店
   1. いまの時刻に合うコースを開く  2. 湯の道の写真を切り替える
   3. 各セクションの出現           4. 開業のお知らせフォーム

   ▼ 公開前に設定するもの:受付のメールアドレス(空のままだと送信できません) */
const SIGNUP_TO = "";

(function () {
  "use strict";

  /* ---------- 1. いまの時刻に合うコースを開く ---------- */
  // 営業は 10:00〜翌10:00。終電をなくした人が一番多い 21:00〜翌5:00 は「泊まる」を見せる。
  function bandForHour(h, m) {
    const t = h * 60 + m;
    if (t >= 5 * 60 && t < 8 * 60 + 30) return "b-asa";      // 朝だけ
    if (t >= 8 * 60 + 30 && t < 15 * 60) return "b-hiru";    // 昼に入る
    return "b-tomaru";                                        // 15:00〜翌5:00 は泊まる
  }

  function nowInJapan() {
    const s = new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" });
    return new Date(s);
  }

  const stack = document.querySelector(".stack");
  if (stack) {
    const now = nowInJapan();
    const id = bandForHour(now.getHours(), now.getMinutes());
    const radio = document.getElementById(id);
    if (radio) {
      radio.checked = true;
      const label = stack.querySelector('label[for="' + id + '"]');
      if (label && !label.querySelector(".now-flag")) {
        const flag = document.createElement("span");
        flag.className = "now-flag";
        flag.textContent = "いま";
        label.insertBefore(flag, label.firstChild);
      }
    }
    const head = document.getElementById("stack-head");
    if (head) {
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      head.textContent = "いま " + hh + ":" + mm + "。この時間に来ると、こうなります";
    }
  }

  /* ---------- 1-2. トップのヒーロー:画が順に入れ替わる ---------- */
  const heroShots = document.querySelectorAll(".hero-bg img");
  if (heroShots.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let hi = 0;
    setInterval(function () {
      heroShots[hi].classList.remove("on");
      hi = (hi + 1) % heroShots.length;
      heroShots[hi].classList.add("on");
    }, 6000);
  }

  /* ---------- 2. 湯の道:紙片をさすと、後ろの写真が変わる ---------- */
  const slips = document.querySelectorAll("#michi .slip");
  const shots = document.querySelectorAll("#michi .bgwrap img");

  function showShot(id, slip) {
    shots.forEach(function (img) { img.classList.toggle("on", img.id === id); });
    slips.forEach(function (s) { s.setAttribute("aria-current", s === slip ? "true" : "false"); });
  }

  slips.forEach(function (slip) {
    const id = slip.dataset.bg;
    ["mouseenter", "focus", "click"].forEach(function (ev) {
      slip.addEventListener(ev, function () { showShot(id, slip); });
    });
  });

  /* 触る画面では、見えている紙片に写真を合わせる */
  const slipRow = document.querySelector("#michi .slips");
  if (slipRow && window.matchMedia("(hover: none)").matches) {
    let tick;
    slipRow.addEventListener("scroll", function () {
      clearTimeout(tick);
      tick = setTimeout(function () {
        const mid = slipRow.scrollLeft + slipRow.clientWidth / 2;
        let best = null, bestD = Infinity;
        slips.forEach(function (s) {
          const c = s.offsetLeft + s.offsetWidth / 2;
          const d = Math.abs(c - mid);
          if (d < bestD) { bestD = d; best = s; }
        });
        if (best) showShot(best.dataset.bg, best);
      }, 90);
    }, { passive: true });
  }

  /* ---------- 3. 出現 ---------- */
  // 各セクションの中身に .rise を自動で付ける(テンプレート側に書かないで済むように)
  const RISE = [
    "main > section > .wrap > *", ".band-txt > *", ".band-fig", ".sheet .floor",
    ".newslist li", ".qa", ".group", ".iggrid", ".igsay", ".receipt",
    ".teaser-txt > *", ".mapwrap", ".bars > *", ".coupon > *", ".wide", ".cgfig"
  ];
  RISE.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { el.classList.add("rise"); });
  });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const risers = document.querySelectorAll(".rise");

  if (reduce || !("IntersectionObserver" in window)) {
    risers.forEach(function (el) { el.classList.add("in"); });
  } else {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        const el = e.target;
        const sibs = Array.prototype.filter.call(
          el.parentElement ? el.parentElement.children : [],
          function (n) { return n.classList && n.classList.contains("rise"); }
        );
        const i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i * 75, 450) + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    risers.forEach(function (el) { io.observe(el); });
    /* 保険。見張りが何かの拍子に動かなくても、中身が消えたままにならないように、
       少ししたら全部出す。写真が1枚も出ないページになるのがいちばん困る。 */
    setTimeout(function () {
      risers.forEach(function (el) { el.classList.add("in"); });
    }, 2500);
  }

  /* ヒーローは読み込んだ時点で順に出す */
  if (!reduce) {
    const hero = document.querySelectorAll(".hero h1, .hero .lede, .hero .act, .hero-cap");
    hero.forEach(function (el, i) {
      el.style.opacity = "0";
      el.style.transform = "translateY(18px)";
      el.style.transition = "opacity .52s cubic-bezier(.2,.6,.2,1) " + (i * 80) + "ms, transform .52s cubic-bezier(.2,.6,.2,1) " + (i * 80) + "ms";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      });
    });
  }

  /* ---------- 3-2. フッターが見えたら下帯を引っ込める ---------- */
  const dock = document.querySelector(".dock");
  const foot = document.querySelector("footer");
  let footIn = false;
  if (dock && foot && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { footIn = e.isIntersecting; if (footIn) dock.classList.remove("show"); });
    }, { rootMargin: "0px" }).observe(foot);
  }
  // 下に読み進めているあいだは引っ込め、上に戻すと出す(本文に重ならないように)
  if (dock) {
    let lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const y = window.scrollY;
        if (footIn || y < 600) dock.classList.remove("show");
        else if (y > lastY + 6) dock.classList.remove("show");
        else if (y < lastY - 6) dock.classList.add("show");
        lastY = y; ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- 3-3. らくすけの札で、ページの先頭に戻る ----------
     上の帯(.topbar)が画面から出たら出す。スクロールのたびに測らずに済む。
     IntersectionObserver が無いブラウザでは、出したままにする
     (押せば上に戻るので、消えないほうが困らない)。 */
  const totop = document.querySelector(".totop");
  const topMark = document.querySelector(".topbar");
  if (totop && topMark && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { totop.classList.toggle("show", !e.isIntersecting); });
    }).observe(topMark);
  } else if (totop) {
    totop.classList.add("show");
  }

  /* ---------- 4. 開業のお知らせ ---------- */
  const form = document.getElementById("signup");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const d = new FormData(form);
      const name = (d.get("name") || "").toString().trim();
      const mail = (d.get("mail") || "").toString().trim();

      let msg = form.querySelector(".wired");
      if (!msg) {
        msg = document.createElement("p");
        msg.className = "wired";
        msg.setAttribute("role", "status");
        form.appendChild(msg);
      }

      if (!SIGNUP_TO) {
        msg.textContent = "受付の準備中です。開業までに、このフォームからお送りいただけるようにします。";
        return;
      }
      if (!mail) {
        msg.textContent = "メールアドレスをご入力ください。";
        document.getElementById("f-mail").focus();
        return;
      }
      const subject = "開業のお知らせ希望（らく 相模大野店）";
      const body = [
        "お名前：" + name,
        "メールアドレス：" + mail,
        "電話番号：" + (d.get("tel") || ""),
        (d.get("want") || "")
      ].join("\n");
      window.location.href =
        "mailto:" + SIGNUP_TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      msg.textContent = "メールソフトが開きます。そのままお送りください。";
    });
  }
})();

/* ── トップのバナー。自動で送る・点で選ぶ・指でなぞる ───────────── */
/* 2026-12-12: バナー専用だったものを、**どの帯にも使えるように**した。
   [data-carousel] を持つ箱すべてに付く。送るものの印は data-slide
   (既定は 'bn')。街の催しは data-slide="machi" で、3枚ずつの組を送る。 */
document.querySelectorAll('[data-carousel]').forEach(function (root) {
  var sc = root.getAttribute('data-slide') || 'bn';
  var slides = [].slice.call(root.querySelectorAll('.' + sc));
  if (slides.length < 2) return;
  var dots = [].slice.call(root.querySelectorAll('.bn-dot'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = parseInt(root.getAttribute('data-auto'), 10) || 6000;
  var at = 0, timer = null;

  function show(n) {
    at = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) {
      if (i === at) { s.removeAttribute('hidden'); } else { s.setAttribute('hidden', ''); }
    });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === at); });
  }
  function step(d) { show(at + d); hold(); }
  function tick() { if (!document.hidden) show(at + 1); }
  function hold() {
    if (timer) { clearInterval(timer); timer = null; }
    if (!still) timer = setInterval(tick, wait);
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step],[data-go]');
    if (!b) return;
    e.preventDefault();
    if (b.hasAttribute('data-go')) { show(parseInt(b.getAttribute('data-go'), 10)); hold(); }
    else { step(parseInt(b.getAttribute('data-step'), 10)); }
  });
  root.addEventListener('mouseenter', function () { if (timer) { clearInterval(timer); timer = null; } });
  root.addEventListener('mouseleave', hold);
  root.addEventListener('focusin', function () { if (timer) { clearInterval(timer); timer = null; } });
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) hold(); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { step(1); } else if (e.key === 'ArrowLeft') { step(-1); }
  });

  var x0 = null, y0 = null;
  root.addEventListener('touchstart', function (e) {
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    x0 = y0 = null;
  }, { passive: true });

  document.addEventListener('visibilitychange', function () { if (!document.hidden) hold(); });
  show(0); hold();
});

/* ── メニュー(ハンバーガー)。開いて、押したら閉じる ─────────────
   2026-12-02 デザイン改修: パソコンでも出す。開くのは全ページの一覧(.drawer)。 */
(function () {
  var nav = document.querySelector('.sitenav');
  if (!nav) return;
  var btn = nav.querySelector('.burger');
  var list = nav.querySelector('.drawer') || nav.querySelector('.links');
  if (!btn || !list) return;

  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    set(!nav.classList.contains('open'));
  });
  list.addEventListener('click', function (e) {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target)) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') set(false);
  });
})();

/* 動画を、画面に入ったら「消音で」流す。音は本人が押したときだけ出す。

   **開いた瞬間に音を出さない。** これが決め(2026-12-04)。
   いちど音を許したブラウザ(Chrome の Media Engagement Index など)では、
   こちらが muted を外すと、本人が何も押していないのに本当に鳴ってしまう。
   だから自動では外さない。画面を触ったら鳴らし直す、という手だても置かない。

   音を出すのは figure の中のボタンだけ。押した選択は覚えない(覚えると、
   次に開いたページで開いた瞬間に鳴ってしまうため)。
   動きを減らす設定の人には、自動で始めない。 */
(function () {
  var vs = document.querySelectorAll('video[data-autoplay]');
  if (!vs.length) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(vs, function (v) {
    var fig = v.closest('figure') || v.parentNode;
    var btn = fig.querySelector('.film-sound');
    var touched = false;   // 本人が触ったら、こちらで勝手に操作しない

    v.muted = true;   // 書き出しにも muted を付けてあるが、念のためここでも

    function paint() {
      if (!btn) return;
      btn.hidden = false;
      btn.setAttribute('aria-pressed', String(!v.muted));
      btn.textContent = v.muted ? '音を出す' : '音を消す';
    }

    ['play', 'pause', 'seeking'].forEach(function (ev) {
      v.addEventListener(ev, function (e) { if (e.isTrusted) touched = true; });
    });
    v.addEventListener('volumechange', paint);

    if (btn) {
      paint();
      btn.addEventListener('click', function () {
        v.muted = !v.muted;
        paint();
        if (v.paused) v.play().catch(function () {});
      });
    }

    if (calm || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (touched) return;
        if (en.isIntersecting) {
          v.play().catch(function () {});   // muted のまま流す
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.3 });   // 画面より背の高い動画でも効くように、低めにする
    io.observe(v);
  });
})();

/* ── メニューの親子。押すと開く ─────────────────────
   リンクはすべて Tab で辿れるままにする。role="menu" の類は付けない
   (これはサイトのナビで、アプリのメニューではないため)。 */
(function () {
  var nav = document.querySelector('.sitenav');
  if (!nav) return;
  var groups = Array.prototype.slice.call(nav.querySelectorAll('.navgrp'));
  if (!groups.length) return;

  function open(g, on) {
    var btn = g.querySelector('.navtop'), sub = g.querySelector('.navsub');
    if (!btn || !sub) return;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    sub.hidden = !on;
  }
  function closeAll(except) {
    groups.forEach(function (g) { if (g !== except) open(g, false); });
  }

  groups.forEach(function (g) {
    var btn = g.querySelector('.navtop');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = btn.getAttribute('aria-expanded') === 'true';
      closeAll(g);
      open(g, !on);
    });
    // 中から外へ移ったら閉じる(Tab で抜けたとき)
    g.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !g.contains(e.relatedTarget)) { open(g, false); }
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.navgrp')) { closeAll(null); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var opened = groups.filter(function (g) {
      return g.querySelector('.navtop[aria-expanded="true"]');
    })[0];
    if (!opened) return;
    open(opened, false);
    var btn = opened.querySelector('.navtop');
    if (btn) { btn.focus(); }
  });
})();

/* ── 館内のお知らせの帯(2026-12-08) ───────────────────────────
   **流すのは、入りきらないときだけ。**1件しかない日に延々と流れるのはうるさい。
   幅に収まるなら止まったまま出す(CSS の既定が「止まっている」側)。
   流す帯にだけ、止めるボタンを出す(WCAG 2.2.2。自動で動き続けるものには、
   見えて、キーボードでも押せる止め方が要る。OS の「動きを減らす」は代わりにならない)。 */
(function () {
  var bands = [].slice.call(document.querySelectorAll('[data-tick]'));
  if (!bands.length) return;

  function measure(band) {
    var win = band.querySelector('.tk-win');
    var run = band.querySelector('.tk-run');
    if (!win || !run) return;
    // いったん止まった形に戻し、**折り返しだけ止めて**測る。
    // 折り返したままだと scrollWidth が窓の幅と同じになり、永遠に「収まっている」になる。
    band.classList.remove('go');
    band.classList.add('tk-measure');
    var over = run.scrollWidth > win.clientWidth + 1;
    band.classList.remove('tk-measure');
    band.classList.toggle('go', over);
    var stop = band.querySelector('[data-tick-stop]');
    if (stop) { stop.hidden = !over; }
    if (!over) { band.classList.remove('hold'); }
  }

  bands.forEach(function (band) {
    var stop = band.querySelector('[data-tick-stop]');
    if (stop) {
      // 文字が「とめる」と「うごかす」で入れ替わるので aria-pressed は付けない
      // (付けると「押されている うごかす」と読み上げられて逆の意味になる)
      stop.addEventListener('click', function () {
        var held = band.classList.toggle('hold');
        stop.textContent = held ? 'うごかす' : 'とめる';
      });
    }
    measure(band);
  });

  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () { bands.forEach(measure); }, 150);
  });
  // 字が後から届くと幅が変わる
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { bands.forEach(measure); });
  }
})();

/* ── 街の催しのポップ。押すと開く、外を押すか Esc で閉じる ──────────
   2026-12-12 今井「タップしたら文字が書いてあるポップが開く感じで」。
   <dialog closedby="any"> を使うので、普段は script なしでも閉じられる。
   **Safari はまだ closedby を知らない。**外押しの受けをここで補う。 */
(function () {
  var opens = document.querySelectorAll('[data-dlg]');
  if (!opens.length) return;
  var noClosedBy = !('closedBy' in HTMLDialogElement.prototype);
  opens.forEach(function (b) {
    var d = document.getElementById(b.getAttribute('data-dlg'));
    if (!d) return;
    b.addEventListener('click', function () { d.showModal(); });
    d.querySelectorAll('[data-dlg-close]').forEach(function (x) {
      x.addEventListener('click', function () { d.close(); });
    });
    if (noClosedBy) {
      d.addEventListener('click', function (e) {
        // 押した場所がポップの箱の外なら閉じる(背景を押した、ということ)
        var r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right ||
            e.clientY < r.top || e.clientY > r.bottom) { d.close(); }
      });
    }
  });
})();

/* ── 街の催しの帯の点。押すとその札まで滑る／見ている札の点を濃くする ──
   2026-12-12。送り自体は CSS（scroll-snap）がやる。ここは目印だけ。
   **3枚以下で全部見えているときは点を出さない**(送る必要が無いので)。 */
(function () {
  document.querySelectorAll('[data-mc-car]').forEach(function (car) {
    var row = car.querySelector('.machi');
    var dots = [].slice.call(car.querySelectorAll('[data-mc-go]'));
    var cards = [].slice.call(row.querySelectorAll('.mc'));
    if (!row || !dots.length) return;
    function fit() { car.classList.toggle('no-dots', row.scrollWidth <= row.clientWidth + 2); }
    fit();
    window.addEventListener('resize', fit);
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var c = cards[i];
        if (c) { row.scrollTo({ left: c.offsetLeft - row.offsetLeft, behavior: 'smooth' }); }
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = cards.indexOf(e.target);
          dots.forEach(function (d, n) { d.classList.toggle('on', n === i); });
        });
      }, { root: row, threshold: 0.6 });
      cards.forEach(function (c) { io.observe(c); });
    }
  });
})();
