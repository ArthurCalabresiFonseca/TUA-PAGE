/* =========================================================
   TUA CONTABILIDADE — JavaScript
   1. Anima as seções quando entram na tela
   2. Controla o carrossel de clientes
   ========================================================= */


/* -------------------- SCROLL REVEAL -------------------- */

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    },
    {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    }
);

revealElements.forEach((element) => revealObserver.observe(element));


/* -------------------- CARROSSEL -------------------- */

const carousel = document.querySelector(".carousel");

if (carousel) {
    const track = carousel.querySelector(".carousel__track");
    const slides = Array.from(carousel.querySelectorAll(".testimonial"));
    const previousButton = carousel.querySelector(".carousel__button--prev");
    const nextButton = carousel.querySelector(".carousel__button--next");
    const dotsContainer = carousel.querySelector(".carousel__dots");

    let currentIndex = 0;

    // Cria as bolinhas automaticamente de acordo com a quantidade de clientes.
    slides.forEach((_, index) => {
        const dot = document.createElement("button");

        dot.className = "carousel__dot";
        dot.type = "button";
        dot.setAttribute("aria-label", `Ir para o cliente ${index + 1}`);

        dot.addEventListener("click", () => {
            goToSlide(index);
        });

        dotsContainer.appendChild(dot);
    });

    const dots = Array.from(
        dotsContainer.querySelectorAll(".carousel__dot")
    );

    function updateCarousel() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        dots.forEach((dot, index) => {
            dot.classList.toggle("is-active", index === currentIndex);
        });

        previousButton.disabled = slides.length <= 1;
        nextButton.disabled = slides.length <= 1;
    }

    function goToSlide(index) {
        if (slides.length === 0) return;

        currentIndex = (index + slides.length) % slides.length;
        updateCarousel();
    }

    previousButton.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
    });

    nextButton.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
    });

    // Permite trocar de cliente arrastando no celular.
    let startX = 0;
    let endX = 0;

    carousel.addEventListener(
        "touchstart",
        (event) => {
            startX = event.touches[0].clientX;
        },
        { passive: true }
    );

    carousel.addEventListener(
        "touchend",
        (event) => {
            endX = event.changedTouches[0].clientX;

            const distance = endX - startX;

            if (Math.abs(distance) < 45) return;

            if (distance < 0) {
                goToSlide(currentIndex + 1);
            } else {
                goToSlide(currentIndex - 1);
            }
        },
        { passive: true }
    );

    // Teclas de seta no computador.
    document.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
            goToSlide(currentIndex - 1);
        }

        if (event.key === "ArrowRight") {
            goToSlide(currentIndex + 1);
        }
    });

    updateCarousel();
}


/* -------------------- CONTRASTE ADAPTATIVO DO "QUEM SOMOS" -------------------- */

(function () {
    const site = document.querySelector(".site");
    const heading = document.querySelector("#quem-somos .section-heading");
    if (!site || !heading) return;

    const title = heading.querySelector("h2");
    const lines = heading.querySelectorAll("span");

    // Paradas exatas do degradê de fundo (.site__bg)
    const stops = [
        { pos: 0.00, rgb: [255, 255, 255] },
        { pos: 0.09, rgb: [255, 255, 255] },
        { pos: 0.16, rgb: [248, 239, 241] },
        { pos: 0.25, rgb: [215, 165, 172] },
        { pos: 0.36, rgb: [193, 132, 142] },
        { pos: 0.55, rgb: [185, 125, 135] },
        { pos: 1.00, rgb: [182, 117, 128] }
    ];

    function getBackgroundRgbAt(ratio) {
        const clamped = Math.max(0, Math.min(1, ratio));
        for (let i = 0; i < stops.length - 1; i++) {
            const a = stops[i];
            const b = stops[i + 1];
            if (clamped >= a.pos && clamped <= b.pos) {
                const t = (clamped - a.pos) / (b.pos - a.pos || 1);
                return [
                    Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t),
                    Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t),
                    Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t)
                ];
            }
        }
        return stops[stops.length - 1].rgb;
    }

    function updateQuemSomosContrast() {
        const siteRect = site.getBoundingClientRect();
        const headingRect = heading.getBoundingClientRect();
        if (!siteRect.height) return;

        const centerY = headingRect.top - siteRect.top + headingRect.height / 2;
        const ratio = centerY / siteRect.height;
        const [r, g, b] = getBackgroundRgbAt(ratio);

        // Luminância percebida do fundo exato atrás do título
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

        if (luminance > 205) {
            // Fundo branco / muito claro (ex: celular) -> rosa pastel suave mais escuro
            if (title) title.style.color = "#dfa7b1";
            lines.forEach((line) => (line.style.backgroundColor = "rgba(223, 167, 177, 0.52)"));
        } else {
            // Fundo já está rosa (ex: PC / tablet) -> rosa bem claro quase branco
            if (title) title.style.color = "#fdf5f7";
            lines.forEach((line) => (line.style.backgroundColor = "rgba(253, 245, 247, 0.55)"));
        }
    }

    window.addEventListener("load", updateQuemSomosContrast);
    window.addEventListener("resize", updateQuemSomosContrast);
    updateQuemSomosContrast();
})();
