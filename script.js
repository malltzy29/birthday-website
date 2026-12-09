function tampilkanDanScroll(id) {
    const el = document.getElementById(id);
    el.classList.remove("hidden");
    requestAnimationFrame(() => {
        el.scrollIntoView({
            behavior: "smooth"
        });
    });
}

function mulaiCerita() {
    tampilkanDanScroll("cerita");
}

function scrollKeMemory() {
    tampilkanDanScroll("memory");
}

function scrollKeSurat() {
    tampilkanDanScroll("surat");
}

function scrollKeSurprise() {
    tampilkanDanScroll("surprise");
}

function bukaSurprise() {

    const pesan = document.getElementById("pesanSurprise");
    const tombol = document.getElementById("tombolSurprise");

    tombol.style.display = "none";

    // Pastikan posisi awal
    pesan.classList.add("opacity-0", "translate-y-5");

    // Biar browser sempat membaca posisi awal
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {

            pesan.classList.remove(
                "opacity-0",
                "translate-y-5",
                "pointer-events-none"
            );

            rayakan({ particleCount: 120, spread: 100 });
            setTimeout(() => rayakan({ particleCount: 80, spread: 120, origin: { y: 0.4 } }), 400);
            document.getElementById("tombolMinigameWrap").classList.remove("hidden");

        });
    });
}
// Animasi memory saat di-scroll
const memoryItems = document.querySelectorAll("#memory .grid");

const memoryObserver = new IntersectionObserver((entries) => {

    entries.forEach((entry) => {

        if (entry.isIntersecting) {

            entry.target.classList.remove(
                "opacity-0",
                "translate-y-6"
            );

            memoryObserver.unobserve(entry.target);
        }

    });

}, {
    threshold: 0.2
});

memoryItems.forEach((item) => {
    memoryObserver.observe(item);
});
// Animasi surat saat mulai masuk ke layar
const suratSection = document.getElementById("surat");
const suratCard = document.querySelector("#surat .bg-white");

if (suratSection && suratCard) {

    const suratObserver = new IntersectionObserver((entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                setTimeout(() => {
                    suratCard.classList.remove(
                        "opacity-0",
                        "translate-y-6"
                    );
                }, 400);

                suratObserver.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    suratObserver.observe(suratSection);
}

// ============ CONFETTI ============
function rayakan(opts) {
    if (typeof window.confetti === "function") {
        window.confetti(Object.assign(
            { particleCount: 80, spread: 70, origin: { y: 0.6 } },
            opts || {}
        ));
    } else {
        confettiDarurat();
    }
}

function confettiDarurat() {
    const colors = ["#60a5fa", "#f472b6", "#facc15", "#34d399", "#a78bfa"];
    for (let i = 0; i < 60; i++) {
        const el = document.createElement("div");
        el.className = "confetti-piece";
        el.style.cssText =
            "position:fixed;top:-10px;z-index:80;width:8px;height:14px;pointer-events:none;" +
            "left:" + (Math.random() * 100) + "vw;background:" + colors[i % colors.length] + ";" +
            "transform:rotate(" + Math.floor(Math.random() * 360) + "deg);";
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3200);
    }
}

function rayakanBesar() {
    rayakan({ particleCount: 160, spread: 100, origin: { y: 0.5 } });
    setTimeout(() => rayakan({ particleCount: 100, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } }), 250);
    setTimeout(() => rayakan({ particleCount: 100, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } }), 450);
    setTimeout(() => rayakan({ particleCount: 120, spread: 120, origin: { y: 0.4 } }), 700);
}

// ============ PROGRESS BACA ============
const progressBar = document.getElementById("progressBar");
function perbaruiProgress() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const persen = total > 0 ? (window.scrollY / total) * 100 : 0;
    progressBar.style.width = persen + "%";
}
window.addEventListener("scroll", perbaruiProgress, { passive: true });
window.addEventListener("resize", perbaruiProgress);
perbaruiProgress();

// ============ LIGHTBOX ============
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
function bukaLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.remove("hidden");
    lightbox.classList.add("flex");
    document.body.style.overflow = "hidden";
}
function tutupLightbox() {
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
    document.body.style.overflow = "";
}
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
        tutupLightbox();
    }
});

// ============ MINIGAME KADO ============
const giftMessages = {
    1: "Kado pertama — untuk awal cerita kita. Dari sekadar ketemu di game, ternyata kamu jadi orang yang paling aku tungguin kabarnya. 💙",
    2: "Kado kedua — untuk semua jokes yang nyambung. Ngobrol sama kamu nggak pernah bosenin, malah selalu bikin pengen lanjut terus.",
    3: "Kado ketiga — untuk pelukan sebelum aku berangkat ke Bali. Buat kamu mungkin cuma pelukan biasa, buat aku itu momen yang aku simpan sampai sekarang.",
    4: "Kado keempat — makasih udah nemenin aku selama ini, nerima aku apa adanya, dan masih bertahan. Aku bersyukur banget ketemu kamu."
};

const gameArea = document.getElementById("gameArea");
const giftMessageBox = document.getElementById("giftMessage");
const giftMessageText = document.getElementById("giftMessageText");
const giftCountEl = document.getElementById("giftCount");
const giftBubble = document.getElementById("giftBubble");

const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

let nextGift = 1;
let gameStarted = false;
let driftTimer = null;
let gift5Mode = "kunci"; // kunci | dodge | follow | siap | selesai
const dodgesTotal = isTouch ? 3 : 5;
let dodgesLeft = dodgesTotal;

const gifts = [1, 2, 3, 4, 5].map((n) => ({
    n,
    el: document.getElementById("gift" + n),
    opened: false
}));

const teaseMessages = [
    "ih, hampir! 😝",
    "kejar aku dulu!",
    "belum boleh dibuka!",
    "ayo, tangkap aku!",
    "capek? aku juga 😝"
];

function tampilkanPesan(teks) {
    giftMessageText.textContent = teks;
    giftMessageBox.classList.remove("opacity-0", "translate-y-4");
}

function tampilkanBubble(teks, lamaMs) {
    giftBubble.textContent = teks;
    giftBubble.classList.remove("hidden");
    clearTimeout(giftBubble._timer);
    if (lamaMs) {
        giftBubble._timer = setTimeout(() => giftBubble.classList.add("hidden"), lamaMs);
    }
}
function sembunyikanBubble() {
    clearTimeout(giftBubble._timer);
    giftBubble.classList.add("hidden");
}

function posisiAcak(untuk) {
    const area = gameArea.getBoundingClientRect();
    const w = 90, h = 115;
    const maxX = Math.max(5, area.width - w - 5);
    const maxY = Math.max(5, area.height - h - 5);
    for (let coba = 0; coba < 25; coba++) {
        const x = 5 + Math.random() * maxX;
        const y = 5 + Math.random() * maxY;
        let ok = true;
        for (const g of gifts) {
            if (g === untuk || !g.el.style.left) continue;
            const dx = x - parseFloat(g.el.style.left);
            const dy = y - parseFloat(g.el.style.top);
            if (dx * dx + dy * dy < 105 * 105) { ok = false; break; }
        }
        if (ok) return { x, y };
    }
    return { x: 5 + Math.random() * maxX, y: 5 + Math.random() * maxY };
}

function mulaiMinigame() {
    if (gameStarted) return;
    gameStarted = true;
    gifts.forEach((g) => {
        const p = posisiAcak(g);
        g.el.style.left = p.x + "px";
        g.el.style.top = p.y + "px";
    });
    driftTimer = setInterval(() => {
        gifts.forEach((g) => {
            if (g.opened) return;
            if (g.n === 5) return; // kado 5 tidak ikut drift, geraknya hanya dari menghindar
            const p = posisiAcak(g);
            g.el.style.left = p.x + "px";
            g.el.style.top = p.y + "px";
        });
    }, 1100);
}

function scrollKeMinigame() {
    tampilkanDanScroll("minigame");
    setTimeout(mulaiMinigame, 600);
}

function bukaKado(n) {
    const g = gifts[n - 1];
    if (!g || g.opened) return;
    if (n !== nextGift) {
        tampilkanPesan("Buka kado " + nextGift + " dulu ya 💙");
        return;
    }
    if (n === 5) return; // kado 5 punya logika sendiri
    g.opened = true;
    g.el.classList.add("opened");
    g.el.querySelector(".gift-body").textContent = "💝";
    giftCountEl.textContent = String(n);
    tampilkanPesan(giftMessages[n]);
    rayakan({ particleCount: 50, spread: 70 });
    nextGift++;
    if (nextGift <= 5) {
        gifts[nextGift - 1].el.classList.remove("locked");
    }
    if (nextGift === 5) {
        gift5Mode = "dodge";
        gifts[4].el.classList.add("attention");
        setTimeout(() => tampilkanPesan("Kado terakhir... hati-hati, dia agak nakal 😝"), 2600);
    }
}

const gift5 = gifts[4];

function menghindar() {
    if (gift5Mode !== "dodge" || dodgesLeft <= 0) return;
    dodgesLeft--;
    const p = posisiAcak(gift5);
    gift5.el.style.left = p.x + "px";
    gift5.el.style.top = p.y + "px";
    tampilkanBubble(teaseMessages[dodgesTotal - dodgesLeft - 1], 1200);
    if (dodgesLeft === 0) {
        gift5.el.classList.remove("attention");
        if (isTouch) {
            gift5Mode = "siap";
            gift5.el.classList.add("siap");
            tampilkanBubble("oke, aku menyerah — ketuk aku! 💙");
        } else {
            gift5Mode = "follow";
            tampilkanBubble("oke oke, aku menyerah... klik aku 💙");
        }
    }
}

gift5.el.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    if (gift5Mode === "dodge") menghindar();
});
gift5.el.addEventListener("pointerdown", (e) => {
    if (gift5Mode === "dodge") {
        e.preventDefault();
        menghindar();
    }
});
gift5.el.addEventListener("click", () => {
    if (gift5Mode === "follow" || gift5Mode === "siap") bukaFinale();
});

gameArea.addEventListener("pointermove", (e) => {
    if (gift5Mode !== "follow") return;
    const r = gameArea.getBoundingClientRect();
    const x = Math.max(5, Math.min(e.clientX - r.left - 45, r.width - 95));
    const y = Math.max(5, Math.min(e.clientY - r.top - 45, r.height - 115));
    gift5.el.style.left = x + "px";
    gift5.el.style.top = y + "px";
});

gifts.forEach((g) => {
    g.el.addEventListener("click", () => bukaKado(g.n));
    g.el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (g.n === 5) {
                if (gift5Mode === "dodge") menghindar();
                else if (gift5Mode === "follow" || gift5Mode === "siap") bukaFinale();
            } else {
                bukaKado(g.n);
            }
        }
    });
});

window.addEventListener("resize", () => {
    if (!gameStarted) return;
    const r = gameArea.getBoundingClientRect();
    gifts.forEach((g) => {
        const x = Math.max(5, Math.min(parseFloat(g.el.style.left) || 0, r.width - 95));
        const y = Math.max(5, Math.min(parseFloat(g.el.style.top) || 0, r.height - 115));
        g.el.style.left = x + "px";
        g.el.style.top = y + "px";
    });
});

function bukaFinale() {
    if (gift5Mode === "selesai") return;
    gift5Mode = "selesai";
    if (driftTimer) clearInterval(driftTimer);
    gift5.opened = true;
    gift5.el.classList.add("opened");
    gift5.el.querySelector(".gift-body").textContent = "💝";
    giftCountEl.textContent = "5";
    sembunyikanBubble();
    tampilkanPesan("Kamu berhasil menangkap kado terakhir! 💙");
    const finale = document.getElementById("finale");
    finale.classList.remove("hidden");
    rayakanBesar();
    setTimeout(() => {
        finale.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
}

// ============ KUE & LILIN ============
let lilinPadam = 0;
function tiupLilinBerikutnya() {
    const lilin = document.querySelector(".candle:not(.out)");
    if (lilin) tiupLilin(lilin);
}
function tiupLilin(el) {
    if (el.classList.contains("out")) return;
    el.classList.add("out");
    lilinPadam++;
    if (lilinPadam >= 5) {
        document.getElementById("wishText").classList.remove("hidden");
        rayakan({ particleCount: 120, spread: 100 });
    }
}


// ============ BALASAN KE WHATSAPP ============
function isiBalasan(teks) {
    const area = document.getElementById("balasanText");
    area.value = teks;
    area.focus();
}
function kirimBalasan() {
    const area = document.getElementById("balasanText");
    const teks = area.value.trim();
    if (!teks) {
        area.focus();
        return;
    }
    const pesan = encodeURIComponent(teks);
    const webUrl = "https://wa.me/6289510165059?text=" + pesan;
    // Buka aplikasi WhatsApp langsung (di HP langsung ke chat, tanpa halaman perantara).
    // Kalau aplikasi tidak ada (mis. desktop tanpa WA), buka wa.me sebagai cadangan.
    const fallback = setTimeout(function() {
        window.open(webUrl, "_blank");
    }, 1800);
    const h = function() {
        if (document.hidden) {
            clearTimeout(fallback);
            document.removeEventListener("visibilitychange", h);
        }
    };
    document.addEventListener("visibilitychange", h);
    const frame = document.createElement("iframe");
    frame.style.display = "none";
    frame.src = "whatsapp://send?phone=6289510165059&text=" + pesan;
    document.body.appendChild(frame);
    setTimeout(function() { frame.remove(); }, 2500);
}
