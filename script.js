const BOT_TOKEN = "9285770378:AAFxINwEayKyeZVMgK_3vGbLtDDtRkeefq8";
const CHAT_ID = "7784276255";

const EMAILJS_PUBLIC_KEY = "dNklptsRp89pqk1vi";
const EMAILJS_SERVICE_ID = "service_an4urii";
const EMAILJS_TEMPLATE_ID = "template_2z9b9hb";

const WHATSAPP_TEAM_NUMBER = "201002952043";
const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_SECONDS = 60;

if (window.emailjs && EMAILJS_PUBLIC_KEY !== "YOUR_EMAILJS_PUBLIC_KEY") {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

async function sendOtpEmail(toEmail, studentName, otpCode) {
  if (!window.emailjs) {
    throw new Error("مكتبة EmailJS غير محمّلة.");
  }
  return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    to_email: toEmail,
    student_name: studentName || "طالب",
    otp_code: otpCode
  });
}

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

const forgotPassBtn = document.getElementById("forgotPassBtn");
const forgotPassBox = document.getElementById("forgotPassBox");
const backToLoginBtn = document.getElementById("backToLoginBtn");
const forgotStepPhone = document.getElementById("forgotStepPhone");
const forgotStepVerify = document.getElementById("forgotStepVerify");
const resetPhoneInput = document.getElementById("resetPhone");
const sendResetCodeBtn = document.getElementById("sendResetCodeBtn");
const resendResetCodeBtn = document.getElementById("resendResetCodeBtn");
const otpTimerText = document.getElementById("otpTimerText");
const resetHintText = document.getElementById("resetHintText");
const resetCodeInput = document.getElementById("resetCodeInput");
const newPassInput = document.getElementById("newPassInput");
const confirmResetPassBtn = document.getElementById("confirmResetPassBtn");

const regPassInput = document.getElementById("regPass");
const regPassConfirmInput = document.getElementById("regPassConfirm");
const passMatchStatusEl = document.getElementById("passMatchStatus");

const themeToggle = document.getElementById("theme-toggle");
const toast = document.getElementById("toast");
let toastTimer;

function showNotification(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4500);
}

async function sendTelegramNotification(message) {
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text: message })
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
    `📚 اشتراك جديد في كورس!\n👤 الطالب: ${student.name}\n📱 الرقم: ${student.phone}\n🎓 الكورس: ${courseName}\n⏰ الوقت: ${time}`
  );
}

async function notifyQuizResult(score, total) {
  const student = getCurrentStudentInfo();
  const time = new Date().toLocaleString("ar-EG");
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  await sendTelegramNotification(
    `📝 نتيجة اختبار جديد على المنصة!\n👤 الطالب: ${student.name}\n📱 الرقم: ${student.phone}\n📊 الدرجة: ${score} من ${total} (${percent}%)\n⏰ الوقت: ${time}`
  );
}

function renderStudentAccountBar(user) {
  if (!user) return;
  if (studentDisplayName) studentDisplayName.textContent = user.name || "طالب";
  if (studentDisplayPhone) studentDisplayPhone.textContent = user.phone || "";
  if (studentAvatar && user.name) studentAvatar.textContent = user.name.trim().charAt(0) || "👤";
}

function enterPlatform(user, notifyWelcome = true) {
  renderStudentAccountBar(user);
  if (authScreen) authScreen.style.display = "none";
  if (mainPlatform) mainPlatform.style.display = "block";
  if (notifyWelcome && user?.name) {
    showNotification(`مرحباً بك يا ${user.name} في منصة البرمجه في دقيقه`);
  }
}

// استعادة وتجديد كلمة المرور بكود تأكيد عبر EmailJS
let pendingReset = null;
let otpCountdownTimer = null;
let resendCooldownTimer = null;

function stopOtpTimers() {
  clearInterval(otpCountdownTimer);
  clearInterval(resendCooldownTimer);
  otpCountdownTimer = null;
  resendCooldownTimer = null;
}

function startOtpTimers() {
  stopOtpTimers();

  const updateExpiryLabel = () => {
    if (!pendingReset || !otpTimerText) return;
    const leftMs = Math.max(0, pendingReset.expiresAt - Date.now());
    const totalSec = Math.ceil(leftMs / 1000);
    const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    otpTimerText.textContent = `الصلاحية: ${mins}:${secs}`;
    if (leftMs <= 0) {
      clearInterval(otpCountdownTimer);
      otpCountdownTimer = null;
    }
  };

  updateExpiryLabel();
  otpCountdownTimer = setInterval(updateExpiryLabel, 500);

  let remaining = RESEND_SECONDS;
  if (resendResetCodeBtn) {
    resendResetCodeBtn.disabled = true;
    resendResetCodeBtn.textContent = `إعادة الإرسال (${remaining}s)`;
  }

  resendCooldownTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(resendCooldownTimer);
      resendCooldownTimer = null;
      if (resendResetCodeBtn) {
        resendResetCodeBtn.disabled = false;
        resendResetCodeBtn.textContent = "إعادة الإرسال";
      }
      return;
    }
    if (resendResetCodeBtn) {
      resendResetCodeBtn.textContent = `إعادة الإرسال (${remaining}s)`;
    }
  }, 1000);
}

function switchAuthTab(mode) {
  stopOtpTimers();
  pendingReset = null;
  const isRegister = mode === "register";
  tabRegister?.classList.toggle("active", isRegister);
  tabLogin?.classList.toggle("active", !isRegister);
  if (registerForm) registerForm.style.display = isRegister ? "block" : "none";
  if (loginForm) loginForm.style.display = isRegister ? "none" : "block";
  if (forgotPassBox) forgotPassBox.style.display = "none";
  if (authTitle) authTitle.textContent = isRegister ? "إنشاء حساب جديد" : "تسجيل الدخول";
  if (authError) authError.textContent = "";
}

tabRegister?.addEventListener("click", () => switchAuthTab("register"));
tabLogin?.addEventListener("click", () => switchAuthTab("login"));

function openForgotPasswordView() {
  stopOtpTimers();
  pendingReset = null;
  if (authError) authError.textContent = "";
  if (registerForm) registerForm.style.display = "none";
  if (loginForm) loginForm.style.display = "none";
  if (forgotPassBox) forgotPassBox.style.display = "block";
  if (forgotStepPhone) forgotStepPhone.style.display = "block";
  if (forgotStepVerify) forgotStepVerify.style.display = "none";
  if (authTitle) authTitle.textContent = "استعادة كلمة المرور";

  const loginPhoneVal = document.getElementById("loginPhone")?.value.trim() || "";
  if (resetPhoneInput && loginPhoneVal) resetPhoneInput.value = loginPhoneVal;
}

forgotPassBtn?.addEventListener("click", openForgotPasswordView);
backToLoginBtn?.addEventListener("click", () => switchAuthTab("login"));

async function requestResetOtp(identifier, isResend = false) {
  if (authError) authError.textContent = "";
  const cleanId = (identifier || "").trim();
  if (!cleanId) {
    if (authError) authError.textContent = "اكتب رقم الهاتف أو البريد الإلكتروني المسجل أولاً.";
    return;
  }

  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  const matchedUser = users.find(
    (u) => u.phone === cleanId || (u.email && u.email.toLowerCase() === cleanId.toLowerCase())
  );

  if (!matchedUser) {
    if (authError) authError.textContent = "الحساب ده غير مسجل على المنصة.";
    return;
  }

  if (!matchedUser.email) {
    if (authError) {
      authError.textContent = "الحساب ده متسجل برقم بس ومفيش عليه بريد إلكتروني لإرسال الكود.";
    }
    return;
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const activeBtn = isResend ? resendResetCodeBtn : sendResetCodeBtn;
  const originalText = activeBtn?.textContent || "إرسال كود التأكيد";

  if (activeBtn) {
    activeBtn.disabled = true;
    activeBtn.textContent = "جاري الإرسال...";
  }

  try {
    await sendOtpEmail(matchedUser.email, matchedUser.name, code);

    pendingReset = {
      phone: matchedUser.phone,
      email: matchedUser.email,
      code,
      expiresAt: Date.now() + OTP_TTL_MS
    };

    if (forgotStepPhone) forgotStepPhone.style.display = "none";
    if (forgotStepVerify) forgotStepVerify.style.display = "block";
    if (resetHintText) {
      resetHintText.textContent = `تم إرسال كود التأكيد إلى بريدك (${matchedUser.email}). تحقق من Inbox أو Spam.`;
    }
    showNotification("تم إرسال كود التأكيد على بريدك الإلكتروني ✅");

    await sendTelegramNotification(
      `🔐 تم إرسال كود استعادة كلمة مرور عبر EmailJS!\n👤 الاسم: ${matchedUser.name}\n📧 الإيميل: ${matchedUser.email}`
    );

    startOtpTimers();
  } catch (err) {
    console.error("EmailJS OTP error:", err?.status, err?.text, err);
    const reason = err?.text || err?.message || "خطأ غير معروف";
    const statusPart = err?.status ? ` (${err.status})` : "";
    if (authError) {
      authError.textContent = `تعذر إرسال الكود${statusPart}: ${reason}`;
    }
    if (activeBtn) {
      activeBtn.disabled = false;
      activeBtn.textContent = originalText;
    }
  }
}

sendResetCodeBtn?.addEventListener("click", () => {
  if (resendCooldownTimer) return;
  requestResetOtp(resetPhoneInput?.value || "", false);
});

resendResetCodeBtn?.addEventListener("click", () => {
  if (resendCooldownTimer) return;
  requestResetOtp(pendingReset?.email || resetPhoneInput?.value || "", true);
});

confirmResetPassBtn?.addEventListener("click", () => {
  if (authError) authError.textContent = "";
  const code = resetCodeInput?.value.trim() || "";
  const newPass = newPassInput?.value || "";

  if (!pendingReset || Date.now() > pendingReset.expiresAt) {
    if (authError) authError.textContent = "انتهت صلاحية الكود، اطلب كود جديد.";
    return;
  }
  if (code !== pendingReset.code) {
    if (authError) authError.textContent = "كود التأكيد غير صحيح.";
    return;
  }
  if (newPass.length < 4) {
    if (authError) authError.textContent = "اكتب كلمة مرور جديدة (4 أحرف أو أرقام على الأقل).";
    return;
  }

  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  const idx = users.findIndex((u) => u.phone === pendingReset.phone);
  if (idx === -1) {
    if (authError) authError.textContent = "تعذر العثور على الحساب.";
    return;
  }

  users[idx].pass = newPass;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  stopOtpTimers();
  pendingReset = null;

  if (resetCodeInput) resetCodeInput.value = "";
  if (newPassInput) newPassInput.value = "";

  switchAuthTab("login");
  const loginPhoneEl = document.getElementById("loginPhone");
  if (loginPhoneEl) loginPhoneEl.value = users[idx].phone;
  showNotification("تم تجديد كلمة المرور بنجاح ✅ سجل دخولك الآن.");
});

document.querySelectorAll(".toggle-pass-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.textContent = isHidden ? "🙈" : "👁️";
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
  passMatchStatusEl.textContent = isMatch ? "✅ كلمتا المرور متطابقتان" : "❌ كلمتا المرور غير متطابقتين";
  passMatchStatusEl.classList.toggle("match", isMatch);
  passMatchStatusEl.classList.toggle("mismatch", !isMatch);
  return isMatch;
}

regPassInput?.addEventListener("input", () => { if (authError) authError.textContent = ""; checkPasswordMatch(); });
regPassConfirmInput?.addEventListener("input", () => { if (authError) authError.textContent = ""; checkPasswordMatch(); });

registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (authError) authError.textContent = "";
  const name = document.getElementById("regName")?.value.trim() || "";
  const phone = document.getElementById("regPhone")?.value.trim() || "";
  const email = document.getElementById("regEmail")?.value.trim().toLowerCase() || "";
  const pass = regPassInput?.value || "";
  const confirmPass = regPassConfirmInput?.value || "";

  if (!name || !phone || !email || !pass || !confirmPass) {
    if (authError) {
      authError.textContent = "برجاء إدخال الاسم ورقم الهاتف والبريد الإلكتروني وكلمة المرور وتأكيدها.";
    }
    return;
  }
  if (pass !== confirmPass) {
    checkPasswordMatch();
    if (authError) authError.textContent = "كلمتا المرور غير متطابقتين!";
    return;
  }
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  if (users.some((u) => u.phone === phone || (u.email && u.email.toLowerCase() === email))) {
    if (authError) {
      authError.textContent = "الرقم أو البريد الإلكتروني ده مسجل من قبل! اختار (عندي حساب قديم).";
    }
    return;
  }
  const newUser = { name, phone, email, pass };
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));
  await sendTelegramNotification(
    `🆕 طالب جديد عمل حساب!\n👤 الاسم: ${name}\n📱 الرقم: ${phone}\n📧 الإيميل: ${email}`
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
    if (authError) authError.textContent = "رقم الهاتف أو كلمة المرور غير صحيحة.";
    return;
  }
  localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(matchedUser));
  await sendTelegramNotification(`🔓 تسجيل دخول!\n👤 الاسم: ${matchedUser.name}\n📱 الرقم: ${matchedUser.phone}`);
  enterPlatform(matchedUser);
});

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  location.reload();
});

const savedSession = JSON.parse(localStorage.getItem(CURRENT_USER_STORAGE_KEY) || "null");
if (savedSession && savedSession.name) enterPlatform(savedSession, false);

themeToggle?.addEventListener("change", () => {
  document.body.classList.toggle("dark", themeToggle.checked);
});

document.querySelectorAll(".courses .btn-sub").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const courseName = btn.closest(".card")?.querySelector("h3")?.textContent?.trim() || "كورس";
    showNotification(`تم الاشتراك في ${courseName}`);
    await notifyCourseSubscription(courseName);
  });
});

const coursesData = {
  "كورس البرمجة للمبتدئين": { desc: "أساسيات بناء المواقع من الصفر باستخدام HTML و CSS و JavaScript.", duration: "6 أسابيع", price: "450 جنيه", level: "مبتدئ" },
  "كورس الذكاء الاصطناعي": { desc: "أساسيات الذكاء الاصطناعي وهندسة الأوامر وتطبيقاتها العملية.", duration: "4 أسابيع", price: "600 جنيه", level: "مبتدئ إلى متوسط" },
  "كورس تطوير الألعاب والويب التفاعلي": { desc: "تصميم وبناء الألعاب التفاعلية خطوة بخطوة.", duration: "5 أسابيع", price: "550 جنيه", level: "مبتدئ إلى متوسط" }
};

const modal = document.getElementById("courseModal");
document.querySelectorAll(".btn-info").forEach((btn) => {
  btn.addEventListener("click", () => {
    const title = btn.closest(".card")?.querySelector("h3")?.textContent?.trim();
    const info = coursesData[title] || { desc: "كورس تدريبي متكامل.", duration: "4 أسابيع", price: "500 جنيه", level: "جميع المستويات" };
    document.getElementById("modalTitle").textContent = title || "تفاصيل الكورس";
    document.getElementById("modalDesc").textContent = info.desc;
    document.getElementById("modalDuration").textContent = info.duration;
    document.getElementById("modalPrice").textContent = info.price;
    document.getElementById("modalLevel").textContent = info.level;
    modal.classList.add("show");
  });
});

document.getElementById("closeModal")?.addEventListener("click", () => modal.classList.remove("show"));
modal?.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });
document.getElementById("modalSubBtn")?.addEventListener("click", async () => {
  const title = document.getElementById("modalTitle").textContent;
  modal.classList.remove("show");
  showNotification(`تم الاشتراك في ${title}`);
  await notifyCourseSubscription(title);
});

const existingProgress = document.getElementById("scrollProgress");
const progressBar = existingProgress || document.createElement("div");
if (!existingProgress) {
  progressBar.id = "scrollProgress";
  document.body.prepend(progressBar);
}
window.addEventListener("scroll", () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0}%`;
});

let savedCount = 0;
document.querySelectorAll(".card").forEach((card) => {
  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.className = "btn-fav";
  favBtn.textContent = "🤍";
  const courseTitle = card.querySelector("h3")?.textContent?.trim() || "الكورس";
  favBtn.addEventListener("click", () => {
    favBtn.classList.toggle("saved");
    const isSaved = favBtn.classList.contains("saved");
    favBtn.textContent = isSaved ? "❤️" : "🤍";
    savedCount += isSaved ? 1 : -1;
    showNotification(isSaved ? `أضفت "${courseTitle}" للمفضلة (${savedCount})` : `أزلت "${courseTitle}" من المفضلة`);
  });
  card.appendChild(favBtn);
});

(() => {
  const pageContainer = document.querySelector(".page");
  const coursesSection = document.querySelector(".courses");
  const coursesHeading = pageContainer?.querySelector("h2");
  const sideNavBtns = document.querySelectorAll(".side-nav-btn");
  if (!pageContainer) return;

  const quizScreen = document.createElement("div");
  quizScreen.id = "dedicatedQuizScreen";
  quizScreen.className = "dedicated-quiz-screen";
  quizScreen.style.display = "none";
  pageContainer.appendChild(quizScreen);

  const quizQuestions = [
    { q: "إيه اللغة المسؤولة عن حركة وتفاعل الصفحة في المتصفح؟", options: [{ text: "HTML", correct: false }, { text: "JavaScript", correct: true }, { text: "CSS", correct: false }] },
    { q: "إيه الصيغة المشهورة لتبادل البيانات؟", options: [{ text: "JSON", correct: true }, { text: "PNG", correct: false }, { text: "MP4", correct: false }] },
    { q: "أي من دول يُستخدم لتنسيق الصفحة؟", options: [{ text: "SQL", correct: false }, { text: "CSS", correct: true }, { text: "HTTP", correct: false }] }
  ];

  function renderStandaloneQuiz(container) {
    let index = 0, score = 0, answered = false;
    function draw() {
      if (index >= quizQuestions.length) {
        notifyQuizResult(score, quizQuestions.length);
        container.innerHTML = `<div class="quiz-header"><strong>🎉 خلصت الاختبار!</strong><span>النتيجة: ${score} من ${quizQuestions.length}</span></div><button type="button" class="quiz-next-btn" id="restartStandaloneQuiz">إعادة الاختبار 🔄</button>`;
        container.querySelector("#restartStandaloneQuiz")?.addEventListener("click", () => { index = 0; score = 0; draw(); });
        return;
      }
      const item = quizQuestions[index];
      answered = false;
      container.innerHTML = `
        <div class="quiz-header"><strong>📝 سؤال ${index + 1} من ${quizQuestions.length}</strong><span>النقاط: ${score}</span></div>
        <p class="quiz-question">${item.q}</p>
        <div>${item.options.map((o, i) => `<button type="button" class="quiz-option" data-idx="${i}">${o.text}</button>`).join("")}</div>
        <div class="quiz-feedback" id="standaloneQuizFeedback"></div>
        <button type="button" class="quiz-next-btn" id="nextStandaloneQuiz" disabled>${index === quizQuestions.length - 1 ? "عرض النتيجة 🏁" : "السؤال التالي ←"}</button>
      `;
      const feedbackEl = container.querySelector("#standaloneQuizFeedback");
      const nextBtn = container.querySelector("#nextStandaloneQuiz");
      container.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const isRight = Boolean(item.options[Number(btn.dataset.idx)]?.correct);
          container.querySelectorAll(".quiz-option").forEach((b) => (b.disabled = true));
          if (isRight) { score++; btn.classList.add("is-right"); feedbackEl.textContent = "إجابة صح! 🎯"; }
          else { btn.classList.add("is-wrong"); feedbackEl.textContent = "مش دي 😉"; }
          nextBtn.disabled = false;
        });
      });
      nextBtn.addEventListener("click", () => { index++; draw(); });
    }
    draw();
  }

  sideNavBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const tab = btn.dataset.tab || "home";
      sideNavBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      const isQuiz = tab === "quiz";
      if (coursesHeading) coursesHeading.style.display = isQuiz ? "none" : "";
      if (coursesSection) coursesSection.style.display = isQuiz ? "none" : "";
      quizScreen.style.display = isQuiz ? "block" : "none";
      if (isQuiz) {
        renderStandaloneQuiz(quizScreen);
      } else if (tab === "courses") {
        (coursesHeading || coursesSection)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
})();

// 4. مساعد قواعد ثابتة بكروت + زر واتساب مباشر عند طلب التيم
(() => {
  const fab = document.getElementById("yf-ai-fab");
  const panel = document.getElementById("yf-ai-panel");
  const closeBtn = document.getElementById("yf-ai-close");
  const clearBtn = document.getElementById("yf-ai-clear");
  const messagesEl = document.getElementById("yf-ai-messages");
  const formEl = document.getElementById("yf-ai-form");
  const inputEl = document.getElementById("yf-ai-input");

  if (!panel || !messagesEl) return;

  const cardsWrap = document.createElement("div");
  cardsWrap.className = "yf-ai-cards";
  if (formEl) {
    panel.insertBefore(cardsWrap, formEl);
  } else {
    panel.appendChild(cardsWrap);
  }

  const QUICK_CARDS = [
    {
      label: "📚 الكورسات المتاحة",
      reply: "متاح حالياً: كورس البرمجة للمبتدئين، كورس الذكاء الاصطناعي، وكورس تطوير الألعاب والويب التفاعلي."
    },
    {
      label: "🔐 استعادة كلمة المرور (OTP)",
      reply: "من شاشة الدخول اضغط «هل نسيت كلمة المرور؟» واكتب رقمك أو إيميلك المسجل ليصلك كود من 6 أرقام صالح 5 دقائق."
    },
    {
      label: "💬 تواصل مع التيم على واتساب",
      reply: "تقدر تكلم فريق الدعم مباشرة من الزر اللي تحت:",
      showWhatsApp: true
    }
  ];

  function appendMsg(text, sender = "bot", showWhatsApp = false) {
    const bubble = document.createElement("div");
    bubble.className = `yf-ai-msg ${sender}`;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);

    if (showWhatsApp) {
      const student = getCurrentStudentInfo();
      const waText = encodeURIComponent(`مرحباً فريق منصة البرمجة في دقيقة، أنا الطالب ${student.name} (${student.phone}) محتاج مساعدة.`);
      const waCard = document.createElement("div");
      waCard.className = "yf-ai-wa-card";
      waCard.innerHTML = `<a class="yf-ai-wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/${WHATSAPP_TEAM_NUMBER}?text=${waText}">فتح واتساب الدعم الفني</a>`;
      messagesEl.appendChild(waCard);
    }

    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function renderQuickCards() {
    cardsWrap.innerHTML = "";
    QUICK_CARDS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "yf-ai-card-btn";
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        appendMsg(item.label, "user");
        appendMsg(item.reply, "bot", Boolean(item.showWhatsApp));
      });
      cardsWrap.appendChild(btn);
    });
  }

  appendMsg("أهلاً بك يا بطل! اختر كارت من تحت أو اكتب سؤالك.", "bot");
  renderQuickCards();

  fab?.addEventListener("click", () => panel.classList.toggle("open"));
  closeBtn?.addEventListener("click", () => panel.classList.remove("open"));
  clearBtn?.addEventListener("click", () => {
    messagesEl.innerHTML = "";
    appendMsg("تم مسح المحادثة.", "bot");
  });

  formEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = inputEl?.value.trim() || "";
    if (!q) return;
    appendMsg(q, "user");
    inputEl.value = "";

    const wantsTeam = /تيم|دعم|واتساب|whatsapp|مستر|يوسف|تواصل/i.test(q);
    if (wantsTeam) {
      appendMsg("حاضر، تقدر تتواصل مع التيم مباشرة من هنا:", "bot", true);
      return;
    }

    if (/كود|باسورد|نسيت|otp|ايميل/i.test(q)) {
      appendMsg("استعادة كلمة المرور شغالة بـ OTP عبر EmailJS (صلاحية 5 دقائق، وإعادة إرسال كل 60 ثانية).", "bot");
      return;
    }

    if (/كورس|برمجة|ذكاء|العاب/i.test(q)) {
      appendMsg("تقدر تضغط «التفاصيل» على أي كورس أو «اشترك الآن» لتسجيل اشتراكك.", "bot");
      return;
    }

    appendMsg("لو محتاج مساعدة مباشرة من التيم اكتب «واتساب» أو اضغط كارت الدعم.", "bot", false);
  });
})();