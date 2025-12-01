// 모바일 메뉴 토글
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navList = document.querySelector('.nav-list');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        navList.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
    });
}

// 부드러운 스크롤
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 70;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            // 모바일 메뉴 닫기
            if (navList.classList.contains('active')) {
                navList.classList.remove('active');
            }
        }
    });
});

// 스크롤 시 헤더 스타일 변경
const header = document.querySelector('.header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    }

    lastScroll = currentScroll;
});

// 스크롤 애니메이션
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// 프로젝트는 loadProjects() 함수에서 동적으로 생성되므로 여기서는 제거

// 섹션 타이틀 애니메이션
document.querySelectorAll('.section-title').forEach(title => {
    title.classList.add('fade-in');
    observer.observe(title);
});

// Contact 폼 애니메이션
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.classList.add('fade-in');
    observer.observe(contactForm);
}

// 프로젝트 모달
const modal = document.getElementById('projectModal');
const modalBody = document.getElementById('modalBody');
const modalClose = document.querySelector('.modal-close');
let projectsData = [];

// 슬라이더 관련 변수
let currentSlide = 0;
let projectsSlider = null;
let sliderDots = null;

// 프로젝트 데이터 로드
async function loadProjects() {
    try {
        const response = await fetch('projects.json');
        if (!response.ok) {
            throw new Error('프로젝트 데이터를 불러올 수 없습니다.');
        }
        projectsData = await response.json();
        renderProjects();
        initSlider();
    } catch (error) {
        console.error('프로젝트 로드 오류:', error);
        const projectsSlider = document.getElementById('projectsSlider');
        if (projectsSlider) {
            projectsSlider.innerHTML = '<p style="text-align: center; color: var(--text-light);">프로젝트를 불러올 수 없습니다.</p>';
        }
    }
}

// 프로젝트 카드 렌더링
function renderProjects() {
    const projectsSlider = document.getElementById('projectsSlider');
    if (!projectsSlider) return;

    projectsSlider.innerHTML = projectsData.map(project => `
        <div class="project-card" data-project="${project.id}">
            <div class="project-image" ${project.image ? `style="background-image: url('${project.image}');"` : ''}>
                ${project.image ? '' : `<div class="project-placeholder">Project ${project.id}</div>`}
            </div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.shortDescription}</p>
                <div class="project-tags">
                    ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <div class="project-buttons">
                    <button class="project-btn">자세히 보기</button>
                    ${project.link ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link-btn">프로젝트 보기</a>` : ''}
                </div>
            </div>
        </div>
    `).join('');

    // 프로젝트 카드 클릭 이벤트
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        card.addEventListener('click', (e) => {
            // 버튼이나 링크를 클릭한 경우는 모달을 열지 않음
            if (e.target.classList.contains('project-btn') || 
                e.target.classList.contains('project-link-btn') ||
                e.target.closest('.project-btn') ||
                e.target.closest('.project-link-btn')) {
                return;
            }
            const projectId = parseInt(card.getAttribute('data-project'));
            openModal(projectId);
        });
    });

    // 프로젝트 버튼 클릭 이벤트
    const projectBtns = document.querySelectorAll('.project-btn');
    projectBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.project-card');
            const projectId = parseInt(card.getAttribute('data-project'));
            openModal(projectId);
        });
    });
}

// 슬라이더 초기화
function initSlider() {
    projectsSlider = document.getElementById('projectsSlider');
    sliderDots = document.getElementById('sliderDots');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (!projectsSlider || !sliderDots) return;

    // 슬라이더 도트 생성
    sliderDots.innerHTML = projectsData.map((_, index) => 
        `<button class="slider-dot ${index === 0 ? 'active' : ''}" data-slide="${index}" aria-label="프로젝트 ${index + 1}로 이동"></button>`
    ).join('');

    // 슬라이더 도트 클릭 이벤트
    sliderDots.querySelectorAll('.slider-dot').forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
        });
    });

    // 이전/다음 버튼 이벤트
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToSlide(currentSlide - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToSlide(currentSlide + 1);
        });
    }

    // 터치 이벤트 (모바일)
    let startX = 0;
    let isDragging = false;

    projectsSlider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
    });

    projectsSlider.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
    });

    projectsSlider.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        const endX = e.changedTouches[0].clientX;
        const diff = startX - endX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                goToSlide(currentSlide + 1);
            } else {
                goToSlide(currentSlide - 1);
            }
        }
        isDragging = false;
    });

    // 키보드 네비게이션
    document.addEventListener('keydown', (e) => {
        if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
        
        if (e.key === 'ArrowLeft') {
            goToSlide(currentSlide - 1);
        } else if (e.key === 'ArrowRight') {
            goToSlide(currentSlide + 1);
        }
    });

    // 스크롤 이벤트로 현재 슬라이드 감지
    let scrollTimeout;
    projectsSlider.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            updateCurrentSlide();
        }, 100);
    });
}

// 현재 슬라이드 업데이트
function updateCurrentSlide() {
    if (!projectsSlider) return;

    const cards = projectsSlider.querySelectorAll('.project-card');
    const sliderRect = projectsSlider.getBoundingClientRect();
    const sliderCenter = sliderRect.left + sliderRect.width / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const distance = Math.abs(cardCenter - sliderCenter);

        if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
        }
    });

    if (closestIndex !== currentSlide) {
        currentSlide = closestIndex;
        
        // 도트 업데이트
        if (sliderDots) {
            sliderDots.querySelectorAll('.slider-dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });
        }
    }
}

// 슬라이더 이동 함수
function goToSlide(index) {
    if (!projectsSlider) return;

    const totalSlides = projectsData.length;
    
    // 인덱스 범위 체크
    if (index < 0) {
        currentSlide = totalSlides - 1;
    } else if (index >= totalSlides) {
        currentSlide = 0;
    } else {
        currentSlide = index;
    }

    // 슬라이더 스크롤
    const cards = projectsSlider.querySelectorAll('.project-card');
    if (cards[currentSlide]) {
        const card = cards[currentSlide];
        const scrollPosition = card.offsetLeft - projectsSlider.offsetLeft;

        projectsSlider.scrollTo({
            left: scrollPosition,
            behavior: 'smooth'
        });
    }

    // 도트 업데이트
    if (sliderDots) {
        sliderDots.querySelectorAll('.slider-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }
}

// 모달 열기 함수
function openModal(projectId) {
    const project = projectsData.find(p => p.id === projectId);
    if (!project) return;

    modalBody.innerHTML = `
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <div style="margin: 1.5rem 0;">
            <h4 style="margin-bottom: 0.5rem; color: var(--primary-color);">기술 스택</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        </div>
        <div style="margin: 1.5rem 0;">
            <h4 style="margin-bottom: 0.5rem; color: var(--primary-color);">주요 기능</h4>
            <ul style="list-style: none; padding: 0;">
                ${project.features.map(feature => `<li style="padding: 0.5rem 0; color: var(--text-light);">✓ ${feature}</li>`).join('')}
            </ul>
        </div>
        ${project.link ? `<div style="margin-top: 2rem; text-align: center;">
            <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="modal-link-btn">프로젝트 보러가기</a>
        </div>` : ''}
    `;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 모달 닫기 함수
function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// 프로젝트 카드와 버튼 이벤트는 renderProjects() 함수 내에서 처리됩니다

// 모달 닫기 이벤트
if (modalClose) {
    modalClose.addEventListener('click', closeModal);
}

// 모달 배경 클릭 시 닫기
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
    }
});

// Contact 폼 제출
const contactFormElement = document.getElementById('contactForm');
if (contactFormElement) {
    // EmailJS 초기화
    (function() {
        emailjs.init("YOUR_PUBLIC_KEY"); // EmailJS Public Key로 교체 필요
    })();

    contactFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = contactFormElement.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        
        // 버튼 비활성화 및 로딩 상태
        submitBtn.disabled = true;
        submitBtn.textContent = '전송 중...';

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            message: document.getElementById('message').value
        };

        try {
            // EmailJS를 사용하여 이메일 전송
            // EmailJS 설정이 완료되면 아래 주석을 해제하고 사용하세요
            /*
            await emailjs.send(
                'YOUR_SERVICE_ID',    // EmailJS Service ID
                'YOUR_TEMPLATE_ID',   // EmailJS Template ID
                {
                    from_name: formData.name,
                    from_email: formData.email,
                    message: formData.message,
                    to_email: 'bhm022527hm@gmail.com'
                }
            );
            */

            // 임시로 mailto 링크 사용 (EmailJS 설정 전까지)
            const subject = encodeURIComponent(`포트폴리오 문의: ${formData.name}`);
            const body = encodeURIComponent(`이름: ${formData.name}\n이메일: ${formData.email}\n\n메시지:\n${formData.message}`);
            window.location.href = `mailto:bhm022527hm@gmail.com?subject=${subject}&body=${body}`;

            // 성공 메시지 표시
            setTimeout(() => {
                alert('메시지가 성공적으로 전송되었습니다!');
                contactFormElement.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 500);

        } catch (error) {
            console.error('이메일 전송 오류:', error);
            alert('메시지 전송 중 오류가 발생했습니다. 다시 시도해주세요.');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

// 입력 필드 포커스 애니메이션
const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
formInputs.forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.transform = 'scale(1.02)';
        this.parentElement.style.transition = 'transform 0.3s ease';
    });

    input.addEventListener('blur', function() {
        this.parentElement.style.transform = 'scale(1)';
    });
});

// 페이지 로드 시 Hero 애니메이션 및 프로젝트 로드
window.addEventListener('load', () => {
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    
    if (heroTitle) {
        heroTitle.style.opacity = '1';
    }
    if (heroSubtitle) {
        heroSubtitle.style.opacity = '1';
    }

    // 프로젝트 데이터 로드
    loadProjects();
});

