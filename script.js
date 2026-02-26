document.addEventListener('DOMContentLoaded', () => {
    // Safe nav toggle (only if relevant elements exist)
    const hamburger = document.querySelector('.hamburger');
    const menu = document.querySelector('.menu');
    if (hamburger && menu) {
        hamburger.addEventListener('click', () => {
            menu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    // Header brand lightbox interaction (makes the title feel like a button)
    document.querySelectorAll('.site-brand').forEach(brand => {
        const title = brand.querySelector('.site-title');
        if (!title) return;
        brand.style.setProperty('--x', '50%');
        brand.style.setProperty('--y', '50%');
        brand.addEventListener('mousemove', (e) => {
            const rect = brand.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            brand.style.setProperty('--x', x + '%');
            brand.style.setProperty('--y', y + '%');
        });
        brand.addEventListener('mouseenter', () => brand.classList.add('light-active'));
        brand.addEventListener('mouseleave', () => brand.classList.remove('light-active'));
        brand.style.cursor = 'pointer';
    });

    // Filter projects (if any filter controls present)
    function filterProjects(category) {
        const projects = document.querySelectorAll('.project');
        projects.forEach(project => {
            if (category === 'all' || project.dataset.category === category) {
                project.style.display = '';
            } else {
                project.style.display = 'none';
            }
        });
    }
    document.querySelectorAll('[data-filter]').forEach(button => {
        button.addEventListener('click', (e) => {
            const cat = e.currentTarget.dataset.filter || 'all';
            filterProjects(cat);
        });
    });

    // Create modal element for image viewer if it doesn't exist
    let modal = document.getElementById('image-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'image-modal';
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML = `
            <div class="modal-content" role="dialog" aria-modal="true">
                <button class="modal-close" aria-label="Close image">×</button>
                <img class="modal-image" src="" alt="">
                <p class="modal-caption"></p>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const modalImage = modal.querySelector('.modal-image');
    const modalCaption = modal.querySelector('.modal-caption');
    const modalClose = modal.querySelector('.modal-close');

    function openImageModal(imgEl) {
        if (!imgEl) return;
        const src = imgEl.src;
        const alt = imgEl.alt || '';
        const fig = imgEl.closest('figure');
        const captionText = fig ? (fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : '') : '';

        modalImage.src = src;
        modalImage.alt = alt;
        modalCaption.textContent = captionText;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        // focus close button for keyboard users
        if (modalClose) modalClose.focus();
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        modalImage.src = '';
        document.body.style.overflow = '';
    }

    // Close handlers
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });

    // Attach light-effect and click-to-open handlers to project figures
    document.querySelectorAll('.project figure').forEach(fig => {
        const img = fig.querySelector('img');
        if (!img) return;

        // initialize CSS variables
        fig.style.setProperty('--x', '50%');
        fig.style.setProperty('--y', '50%');

        fig.addEventListener('mousemove', (e) => {
            const rect = fig.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            fig.style.setProperty('--x', x + '%');
            fig.style.setProperty('--y', y + '%');
        });

        fig.addEventListener('mouseenter', () => fig.classList.add('light-active'));
        fig.addEventListener('mouseleave', () => fig.classList.remove('light-active'));

        img.style.cursor = 'zoom-in';
        img.addEventListener('click', () => openImageModal(img));
    });

    // --- Contact form validation and real-time feedback ---
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        const nameInput = contactForm.querySelector('#contact-name');
        const emailInput = contactForm.querySelector('#contact-email');
        const subjectInput = contactForm.querySelector('#contact-subject');
        const messageInput = contactForm.querySelector('#contact-message');

        function createErrorEl(input) {
            let id = input.id + '-error';
            let existing = contactForm.querySelector('#' + id);
            if (existing) return existing;
            const p = document.createElement('p');
            p.id = id;
            p.className = 'error-message';
            p.setAttribute('aria-hidden', 'true');
            input.insertAdjacentElement('afterend', p);
            return p;
        }

        function showError(input, message) {
            const err = createErrorEl(input);
            err.textContent = message;
            err.setAttribute('aria-hidden', 'false');
            input.classList.add('input-invalid');
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', err.id);
        }

        function clearError(input) {
            const err = contactForm.querySelector('#' + input.id + '-error');
            if (err) {
                err.textContent = '';
                err.setAttribute('aria-hidden', 'true');
            }
            input.classList.remove('input-invalid');
            input.removeAttribute('aria-invalid');
            input.removeAttribute('aria-describedby');
        }

        function isEmailValid(value) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }

        function validateField(input) {
            const val = (input.value || '').trim();
            if (input === nameInput) {
                if (!val) {
                    showError(input, 'Please enter your name.');
                    return false;
                }
                clearError(input);
                return true;
            }
            if (input === emailInput) {
                if (!val) {
                    showError(input, 'Please enter your email.');
                    return false;
                }
                if (!isEmailValid(val)) {
                    showError(input, 'Please enter a valid email address.');
                    return false;
                }
                clearError(input);
                return true;
            }
            if (input === messageInput) {
                if (!val) {
                    showError(input, 'Please enter a message.');
                    return false;
                }
                if (val.length < 10) {
                    showError(input, 'Message should be at least 10 characters.');
                    return false;
                }
                clearError(input);
                return true;
            }
            // subject is optional but trim feedback
            if (input === subjectInput) {
                if (val.length > 120) {
                    showError(input, 'Subject is too long (max 120 chars).');
                    return false;
                }
                clearError(input);
                return true;
            }
            return true;
        }

        // Real-time feedback
        [nameInput, emailInput, subjectInput, messageInput].forEach(inp => {
            if (!inp) return;
            inp.addEventListener('input', () => validateField(inp));
            inp.addEventListener('blur', () => validateField(inp));
        });

        contactForm.addEventListener('submit', (e) => {
            let valid = true;
            [nameInput, emailInput, subjectInput, messageInput].forEach(inp => {
                if (!inp) return;
                const ok = validateField(inp);
                if (!ok) valid = false;
            });
            if (!valid) {
                e.preventDefault();
                const firstInvalid = contactForm.querySelector('.input-invalid');
                if (firstInvalid) firstInvalid.focus();
            }
        });
    }
});