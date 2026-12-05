const BOT_TOKEN = "9285770378:AAFxINwEayKyeZVMgK_3vGbLtDDtRkeefq8";
const CHAT_ID = "7784276255";

const USERS_STORAGE_KEY = "youssefPlatformUsers_v1";
const CURRENT_USER_STORAGE_KEY = "youssefPlatformCurrentUser_v1";

const authScreen = document.getElementById("authScreen");
const mainPlatform = document.getElementById("mainPlatform");
const tabRegister = document.getElementById("tabRegister");
const tabLogin = document.getElementById("tabLogin");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authTitle = document.getElementById("authTitle");
const authError = document.getElementById("authError");
const studentAvatar = document.getElementById("studentAvatar");
const studentDisplayName = document.getElementById("studentDisplayName");
const studentDisplayPhone = document.getElementById("studentDisplayPhone");
const logoutBtn = document.getElementById("logoutBtn");

const regPassInput = document.getElementById("regPass");
const regPassConfirmInput = document.getElementById("regPassConfirm");
const passMatchStatusEl = document.getElementById("passMatchStatus");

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

async function sendTelegramNotification(message) {
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message
      })
    });
  } catch (err) {
    console.error("فشل إرسال إشعار تليجرام:", err);
  }
}

function getCurrentStudentInfo() {
  const saved = JSON.parse(localStorage.getItem(CURRENT_USER_STORAGE_KEY) || "null");
  const name = saved?.name || studentDisplayName?.textContent?.trim() || "طالب غير معروف";
  const phone = saved?.phone || studentDisplayPhone?.textContent?.trim() || "غير مسجل";
  return { name, phone };
}

async function notifyCourseSubscription(courseName) {
  const student = getCurrentStudentInfo();
  const time = new Date().toLocaleString("ar-EG");
  await sendTelegramNotification(
    `📚 اشتراك جديد في كورس!\n` +
    `👤 الطالب: ${student.name}\n` +
    `📱 الرقم: ${student.phone}\n` +
    `🎓 الكورس: ${courseName}\n` +
    `⏰ الوقت: ${time}`
  );
}

async function notifyQuizResult(score, total) {
  const student = getCurrentStudentInfo();
  const time = new Date().toLocaleString("ar-EG");
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  await sendTelegramNotification(
    `📝 نتيجة اختبار جديد على المنصة!\n` +
    `👤 الطالب: ${student.name}\n` +
    `📱 الرقم: ${student.phone}\n` +
    `📊 الدرجة: ${score} من ${total} (${percent}%)\n` +
    `⏰ الوقت: ${time}`
  );
}

function renderStudentAccountBar(user) {
  if (!user) return;
  if (studentDisplayName) {
    studentDisplayName.textContent = user.name || "طالب";
  }
  if (studentDisplayPhone) {
    studentDisplayPhone.textContent = user.phone || "";
  }
  if (studentAvatar && user.name) {
    const firstChar = user.name.trim().charAt(0);
    studentAvatar.textContent = firstChar || "👤";
  }
}

function enterPlatform(user, notifyWelcome = true) {
  renderStudentAccountBar(user);
  if (authScreen) authScreen.style.display = "none";
  if (mainPlatform) mainPlatform.style.display = "block";
  if (notifyWelcome && user?.name) {
    showNotification(`مرحباً بك يا ${user.name} في منصة البرمجه في دقيقه`);
  }
}

function switchAuthTab(mode) {
  const isRegister = mode === "register";
  tabRegister?.classList.toggle("active", isRegister);
  tabLogin?.classList.toggle("active", !isRegister);

  if (registerForm) registerForm.style.display = isRegister ? "block" : "none";
  if (loginForm) loginForm.style.display = isRegister ? "none" : "block";
  if (authTitle) {
    authTitle.textContent = isRegister ? "إنشاء حساب جديد" : "تسجيل الدخول";
  }
  if (authError) authError.textContent = "";
}

tabRegister?.addEventListener("click", () => switchAuthTab("register"));
tabLogin?.addEventListener("click", () => switchAuthTab("login"));

// تفعيل زر العين لإظهار وإخفاء كلمة المرور
document.querySelectorAll(".toggle-pass-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    const input = document.getElementById(targetId);
    if (!input) return;

    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.textContent = isHidden ? "🙈" : "👁️";
    btn.title = isHidden ? "إخفاء كلمة المرور" : "إظهار كلمة المرور";
  });
});

function checkPasswordMatch() {
  const pass = regPassInput?.value || "";
  const confirm = regPassConfirmInput?.value || "";

  if (!passMatchStatusEl) return false;

  if (!confirm) {
    passMatchStatusEl.textContent = "";
    passMatchStatusEl.classList.remove("match", "mismatch");
    return false;
  }

  const isMatch = pass === confirm;
  passMatchStatusEl.textContent = isMatch
    ? "✅ كلمتا المرور متطابقتان"
    : "❌ كلمتا المرور غير متطابقتين";
  passMatchStatusEl.classList.toggle("match", isMatch);
  passMatchStatusEl.classList.toggle("mismatch", !isMatch);
  return isMatch;
}

regPassInput?.addEventListener("input", () => {
  if (authError) authError.textContent = "";
  checkPasswordMatch();
});

regPassConfirmInput?.addEventListener("input", () => {
  if (authError) authError.textContent = "";
  checkPasswordMatch();
});

registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (authError) authError.textContent = "";

  const name = document.getElementById("regName")?.value.trim() || "";
  const phone = document.getElementById("regPhone")?.value.trim() || "";
  const pass = regPassInput?.value || "";
  const confirmPass = regPassConfirmInput?.value || "";

  if (!name || !phone || !pass || !confirmPass) {
    if (authError) authError.textContent = "برجاء إدخال الاسم ورقم الهاتف وكلمة المرور وتأكيدها.";
    return;
  }

  if (pass !== confirmPass) {
    checkPasswordMatch();
    if (authError) {
      authError.textContent = "كلمتا المرور غير متطابقتين! برجاء إعادة التأكيد بشكل صحيح.";
    }
    return;
  }

  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  if (users.some((u) => u.phone === phone)) {
    if (authError) {
      authError.textContent = "الرقم ده مسجل من قبل! اختار (عندي حساب قديم).";
    }
    return;
  }

  const newUser = { name, phone, pass };
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));

  const time = new Date().toLocaleString("ar-EG");
  await sendTelegramNotification(
    `🆕 طالب جديد عمل حساب على المنصة!\n` +
    `👤 الاسم: ${name}\n` +
    `📱 الرقم: ${phone}\n` +
    `⏰ الوقت: ${time}`
  );

  enterPlatform(newUser);
});

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (authError) authError.textContent = "";

  const phone = document.getElementById("loginPhone")?.value.trim() || "";
  const pass = document.getElementById("loginPass")?.value || "";

  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  const matchedUser = users.find((u) => u.phone === phone && u.pass === pass);

  if (!matchedUser) {
    if (authError) {
      authError.textContent = "رقم الهاتف أو كلمة المرور غير صحيحة، أو معندكش حساب لسه.";
    }
    return;
  }

  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(matchedUser));

  const time = new Date().toLocaleString("ar-EG");
  await sendTelegramNotification(
    `🔓 تسجيل دخول بحساب قديم!\n` +
    `👤 الاسم: ${matchedUser.name}\n` +
    `📱 الرقم: ${matchedUser.phone}\n` +
    `⏰ الوقت: ${time}`
  );

  enterPlatform(matchedUser);
});

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  location.reload();
});

const savedSession = JSON.parse(localStorage.getItem(CURRENT_USER_STORAGE_KEY) || "null");
if (savedSession && savedSession.name) {
  enterPlatform(savedSession, false);
}

// زر "اشترك الآن" داخل كروت الكورسات
document.querySelectorAll(".courses .btn-sub").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const courseName = btn.closest(".card")?.querySelector("h3")?.textContent?.trim() || "كورس";
    showNotification(`تم الاشتراك في ${courseName}`);
    await notifyCourseSubscription(courseName);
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
  },
  "كورس تطوير الألعاب والويب التفاعلي": {
    desc: "تعلّم تصميم وبناء الألعاب التفاعلية، المراحل، التحكم، والمؤثرات بأسلوب عملي ممتع خطوة بخطوة.",
    duration: "5 أسابيع (20 ساعة تدريبية)",
    price: "550 جنيه بدلاً من 850 جنيه 🎮",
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

// 3. إدارة القائمة الثابتة وشاشة الاختبار المنفصلة
(() => {
  const pageContainer = document.querySelector(".page");
  const coursesSection = document.querySelector(".courses");
  const coursesHeading = pageContainer?.querySelector("h2");
  const sideNavBtns = document.querySelectorAll(".side-nav-btn");

  if (!pageContainer) return;

  let quizScreen = document.getElementById("dedicatedQuizScreen");
  if (!quizScreen) {
    quizScreen = document.createElement("div");
    quizScreen.id = "dedicatedQuizScreen";
    quizScreen.className = "dedicated-quiz-screen";
    quizScreen.style.display = "none";
    pageContainer.appendChild(quizScreen);
  }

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

  function renderStandaloneQuiz(container) {
    let index = 0;
    let score = 0;
    let answered = false;

    function draw() {
      if (index >= quizQuestions.length) {
        notifyQuizResult(score, quizQuestions.length);

        container.innerHTML = `
          <div class="quiz-progress"><div class="quiz-progress-bar" style="width: 100%;"></div></div>
          <div class="quiz-header">
            <strong>🎉 خلصت الاختبار!</strong>
            <span>النتيجة: ${score} من ${quizQuestions.length}</span>
          </div>
          <p class="quiz-feedback">
            ${score === quizQuestions.length ? "ممتاز يا بطل، جبت الدرجة الكاملة! 🏆" : "محاولة حلوة جداً، وتم إرسال نتيجتك لمستر يوسف."}
          </p>
          <button type="button" class="quiz-next-btn" id="restartStandaloneQuiz">إعادة الاختبار 🔄</button>
        `;
        container.querySelector("#restartStandaloneQuiz")?.addEventListener("click", () => {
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

      container.innerHTML = `
        <div class="quiz-progress"><div class="quiz-progress-bar" style="width: ${progressPercent}%;"></div></div>
        <div class="quiz-header">
          <strong>📝 شاشة الاختبار (سؤال ${index + 1} من ${quizQuestions.length}):</strong>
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
        <div class="quiz-feedback" id="standaloneQuizFeedback"></div>
        <button type="button" class="quiz-next-btn" id="nextStandaloneQuiz" disabled>
          ${index === quizQuestions.length - 1 ? "عرض النتيجة 🏁" : "السؤال التالي ←"}
        </button>
      `;

      const feedbackEl = container.querySelector("#standaloneQuizFeedback");
      const nextBtn = container.querySelector("#nextStandaloneQuiz");

      container.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;

          const chosenIdx = Number(btn.dataset.idx);
          const isRight = Boolean(item.options[chosenIdx]?.correct);

          container.querySelectorAll(".quiz-option").forEach((b) => (b.disabled = true));

          if (isRight) {
            score++;
            btn.classList.add("is-right");
            feedbackEl.textContent = "إجابة صح يا بطل! 🎯";
            if (typeof showNotification === "function") showNotification("إجابة صح يا بطل! 🎯");
          } else {
            btn.classList.add("is-wrong");
            const rightIndex = item.options.findIndex((o) => o.correct);
            if (rightIndex > -1) {
              container.querySelectorAll(".quiz-option")[rightIndex]?.classList.add("is-right");
            }
            feedbackEl.textContent = "مش دي، جرب السؤال اللي بعده 😉";
            if (typeof showNotification === "function") showNotification("مش دي، جرب تاني 😉");
          }

          container.querySelector(".quiz-header span").textContent = `النقاط: ${score}`;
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

  function showTabView(tab) {
    sideNavBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));

    if (tab === "quiz") {
      if (coursesHeading) coursesHeading.style.display = "none";
      if (coursesSection) coursesSection.style.display = "none";
      quizScreen.style.display = "block";
      renderStandaloneQuiz(quizScreen);
      if (typeof showNotification === "function") showNotification("تم فتح شاشة الاختبارات 📝");
      return;
    }

    quizScreen.style.display = "none";
    if (coursesHeading) coursesHeading.style.display = "";
    if (coursesSection) coursesSection.style.display = "";

    if (tab === "courses") {
      if (typeof showNotification === "function") showNotification("الكورسات المعروضة 📚");
      coursesSection?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      if (typeof showNotification === "function") showNotification("الرئيسية 🏠");
    }
  }

  sideNavBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const tab = btn.dataset.tab || "home";
      showTabView(tab);
    });
  });
})();