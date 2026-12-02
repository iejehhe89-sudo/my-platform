const toast = document.getElementById("toast");
let toastTimer;

function showNotification(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

document.querySelectorAll(".btn-sub").forEach((btn) => {
  btn.addEventListener("click", () => {
    const courseName = btn.closest(".card")?.querySelector("h3")?.textContent?.trim();
    const msg = courseName ? `تم الاشتراك في ${courseName}` : "تم الاشتراك بنجاح";
    showNotification(msg);
  });
});
const coursesData = {
  "كورس البرمجة للمبتدئين": {
    desc: "هتتعلم أساسيات بناء المواقع من الصفر باستخدام HTML و CSS و JavaScript مع تطبيقات عملية ومشاريع حقيقية.",
    duration: "6 أسابيع (24 ساعة تدريبية)",
    price: "450 جنيه بدلاً من 700 جنيه 🔥",
    level: "مبتدئ (لا يشترط خبرة سابقة)"
  },
  "كورس الذكاء الاصطناعي": {
    desc: "افهم أساسيات الذكاء الاصطناعي، هندسة الأوامر (Prompt Engineering)، وأحدث الأدوات العملية وتطبيقاتها في الشغل والدراسة.",
    duration: "4 أسابيع (16 ساعة تدريبية)",
    price: "600 جنيه بدلاً من 950 جنيه 🔥",
    level: "مبتدئ إلى متوسط"
  }
};

const modal = document.getElementById("courseModal");
const closeModal = document.getElementById("closeModal");
const modalSubBtn = document.getElementById("modalSubBtn");

document.querySelectorAll(".btn-info").forEach((btn) => {
  btn.addEventListener("click", () => {
    const title = btn.closest(".card")?.querySelector("h3")?.textContent?.trim();
    const info = coursesData[title] || {
      desc: "كورس تدريبي متكامل بشرح عملي مبسط وشهادة إتمام.",
      duration: "4 أسابيع",
      price: "500 جنيه",
      level: "جميع المستويات"
    };

    document.getElementById("modalTitle").textContent = title || "تفاصيل الكورس";
    document.getElementById("modalDesc").textContent = info.desc;
    document.getElementById("modalDuration").textContent = info.duration;
    document.getElementById("modalPrice").textContent = info.price;
    document.getElementById("modalLevel").textContent = info.level;

    modal.classList.add("show");
  });
});

closeModal?.addEventListener("click", () => modal.classList.remove("show"));

modal?.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("show");
});

modalSubBtn?.addEventListener("click", () => {
  const title = document.getElementById("modalTitle").textContent;
  modal.classList.remove("show");
  showNotification(`تم الاشتراك في ${title}`);
});
// 1. شريط التمرير العلوي
const progressBar = document.createElement("div");
progressBar.id = "scrollProgress";
document.body.prepend(progressBar);

window.addEventListener("scroll", () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  progressBar.style.width = `${scrolled}%`;
});

// 2. زر المفضلة (قلب) داخل كل كارت
let savedCount = 0;
document.querySelectorAll(".card").forEach((card) => {
  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "btn-fav";
  favBtn.title = "حفظ في المفضلة";
  favBtn.textContent = "🤍";

  const courseTitle = card.querySelector("h3")?.textContent?.trim() || "الكورس";

  favBtn.addEventListener("click", () => {
    favBtn.classList.toggle("saved");
    const isSaved = favBtn.classList.contains("saved");
    favBtn.textContent = isSaved ? "❤️" : "🤍";
    savedCount += isSaved ? 1 : -1;

    if (typeof showNotification === "function") {
      showNotification(
        isSaved
          ? `أضفت "${courseTitle}" للمفضلة (${savedCount} محفوظ)`
          : `أزلت "${courseTitle}" من المفضلة`
      );
    }
  });

  card.appendChild(favBtn);
});

// 3. تفاعل القائمة الجانبية مع صندوق سريع واختبار تجريبي
const quickBox = document.createElement("div");
quickBox.id = "quickBox";
const mainTarget = document.querySelector("main") || document.body;
mainTarget.prepend(quickBox);

const sideLinks = document.querySelectorAll("nav a, aside a, .sidebar a, .nav-link, .menu a");
sideLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    const label = link.textContent.trim();
    if (!link.getAttribute("href") || link.getAttribute("href").startsWith("#")) {
      e.preventDefault();
    }

    sideLinks.forEach((el) => el.classList.remove("active"));
    link.classList.add("active");
    quickBox.classList.add("show");

    if (label.includes("الدروس")) {
      quickBox.innerHTML = `
        <strong>📚 قسم الدروس:</strong> ابدأ بأساسيات الويب (HTML + CSS + JS) ثم انتقل لتطبيقات الذكاء الاصطناعي خطوة بخطوة.
      `;
    } else if (label.includes("الاختبارات")) {
      quickBox.innerHTML = `
        <strong>📝 اختبار سريع:</strong> إيه اللغة المسؤولة عن حركة وتفاعل الصفحة في المتصفح؟
        <div>
          <button type="button" class="quiz-option" data-ans="wrong">HTML</button>
          <button type="button" class="quiz-option" data-ans="right">JavaScript</button>
          <button type="button" class="quiz-option" data-ans="wrong">CSS</button>
        </div>
      `;

      quickBox.querySelectorAll(".quiz-option").forEach((opt) => {
        opt.addEventListener("click", () => {
          const correct = opt.dataset.ans === "right";
          if (typeof showNotification === "function") {
            showNotification(correct ? "إجابة صح يا بطل! 🎯" : "مش دي، جرب تاني 😉");
          }
        });
      });
    } else if (label.includes("الرئيسية")) {
      quickBox.innerHTML = `
        <strong>🏠 الرئيسية:</strong> أهلاً بيك! استعرض الكورسات المتاحة تحت، وافتح «التفاصيل» لمعرفة المدة والسعر.
      `;
    } else {
      quickBox.innerHTML = `<strong>${label}</strong>`;
    }
  });
});
(() => {
  const quickBox = document.getElementById("quickBox") || document.createElement("div");
  quickBox.id = "quickBox";
  const mainTarget = document.querySelector("main") || document.body;
  if (!quickBox.parentElement) {
    mainTarget.prepend(quickBox);
  }

  const sideNavBtns = document.querySelectorAll(".side-nav-btn");
  sideNavBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();

      sideNavBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const tab = btn.dataset.tab;
      const label = btn.textContent.trim();
      quickBox.classList.add("show");

      if (tab === "lessons") {
        quickBox.innerHTML = `
          <strong>📚 قسم الدروس:</strong> ابدأ بأساسيات الويب (HTML + CSS + JS) ثم انتقل لتطبيقات الذكاء الاصطناعي خطوة بخطوة.
        `;
        if (typeof showNotification === "function") showNotification("تم فتح قسم الدروس 📚");
      } else if (tab === "quiz") {
        quickBox.innerHTML = `
          <strong>📝 اختبار سريع:</strong> إيه اللغة المسؤولة عن حركة وتفاعل الصفحة في المتصفح؟
          <div>
            <button type="button" class="quiz-option" data-ans="wrong">HTML</button>
            <button type="button" class="quiz-option" data-ans="right">JavaScript</button>
            <button type="button" class="quiz-option" data-ans="wrong">CSS</button>
          </div>
        `;
        quickBox.querySelectorAll(".quiz-option").forEach((opt) => {
          opt.addEventListener("click", () => {
            const correct = opt.dataset.ans === "right";
            if (typeof showNotification === "function") {
              showNotification(correct ? "إجابة صح يا بطل! 🎯" : "مش دي، جرب تاني 😉");
            }
          });
        });
        if (typeof showNotification === "function") showNotification("تم فتح قسم الاختبارات 📝");
      } else if (tab === "home" || label.includes("الرئيسية")) {
        quickBox.innerHTML = `
          <strong>🏠 الرئيسية:</strong> أهلاً بيك! استعرض الكورسات المتاحة تحت، وافتح «التفاصيل» لمعرفة المدة والسعر.
        `;
        if (typeof showNotification === "function") showNotification("أهلاً بك في الرئيسية 🏠");
      } else {
        quickBox.innerHTML = `<strong>${label}</strong>`;
      }
    });
  });
})();
 (() => {
  const quizQuestions = [
    {
      q: "إيه اللغة المسؤولة عن حركة وتفاعل الصفحة في المتصفح؟",
      options: [
        { text: "HTML", correct: false },
        { text: "JavaScript", correct: true },
        { text: "CSS", correct: false }
      ]
    },
    {
      q: "إيه الصيغة المشهورة لتبادل البيانات وتخزينها بشكل خفيف وسهل القراءة؟",
      options: [
        { text: "JSON", correct: true },
        { text: "PNG", correct: false },
        { text: "MP4", correct: false }
      ]
    },
    {
      q: "أي من دول يُستخدم لتنسيق الألوان والخطوط وتخطيط الصفحة؟",
      options: [
        { text: "SQL", correct: false },
        { text: "CSS", correct: true },
        { text: "HTTP", correct: false }
      ]
    },
    {
      q: "في JavaScript، إيه الكلمة المفتاحية اللي بتعرّف ثابت قيمته مش بتتغير بعد الإسناد؟",
      options: [
        { text: "var", correct: false },
        { text: "const", correct: true },
        { text: "let-only", correct: false }
      ]
    },
    {
      q: "إيه الخاصية في CSS اللي بتخلي العناصر تترتب بمرونة في صف أو عمود وتستجيب للمساحات؟",
      options: [
        { text: "flexbox", correct: true },
        { text: "marquee", correct: false },
        { text: "z-index-only", correct: false }
      ]
    },
    {
      q: "في الذكاء الاصطناعي، إيه اللي بيحصل لما ندي نموذج لغة مثال واضح أو خطوات مرتبة في الـ Prompt؟",
      options: [
        { text: "بيفهم المطلوب بدقة أعلى وبيقلل احتمالية التخمين العشوائي", correct: true },
        { text: "بيمسح كود المتصفح تلقائياً", correct: false },
        { text: "بيوقف تشغيل الـ JavaScript", correct: false }
      ]
    }
  ];

  function renderQuiz(box) {
    let index = 0;
    let score = 0;
    let answered = false;

    function draw() {
      if (index >= quizQuestions.length) {
        box.innerHTML = `
          <div class="quiz-progress"><div class="quiz-progress-bar" style="width: 100%;"></div></div>
          <div class="quiz-header">
            <strong>🎉 خلصت الاختبار!</strong>
            <span>النتيجة: ${score} من ${quizQuestions.length}</span>
          </div>
          <p class="quiz-feedback">
            ${score === quizQuestions.length ? "ممتاز يا بطل، جبت الدرجة الكاملة! 🏆" : "محاولة حلوة جداً، تقدر تعيد الاختبار وتجرب تاني."}
          </p>
          <button type="button" class="quiz-next-btn" id="restartQuizBtn">إعادة الاختبار 🔄</button>
        `;
        box.querySelector("#restartQuizBtn")?.addEventListener("click", () => {
          index = 0;
          score = 0;
          answered = false;
          draw();
        });
        return;
      }

      const item = quizQuestions[index];
      const progressPercent = Math.round((index / quizQuestions.length) * 100);
      answered = false;

      box.innerHTML = `
        <div class="quiz-progress"><div class="quiz-progress-bar" style="width: ${progressPercent}%;"></div></div>
        <div class="quiz-header">
          <strong>📝 اختبار سريع (سؤال ${index + 1} من ${quizQuestions.length}):</strong>
          <span>النقاط: ${score}</span>
        </div>
        <p class="quiz-question">${item.q}</p>
        <div class="quiz-options">
          ${item.options
            .map(
              (opt, i) =>
                `<button type="button" class="quiz-option" data-idx="${i}">${opt.text}</button>`
            )
            .join("")}
        </div>
        <div class="quiz-feedback" id="quizFeedback"></div>
        <button type="button" class="quiz-next-btn" id="nextQuizBtn" disabled>
          ${index === quizQuestions.length - 1 ? "عرض النتيجة 🏁" : "السؤال التالي ←"}
        </button>
      `;

      const feedbackEl = box.querySelector("#quizFeedback");
      const nextBtn = box.querySelector("#nextQuizBtn");

      box.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;

          const chosenIdx = Number(btn.dataset.idx);
          const isRight = Boolean(item.options[chosenIdx]?.correct);

          box.querySelectorAll(".quiz-option").forEach((b) => (b.disabled = true));

          if (isRight) {
            score++;
            btn.classList.add("is-right");
            feedbackEl.textContent = "إجابة صح يا بطل! 🎯";
            if (typeof showNotification === "function") showNotification("إجابة صح يا بطل! 🎯");
          } else {
            btn.classList.add("is-wrong");
            const rightIndex = item.options.findIndex((o) => o.correct);
            if (rightIndex > -1) {
              box.querySelectorAll(".quiz-option")[rightIndex]?.classList.add("is-right");
            }
            feedbackEl.textContent = "مش دي، جرب السؤال اللي بعده 😉";
            if (typeof showNotification === "function") showNotification("مش دي، جرب تاني 😉");
          }

          box.querySelector(".quiz-header span").textContent = `النقاط: ${score}`;
          nextBtn.disabled = false;
        });
      });

      nextBtn.addEventListener("click", () => {
        index++;
        draw();
      });
    }

    draw();
  }

  const sideNavBtns = document.querySelectorAll(".side-nav-btn");
  sideNavBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const quickBox = document.getElementById("quickBox");
      if (!quickBox) return;
      if (btn.dataset.tab === "quiz") {
        setTimeout(() => renderQuiz(quickBox), 0);
      }
    });
  });
})();