(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu */
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");
  menuBtn.addEventListener("click", function(){
    var open = navLinks.classList.toggle("open");
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  navLinks.addEventListener("click", function(e){
    if(e.target.tagName === "A"){
      navLinks.classList.remove("open");
      menuBtn.classList.remove("open");
      menuBtn.setAttribute("aria-expanded","false");
    }
  });

  /* Typing role rotator */
  var roles = [
    "Aspiring Full-Stack Developer",
    "DSA in Java · 150 LeetCode Solved",
    "React · Node.js · MongoDB",
    "Future Software Engineer"
  ];
  var typed = document.getElementById("typed");
  if(!reduced){
    var ri = 0, ci = roles[0].length, deleting = true;
    typed.textContent = roles[0];
    setTimeout(function tick(){
      var word = roles[ri];
      if(deleting){
        ci--;
        typed.textContent = word.slice(0, ci);
        if(ci === 0){ deleting = false; ri = (ri + 1) % roles.length; setTimeout(tick, 350); return; }
        setTimeout(tick, 34);
      } else {
        word = roles[ri];
        ci++;
        typed.textContent = word.slice(0, ci);
        if(ci === word.length){ deleting = true; setTimeout(tick, 2100); return; }
        setTimeout(tick, 62);
      }
    }, 2000);
  }

  /* Marquee: duplicate track for seamless loop */
  var track = document.getElementById("marqueeTrack");
  track.innerHTML += track.innerHTML;

  /* Reveal on scroll — progressive enhancement: elements start
     visible; only below-the-fold ones get the hidden .pre state. */
  var revealEls = document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window && !reduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, {threshold: 0.05, rootMargin: "0px 0px -30px 0px"});
    revealEls.forEach(function(el){
      if(el.getBoundingClientRect().top > window.innerHeight * 0.92){
        el.classList.add("pre");
        io.observe(el);
      }
    });
    /* Safety net: never leave content hidden */
    setTimeout(function(){
      revealEls.forEach(function(el){ el.classList.add("in"); });
    }, 3500);
  }

  /* Animated counters */
  function animateCount(el){
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if(reduced){ el.textContent = target.toFixed(decimals); return; }
    var dur = 1500, start = null;
    function step(ts){
      if(!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if(p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if("IntersectionObserver" in window){
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ animateCount(en.target); cio.unobserve(en.target); }
      });
    }, {threshold: 0.5});
    counters.forEach(function(el){ cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* Active nav link */
  var sections = ["about","skills","projects","journey","achievements","contact"];
  var links = {};
  navLinks.querySelectorAll("a").forEach(function(a){
    links[a.getAttribute("href").slice(1)] = a;
  });
  if("IntersectionObserver" in window){
    var sio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          Object.keys(links).forEach(function(k){ links[k].classList.remove("active"); });
          if(links[en.target.id]) links[en.target.id].classList.add("active");
        }
      });
    }, {rootMargin: "-38% 0px -55% 0px"});
    sections.forEach(function(id){
      var s = document.getElementById(id);
      if(s) sio.observe(s);
    });
  }

  /* Contact form -> opens visitor's email app with a prefilled
     message to Dipanjali. No fake "sent" state. */
  var form = document.getElementById("contactForm");
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var name = document.getElementById("fName").value.trim();
    var email = document.getElementById("fEmail").value.trim();
    var subject = document.getElementById("fSubject").value.trim();
    var message = document.getElementById("fMessage").value.trim();
    var foot = document.getElementById("formFoot");
    if(!name || !email || !subject || !message){
      foot.textContent = "Please fill in all four fields, then hit Send Email.";
      foot.style.color = "#f5c86b";
      return;
    }
    var body = "Hi Dipanjali,\n\n" + message + "\n\n— " + name + "\n" + email;
    var mailto = "mailto:dipanjaligupta767676@gmail.com"
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(body);
    foot.textContent = "Opening your email app — just press send there, and it reaches my inbox.";
    foot.style.color = "";
    var a = document.createElement("a");
    a.href = mailto;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  /* Copy email */
  var copyBtn = document.getElementById("copyEmail");
  var copyLabel = document.getElementById("copyLabel");
  copyBtn.addEventListener("click", function(){
    var addr = "dipanjaligupta767676@gmail.com";
    function done(){
      copyLabel.textContent = "Copied!";
      setTimeout(function(){ copyLabel.textContent = "Copy Email"; }, 2200);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(addr).then(done, function(){ fallback(); });
    } else { fallback(); }
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = addr;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch(err) {
        copyLabel.textContent = addr;
      }
      document.body.removeChild(ta);
    }
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* --- Premium interaction layer --- */
  var track2 = document.getElementById("marqueeTrack2");
  if(track2) track2.innerHTML += track2.innerHTML;

  /* Scroll progress bar */
  var progress = document.getElementById("progress");
  var ticking = false;
  function updateProgress(){
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = "scaleX(" + p + ")";
    ticking = false;
  }
  window.addEventListener("scroll", function(){
    if(!ticking){ ticking = true; requestAnimationFrame(updateProgress); }
  }, {passive:true});
  updateProgress();

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if(finePointer && !reduced){
    /* Cursor glow follows with a soft lag */
    var glow = document.getElementById("cursorGlow");
    var gx = -600, gy = -600, tx = gx, ty = gy;
    window.addEventListener("mousemove", function(e){ tx = e.clientX; ty = e.clientY; }, {passive:true});
    (function glowLoop(){
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      glow.style.transform = "translate(" + (gx - 220) + "px," + (gy - 220) + "px)";
      requestAnimationFrame(glowLoop);
    })();

    /* Magnetic buttons */
    document.querySelectorAll(".btn, .nav-cta").forEach(function(el){
      el.addEventListener("mousemove", function(e){
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / r.width;
        var dy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = "translate(" + dx * 10 + "px," + (dy * 8 - 2) + "px)";
      });
      el.addEventListener("mouseleave", function(){ el.style.transform = ""; });
    });

    /* Gentle 3D tilt on project cards */
    document.querySelectorAll(".project").forEach(function(card){
      card.addEventListener("mousemove", function(e){
        var r = card.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + dx * 5 + "deg) rotateX(" + (-dy * 5) + "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
    });

    /* Hero photo parallax tilt */
    var photo = document.querySelector(".hero-photo");
    if(photo){
      photo.style.transition = "transform .35s ease";
      photo.addEventListener("mousemove", function(e){
        var r = photo.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        photo.style.transform = "perspective(900px) rotateY(" + dx * 6 + "deg) rotateX(" + (-dy * 6) + "deg)";
      });
      photo.addEventListener("mouseleave", function(){ photo.style.transform = ""; });
    }
  }
})();
