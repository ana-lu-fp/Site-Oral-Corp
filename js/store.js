const WHATSAPP_NUMBER = "5541987184702";

const PROCEDURES = [
    {
        id: 1,
        name: "Clareamento a Laser Avançado",
        category: "Prevenção",
        image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80",
        desc: "Sorriso mais iluminado e harmônico com protocolo seguro e acompanhamento especializado."
    },
    {
        id: 2,
        name: "Ortodontia & Aparelho Estético",
        category: "Estética",
        image: "assets/aparelho-estetico.jpg",
        desc: "Alinhamento dental discreto e preciso para corrigir o sorriso com conforto."
    },
    {
        id: 3,
        name: "Estética & Restauração Dental",
        category: "Estética",
        image: "assets/restauracao-antes-depois.jpg",
        desc: "Reconstrução anatômica e estética com resultados naturais e de alta durabilidade."
    },
    {
        id: 4,
        name: "Limpeza Preventiva & Profilaxia",
        category: "Prevenção",
        image: "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=600&q=80",
        desc: "Remoção de tártaro, placa bacteriana e prevenção contínua da saúde bucal."
    }
];

const TESTIMONIALS = [
    {
        name: "Mariana Souza",
        role: "Paciente de Estética Dental",
        text: "Fazer meu tratamento na Oral Corp foi a melhor decisão. Atendimento acolhedor e resultado super natural!",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    {
        name: "Carlos Eduardo",
        role: "Paciente de Ortodontia",
        text: "Equipe muito atenciosa e explicações claras em todas as etapas. Sinto muita confiança na clínica.",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    },
    {
        name: "Juliana Mendes",
        role: "Paciente de Prevenção",
        text: "Ambiente impecável, pontualidade e cuidado em cada detalhe. Recomendo de olhos fechados.",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
    }
];

let infoList = JSON.parse(localStorage.getItem("oralCorpInfoList")) || [];
let currentSlide = 0;

function saveInfoList() {
    localStorage.setItem("oralCorpInfoList", JSON.stringify(infoList));
}

function renderIcons() {
    if (window.lucide) window.lucide.createIcons();
}

function navigate(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add("active");

    document.querySelectorAll("#desktopNav a").forEach(a => a.classList.remove("active"));
    const activeLink = document.querySelector(`#desktopNav a[href="#${viewId}"]`);
    if (activeLink) activeLink.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function moveCarousel(direction) {
    const track = document.getElementById("carouselTrack");
    if (!track) return;
    const slides = track.children;
    if (!slides.length) return;
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
}

function toggleCartDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("drawerOverlay");
    if (drawer) drawer.classList.toggle("open");
    if (overlay) overlay.classList.toggle("open");
    renderCartDrawer();
}

function addMoreInfo(id) {
    const proc = PROCEDURES.find(p => p.id === id);
    if (!proc) return;
    const existing = infoList.find(i => i.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        infoList.push({ ...proc, qty: 1 });
    }
    saveInfoList();
    updateCartCount();
    toggleCartDrawer();
}

function updateCartQty(id, change) {
    const item = infoList.find(i => i.id === id);
    if (!item) return;
    item.qty += change;
    if (item.qty <= 0) {
        infoList = infoList.filter(i => i.id !== id);
    }
    saveInfoList();
    updateCartCount();
    renderCartDrawer();
}

function updateCartCount() {
    const countEl = document.getElementById("cartCount");
    if (!countEl) return;
    const count = infoList.reduce((sum, i) => sum + i.qty, 0);
    countEl.innerText = count;
}

function renderCartDrawer() {
    const listEl = document.getElementById("drawerCartItems");
    if (!listEl) return;

    listEl.innerHTML = infoList.length ? infoList.map(item => `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--borda); padding-bottom:12px; gap:10px;">
            <div>
                <strong style="font-size:0.95rem; display:block; color:var(--brand-dark);">${item.name}</strong>
                <small style="color:var(--brand-text);">${item.category}</small>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                <button onclick="updateCartQty(${item.id}, -1)" class="interactive-btn" style="padding:4px 10px; border-radius:8px; font-weight:700;">-</button>
                <span style="font-weight:700;">${item.qty}</span>
                <button onclick="updateCartQty(${item.id}, 1)" class="interactive-btn" style="padding:4px 10px; border-radius:8px; font-weight:700;">+</button>
            </div>
        </div>
    `).join("") : "<p style='color:var(--brand-text);'>Nenhum procedimento adicionado para mais informações.</p>";

    renderIcons();
}

function sendInfoWhatsApp(singleProcedureName = null) {
    let msg = "";
    if (singleProcedureName) {
        msg = `Olá, *Oral Corp*! Gostaria de *mais informações* sobre o procedimento: *${singleProcedureName}*.`;
    } else if (infoList.length > 0) {
        msg = `Olá, *Oral Corp*! Gostaria de *mais informações* sobre os seguintes procedimentos:\n\n` +
            infoList.map(i => `• ${i.name}${i.qty > 1 ? ` (${i.qty})` : ""}`).join("\n");
    } else {
        msg = `Olá, *Oral Corp*! Gostaria de *mais informações* sobre os tratamentos odontológicos.`;
    }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function scheduleWhatsApp(e) {
    e.preventDefault();
    const name = document.getElementById("patientName")?.value || "";
    const service = document.getElementById("patientService")?.value || "";
    const date = document.getElementById("patientDate")?.value || "";

    const msg = `Olá, *Oral Corp*! Gostaria de agendar uma consulta:\n\n` +
        `*Paciente:* ${name}\n*Procedimento:* ${service}\n*Data:* ${date}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function renderTestimonials() {
    const homeT = document.getElementById("homeTestimonialsGrid");
    const fullT = document.getElementById("fullTestimonialsGrid");

    const tpl = TESTIMONIALS.map(t => `
        <div class="testimonial-card">
            <div>
                <div class="stars">
                    <i data-lucide="star" style="width:16px; height:16px; fill:#B49464;"></i>
                    <i data-lucide="star" style="width:16px; height:16px; fill:#B49464;"></i>
                    <i data-lucide="star" style="width:16px; height:16px; fill:#B49464;"></i>
                    <i data-lucide="star" style="width:16px; height:16px; fill:#B49464;"></i>
                    <i data-lucide="star" style="width:16px; height:16px; fill:#B49464;"></i>
                </div>
                <p>"${t.text}"</p>
            </div>
            <div class="client-info">
                <img src="${t.avatar}" alt="${t.name}" class="client-avatar">
                <div>
                    <h4>${t.name}</h4>
                    <small>${t.role}</small>
                </div>
            </div>
        </div>
    `).join("");

    if (homeT) homeT.innerHTML = tpl;
    if (fullT) fullT.innerHTML = tpl;
}

function renderProcedures() {
    const homeGrid = document.getElementById("homeProceduresGrid");
    if (homeGrid) homeGrid.innerHTML = PROCEDURES.slice(0, 3).map(cardTpl).join("");

    const allGrid = document.getElementById("allProceduresGrid");
    if (allGrid) {
        const search = (document.getElementById("procedureSearch")?.value || "").toLowerCase();
        const cat = document.getElementById("procedureCategoryFilter")?.value || "Todas";
        const filtered = PROCEDURES.filter(p => {
            const matchS = p.name.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search);
            const matchC = cat === "Todas" || p.category === cat;
            return matchS && matchC;
        });
        allGrid.innerHTML = filtered.length
            ? filtered.map(cardTpl).join("")
            : "<p style='color:var(--brand-text);'>Nenhum procedimento encontrado.</p>";
    }
    renderIcons();
}

function cardTpl(p) {
    return `
        <div class="procedure-card">
            <div class="card-img-wrap">
                <img src="${p.image}" alt="${p.name}">
            </div>
            <div class="card-body">
                <div>
                    <span class="card-tag">${p.category}</span>
                    <h3>${p.name}</h3>
                    <p>${p.desc}</p>
                </div>
                <div style="display:flex; flex-direction:column; gap:10px;">
                    <button class="btn-outline" onclick="addMoreInfo(${p.id})">
                        <i data-lucide="info" style="width:16px; height:16px;"></i> Mais informações
                    </button>
                </div>
            </div>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    renderProcedures();
    renderTestimonials();
    updateCartCount();
    renderIcons();
    setInterval(() => moveCarousel(1), 5000);
});
