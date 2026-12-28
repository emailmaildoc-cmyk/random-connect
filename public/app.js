const socket = io();

const $ = (id) => document.getElementById(id);

const welcome = $("welcome");
const chat = $("chat");
const messages = $("messages");
const statusText = $("status");
const startError = $("startError");

let currentLanguage = "en";
let joined = false;

const translations = {
  en: {
    noLogin: "No login required",
    eyebrow: "A new conversation is one click away",
    yourGender: "I am",
    matchWith: "Chat with",
    start: "Start chatting",
    age: "I confirm that I am 18 years old or above.",
    stranger: "Stranger",
    connecting: "Connecting…",
    waiting: "Finding someone for you…",
    connected: "Connected! Say hello.",
    disconnected: "Stranger disconnected.",
    type: "Type a message…",
    next: "Next stranger →",
    end: "End",
    report: "Report",
    anonymous: "Anonymous",
    simple: "Simple & free",
    instant: "Real-time chat",
    safety: "Stay anonymous. Don’t share your personal information.",
    footer: "Be respectful. You can leave at any time.",
    welcomeChat: "Welcome! Be kind and never share personal information.",
    headline: "Meet someone. Start a conversation.",
    intro: "Chat with a random stranger from anywhere. No account, no profile — just a conversation.",
    yourGender: "I am",
    matchWith: "Chat with",
    male: "Male",
    female: "Female",
    other: "Other / Prefer not to say",
    any: "Anyone",
    men: "Men",
    women: "Women",
    safetyError: "Please confirm that you are 18 or above.",
    connectionError: "Could not connect. Please try again.",
    reportConfirm: "Are you sure you want to report this person?",
    ended: "Chat ended. Start again to meet someone new."
  },
  bn: {
    noLogin: "লগইন করার দরকার নেই",
    eyebrow: "এক ক্লিকেই নতুন কথোপকথন",
    yourGender: "আমি",
    matchWith: "কার সঙ্গে চ্যাট করবেন",
    start: "চ্যাট শুরু করুন",
    age: "আমি নিশ্চিত করছি যে আমার বয়স ১৮ বছর বা তার বেশি।",
    stranger: "অপরিচিত ব্যক্তি",
    connecting: "সংযোগ হচ্ছে…",
    waiting: "আপনার জন্য কাউকে খোঁজা হচ্ছে…",
    connected: "সংযোগ হয়েছে! কথা শুরু করুন।",
    disconnected: "অন্য ব্যক্তি সংযোগ বিচ্ছিন্ন করেছেন।",
    type: "মেসেজ লিখুন…",
    next: "পরের ব্যক্তি →",
    end: "শেষ করুন",
    report: "রিপোর্ট",
    anonymous: "পরিচয় গোপন",
    simple: "সহজ ও বিনামূল্যে",
    instant: "তাৎক্ষণিক চ্যাট",
    safety: "নিজের ফোন নম্বর, ঠিকানা বা ব্যক্তিগত তথ্য দেবেন না।",
    footer: "সম্মান বজায় রাখুন। যেকোনো সময় বেরিয়ে যেতে পারেন।",
    welcomeChat: "স্বাগতম! ভদ্রভাবে কথা বলুন এবং ব্যক্তিগত তথ্য দেবেন না।",
    headline: "নতুন মানুষের সঙ্গে পরিচিত হন।",
    intro: "যেকোনো জায়গার অপরিচিত মানুষের সঙ্গে চ্যাট করুন। কোনও অ্যাকাউন্ট লাগবে না।",
    male: "পুরুষ",
    female: "মহিলা",
    other: "অন্যান্য / বলতে চাই না",
    any: "যে কেউ",
    men: "পুরুষ",
    women: "মহিলা",
    safetyError: "চালিয়ে যেতে হলে নিশ্চিত করুন আপনার বয়স ১৮ বা তার বেশি।",
    connectionError: "সংযোগ করা যায়নি। আবার চেষ্টা করুন।",
    reportConfirm: "আপনি কি নিশ্চিত এই ব্যক্তিকে রিপোর্ট করতে চান?",
    ended: "চ্যাট শেষ হয়েছে। নতুন কাউকে পেতে আবার শুরু করুন।"
  }
};

function t(key) {
  return translations[currentLanguage][key] || translations.en[key] || key;
}

function setLanguage() {
  currentLanguage = currentLanguage === "en" ? "bn" : "en";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (translations[currentLanguage][key]) {
      element.textContent = t(key);
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });

  $("langBtn").textContent = currentLanguage === "en" ? "বাংলা" : "English";
}

function addMessage(text, type = "system-message") {
  const item = document.createElement("div");
  item.className = type;
  item.textContent = text;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function startChat() {
  if (!$("age").checked) {
    startError.textContent = t("safetyError");
    return;
  }

  startError.textContent = "";
  welcome.classList.add("hidden");
  chat.classList.remove("hidden");

  messages.innerHTML = "";
  addMessage(t("welcomeChat"));

  joined = true;
  statusText.textContent = t("connecting");

  if (!socket.connected) {
    socket.connect();
  } else {
    joinServer();
  }
}

function joinServer() {
  if (!joined) return;

  socket.emit("join", {
    gender: $("gender").value,
    preference: $("preference").value
  });
}

function sendMessage() {
  const input = $("messageInput");
  const message = input.value.trim();

  if (!message || !joined) return;

  if (!socket.connected) {
    addMessage(t("connectionError"));
    return;
  }

  socket.emit("message", message);
  input.value = "";
  input.focus();
}

function nextStranger() {
  if (!joined) return;

  messages.innerHTML = "";
  addMessage(t("welcomeChat"));
  statusText.textContent = t("waiting");

  socket.emit("next", {
    gender: $("gender").value,
    preference: $("preference").value
  });
}

function endChat() {
  joined = false;
  socket.emit("leave");

  chat.classList.add("hidden");
  welcome.classList.remove("hidden");
  messages.innerHTML = "";
}

$("langBtn").addEventListener("click", setLanguage);
$("startBtn").addEventListener("click", startChat);
$("sendBtn").addEventListener("click", sendMessage);
$("nextBtn").addEventListener("click", nextStranger);
$("endBtn").addEventListener("click", endChat);

$("messageInput").addEventListener("keydown", event => {
  if (event.key === "Enter") sendMessage();
});

$("reportBtn").addEventListener("click", () => {
  if (confirm(t("reportConfirm"))) {
    socket.emit("report");
    addMessage("Report submitted.");
    endChat();
  }
});

socket.on("connect", () => {
  if (joined) joinServer();
});

socket.on("waiting", () => {
  statusText.textContent = t("waiting");
});

socket.on("matched", () => {
  statusText.textContent = t("connected");
  addMessage(t("connected"));
});

socket.on("message", data => {
  addMessage(data.text, "message");
});

socket.on("message-sent", data => {
  addMessage(data.text, "message");
});

socket.on("partner-left", () => {
  statusText.textContent = t("disconnected");
  addMessage(t("disconnected"));
});

socket.on("ended", () => {
  statusText.textContent = t("ended");
});

socket.on("notice", message => {
  addMessage(message);
});

socket.on("connect_error", () => {
  statusText.textContent = t("connectionError");
});

socket.on("disconnect", () => {
  if (joined) statusText.textContent = t("connectionError");
});
