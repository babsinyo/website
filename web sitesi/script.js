document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       1. Header Scroll Effect & Active Navigation Link Tracking
       ========================================================================== */
    const siteHeader = document.getElementById('siteHeader');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.desktop-nav .nav-link');

    const handleScroll = () => {
        // Add shadow and blur backdrop when scrolling
        if (window.scrollY > 40) {
            siteHeader.classList.add('scrolled');
        } else {
            siteHeader.classList.remove('scrolled');
        }

        // Active Nav Link Spy
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initial check

    /* ==========================================================================
       2. Mobile Navigation Drawer
       ========================================================================== */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    const toggleMobileMenu = () => {
        const isOpen = mobileDrawer.classList.contains('open');
        if (isOpen) {
            mobileDrawer.classList.remove('open');
            mobileMenuBtn.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            mobileDrawer.classList.add('open');
            mobileMenuBtn.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking any nav link
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileDrawer.classList.contains('open')) {
                toggleMobileMenu();
            }
        });
    });

    /* ==========================================================================
       3. Product Category Filter Tabs & Live Menu Search
       ========================================================================== */
    const tabButtons = document.querySelectorAll('.category-tabs .tab-btn');
    const productCards = document.querySelectorAll('.product-card');
    const menuSearchInput = document.getElementById('menuSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const menuEmptyState = document.getElementById('menuEmptyState');
    const resetSearchBtn = document.getElementById('resetSearchBtn');

    let activeCategory = 'all';
    let searchQuery = '';

    // Calculate and display dynamic count for each category tab
    const updateCategoryCounts = () => {
        tabButtons.forEach(button => {
            const category = button.getAttribute('data-category');
            const countBadge = button.querySelector('.tab-count');
            if (!countBadge) return;

            if (category === 'all') {
                countBadge.textContent = productCards.length;
            } else {
                const count = document.querySelectorAll(`.product-card[data-category="${category}"]`).length;
                countBadge.textContent = count;
            }
        });
    };

    // Filter cards based on both category and search query
    const filterProducts = () => {
        const query = searchQuery.trim().toLowerCase();
        let visibleCount = 0;

        productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardText = card.textContent.toLowerCase();

            const matchesCategory = (activeCategory === 'all' || cardCategory === activeCategory);
            const matchesSearch = (!query || cardText.includes(query));

            if (matchesCategory && matchesSearch) {
                visibleCount++;
                card.style.display = 'flex';
                // Trigger quick reveal animation
                requestAnimationFrame(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                });
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(12px)';
                card.style.display = 'none';
            }
        });

        // Show empty state if no matching items
        if (menuEmptyState) {
            menuEmptyState.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    };

    // Category Tab Click Handler
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            activeCategory = button.getAttribute('data-category');

            // Update tab UI state
            tabButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-selected', 'true');

            filterProducts();
        });
    });

    // Search Input Handler
    if (menuSearchInput) {
        menuSearchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            if (clearSearchBtn) {
                clearSearchBtn.style.display = searchQuery.length > 0 ? 'flex' : 'none';
            }
            filterProducts();
        });
    }

    // Clear Search Button Handler
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            if (menuSearchInput) {
                menuSearchInput.value = '';
                searchQuery = '';
                clearSearchBtn.style.display = 'none';
                menuSearchInput.focus();
                filterProducts();
            }
        });
    }

    // Reset Search in Empty State Handler
    if (resetSearchBtn) {
        resetSearchBtn.addEventListener('click', () => {
            if (menuSearchInput) {
                menuSearchInput.value = '';
                searchQuery = '';
            }
            if (clearSearchBtn) {
                clearSearchBtn.style.display = 'none';
            }

            // Reset to All Category
            activeCategory = 'all';
            tabButtons.forEach(btn => {
                const isAll = btn.getAttribute('data-category') === 'all';
                btn.classList.toggle('active', isAll);
                btn.setAttribute('aria-selected', isAll ? 'true' : 'false');
            });

            filterProducts();
        });
    }

    // Initialize counts on page load
    updateCategoryCounts();

    /* ==========================================================================
       3.1 Collapsible Menu Toggle & Smooth Height Animation
       ========================================================================== */
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const menuCollapsibleWrapper = document.getElementById('menuCollapsibleWrapper');
    const menuToggleHint = document.getElementById('menuToggleHint');
    const menuBottomCloseBtn = document.getElementById('menuBottomCloseBtn');
    let isMenuAnimating = false;

    const expandMenu = (shouldScroll = false) => {
        if (!menuCollapsibleWrapper || isMenuAnimating) return;
        isMenuAnimating = true;

        if (menuToggleBtn) {
            menuToggleBtn.setAttribute('aria-expanded', 'true');
            menuToggleBtn.classList.add('is-open');
            const textSpan = menuToggleBtn.querySelector('.btn-text');
            if (textSpan) textSpan.textContent = 'Menüyü Gizle';
        }

        if (menuToggleHint) {
            menuToggleHint.textContent = 'Menüyü kapatmak için tıklayın';
        }

        // 1. Prepare display & 0 height
        menuCollapsibleWrapper.style.display = 'block';
        menuCollapsibleWrapper.style.overflow = 'hidden';
        menuCollapsibleWrapper.style.height = '0px';
        menuCollapsibleWrapper.style.opacity = '0';
        menuCollapsibleWrapper.removeAttribute('inert');
        menuCollapsibleWrapper.setAttribute('aria-hidden', 'false');

        // Trigger reveal classes on cards inside
        const innerReveals = menuCollapsibleWrapper.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
        innerReveals.forEach(el => el.classList.add('active'));
        filterProducts();

        // 2. Measure required height
        const targetHeight = menuCollapsibleWrapper.scrollHeight;

        // 3. Animate smoothly to target height & full opacity
        requestAnimationFrame(() => {
            menuCollapsibleWrapper.style.transition = 'height 0.55s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease';
            menuCollapsibleWrapper.style.height = targetHeight + 'px';
            menuCollapsibleWrapper.style.opacity = '1';
        });

        // 4. On transition end, release fixed height to auto for dynamic filtering
        const onExpandEnd = (e) => {
            if (e && e.target !== menuCollapsibleWrapper) return;
            menuCollapsibleWrapper.removeEventListener('transitionend', onExpandEnd);
            menuCollapsibleWrapper.style.height = 'auto';
            menuCollapsibleWrapper.style.overflow = 'visible';
            menuCollapsibleWrapper.style.transition = '';
            menuCollapsibleWrapper.classList.add('expanded');
            isMenuAnimating = false;
        };
        menuCollapsibleWrapper.addEventListener('transitionend', onExpandEnd);

        setTimeout(() => {
            if (isMenuAnimating && menuCollapsibleWrapper.style.height !== '0px') {
                onExpandEnd();
            }
        }, 600);

        if (shouldScroll) {
            const productsSection = document.getElementById('products');
            if (productsSection) {
                const headerOffset = 90;
                const elementPosition = productsSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }
    };

    const collapseMenu = (shouldScroll = true) => {
        if (!menuCollapsibleWrapper || isMenuAnimating) return;
        isMenuAnimating = true;

        if (menuToggleBtn) {
            menuToggleBtn.setAttribute('aria-expanded', 'false');
            menuToggleBtn.classList.remove('is-open');
            const textSpan = menuToggleBtn.querySelector('.btn-text');
            if (textSpan) textSpan.textContent = 'Menüyü Göster';
        }

        if (menuToggleHint) {
            menuToggleHint.textContent = 'Tüm kahve ve özel içecek çeşitlerimizi incelemek için tıklayın';
        }

        // 1. Lock from auto to current scrollHeight
        const currentHeight = menuCollapsibleWrapper.scrollHeight;
        menuCollapsibleWrapper.style.height = currentHeight + 'px';
        menuCollapsibleWrapper.style.overflow = 'hidden';
        menuCollapsibleWrapper.classList.remove('expanded');

        // 2. Animate to 0
        requestAnimationFrame(() => {
            menuCollapsibleWrapper.style.transition = 'height 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease';
            menuCollapsibleWrapper.style.height = '0px';
            menuCollapsibleWrapper.style.opacity = '0';
        });

        // 3. When finished, set display none
        const onCollapseEnd = (e) => {
            if (e && e.target !== menuCollapsibleWrapper) return;
            menuCollapsibleWrapper.removeEventListener('transitionend', onCollapseEnd);
            menuCollapsibleWrapper.style.display = 'none';
            menuCollapsibleWrapper.style.transition = '';
            menuCollapsibleWrapper.setAttribute('inert', '');
            menuCollapsibleWrapper.setAttribute('aria-hidden', 'true');
            isMenuAnimating = false;
        };
        menuCollapsibleWrapper.addEventListener('transitionend', onCollapseEnd);

        setTimeout(() => {
            if (isMenuAnimating && menuCollapsibleWrapper.style.height === '0px') {
                onCollapseEnd();
            }
        }, 550);

        if (shouldScroll) {
            const productsSection = document.getElementById('products');
            if (productsSection) {
                const headerOffset = 90;
                const elementPosition = productsSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }
    };

    if (menuToggleBtn) {
        menuToggleBtn.addEventListener('click', () => {
            const isOpen = menuCollapsibleWrapper && 
                           (menuCollapsibleWrapper.classList.contains('expanded') || 
                            menuCollapsibleWrapper.style.display === 'block');
            if (isOpen) {
                collapseMenu(false);
            } else {
                expandMenu(false);
            }
        });
    }

    if (menuBottomCloseBtn) {
        menuBottomCloseBtn.addEventListener('click', () => {
            collapseMenu(true);
        });
    }

    // Auto-open menu when navigating from any link pointing to #products
    const productNavLinks = document.querySelectorAll('a[href="#products"]');
    productNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (menuCollapsibleWrapper && menuCollapsibleWrapper.style.display === 'none') {
                expandMenu(true);
            }
        });
    });

    /* ==========================================================================
       4. Gallery Lightbox Modal
       ========================================================================== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop');

    const openLightbox = (imgSrc, captionText) => {
        lightboxImg.src = imgSrc;
        lightboxCaption.textContent = captionText;
        lightboxModal.classList.add('active');
        lightboxModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightboxModal.classList.remove('active');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        setTimeout(() => {
            lightboxImg.src = '';
            lightboxCaption.textContent = '';
        }, 300);
    };

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const caption = item.getAttribute('data-caption') || img.alt;
            if (img) {
                openLightbox(img.src, caption);
            }
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
            closeLightbox();
        }
    });

    /* ==========================================================================
       5. Intersection Observer for Scroll Reveal Animations
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .animate-up, .animate-fade-in');

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.12
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Trigger animation once
            }
        });
    }, observerOptions);

    revealElements.forEach(el => revealObserver.observe(el));
});
