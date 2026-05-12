/**
 * W3Schools Mock - Main JavaScript
 * Handles interactive features: dropdowns, search, try-it editor,
 * exercises, sidebar navigation, and filtering.
 */

(function () {
    'use strict';

    // ============================================
    // Dropdown Overlay Toggle
    // ============================================

    /**
     * Toggle a dropdown overlay by its ID.
     * Closes all other open overlays before opening the target.
     */
    function toggleDropdown(dropdownId) {
        var allOverlays = document.querySelectorAll('.dropdown-overlay');
        var target = document.getElementById(dropdownId);

        allOverlays.forEach(function (overlay) {
            if (overlay.id !== dropdownId) {
                overlay.classList.remove('active');
            }
        });

        if (target) {
            target.classList.toggle('active');
        }
    }

    /**
     * Close all dropdown overlays.
     */
    function closeAllDropdowns() {
        var allOverlays = document.querySelectorAll('.dropdown-overlay');
        allOverlays.forEach(function (overlay) {
            overlay.classList.remove('active');
        });
    }

    // Bind dropdown trigger buttons
    document.addEventListener('DOMContentLoaded', function () {
        // Nav links that trigger dropdowns (e.g., Tutorials, References, Exercises)
        var dropdownTriggers = document.querySelectorAll('[data-dropdown]');
        dropdownTriggers.forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                var dropdownId = this.getAttribute('data-dropdown');
                toggleDropdown(dropdownId);
            });
        });

        // Close buttons inside dropdown overlays
        var closeButtons = document.querySelectorAll('.dropdown-overlay .close-btn');
        closeButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                closeAllDropdowns();
            });
        });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', function (e) {
        var overlays = document.querySelectorAll('.dropdown-overlay.active');
        if (overlays.length === 0) return;

        var clickedInsideOverlay = false;
        overlays.forEach(function (overlay) {
            if (overlay.contains(e.target)) {
                clickedInsideOverlay = true;
            }
        });

        var clickedTrigger = e.target.closest('[data-dropdown]');

        if (!clickedInsideOverlay && !clickedTrigger) {
            closeAllDropdowns();
        }
    });

    // Close dropdowns on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeAllDropdowns();
        }
    });

    // ============================================
    // Search Form Handling
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        var searchForms = document.querySelectorAll('.search-form');
        searchForms.forEach(function (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var input = this.querySelector('input[type="text"], input[type="search"]');
                var query = input ? input.value.trim() : '';

                if (query.length > 0) {
                    // Navigate to search results page with query parameter
                    window.location.href = '/search?q=' + encodeURIComponent(query);
                }
            });
        });

        // Hero search form (same behavior)
        var heroSearch = document.querySelector('.hero-search');
        if (heroSearch) {
            heroSearch.addEventListener('submit', function (e) {
                e.preventDefault();
                var input = this.querySelector('input');
                var query = input ? input.value.trim() : '';

                if (query.length > 0) {
                    window.location.href = '/search?q=' + encodeURIComponent(query);
                }
            });
        }
    });

    // ============================================
    // Try It Editor: Run Code
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        var runButtons = document.querySelectorAll('.run-btn');
        runButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                runEditorCode(this);
            });
        });
    });

    /**
     * Copy textarea content into the result iframe.
     * Finds the related textarea and iframe within the same editor container.
     */
    function runEditorCode(button) {
        var editorContainer = button.closest('.tryit-editor') || button.closest('.editor-container');
        if (!editorContainer) return;

        var textarea = editorContainer.querySelector('textarea');
        var iframe = editorContainer.querySelector('iframe');

        if (!textarea || !iframe) return;

        var code = textarea.value;
        var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

        iframeDoc.open();
        iframeDoc.write(code);
        iframeDoc.close();
    }

    // Make runEditorCode available globally for inline onclick handlers
    window.runEditorCode = runEditorCode;

    // ============================================
    // Exercise Answer Checking
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        var checkButtons = document.querySelectorAll('.exercise-box .check-btn');
        checkButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                checkExerciseAnswer(this);
            });
        });
    });

    /**
     * Check the user's answer against the expected value.
     * The expected answer is stored in a data-answer attribute on the exercise box.
     */
    function checkExerciseAnswer(button) {
        var exerciseBox = button.closest('.exercise-box');
        if (!exerciseBox) return;

        var input = exerciseBox.querySelector('input[type="text"]');
        var feedback = exerciseBox.querySelector('.feedback');
        var expectedAnswer = exerciseBox.getAttribute('data-answer');

        if (!input || !feedback || !expectedAnswer) return;

        var userAnswer = input.value.trim();

        // Case-insensitive comparison, trim whitespace
        if (userAnswer.toLowerCase() === expectedAnswer.toLowerCase()) {
            feedback.textContent = 'Correct!';
            feedback.className = 'feedback correct';
            input.style.borderColor = '#04AA6D';
        } else {
            feedback.textContent = 'Not quite. Try again!';
            feedback.className = 'feedback incorrect';
            input.style.borderColor = '#d9534f';
        }
    }

    // Make checkExerciseAnswer available globally
    window.checkExerciseAnswer = checkExerciseAnswer;

    // ============================================
    // Sidebar Scroll to Active Item
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        scrollSidebarToActive();
    });

    /**
     * Scroll the sidebar so that the currently active link is visible.
     */
    function scrollSidebarToActive() {
        var sidebar = document.querySelector('.sidebar');
        if (!sidebar) return;

        var activeLink = sidebar.querySelector('a.active');
        if (!activeLink) return;

        // Calculate position relative to sidebar
        var sidebarRect = sidebar.getBoundingClientRect();
        var activeRect = activeLink.getBoundingClientRect();
        var offsetTop = activeRect.top - sidebarRect.top + sidebar.scrollTop;

        // Scroll so active item is roughly centered in the sidebar
        var scrollTarget = offsetTop - (sidebar.clientHeight / 2) + (activeLink.clientHeight / 2);
        sidebar.scrollTo({
            top: Math.max(0, scrollTarget),
            behavior: 'smooth'
        });
    }

    // ============================================
    // Filter Exercises by Category
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        var filterButtons = document.querySelectorAll('.filter-tabs button');
        filterButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                filterExercises(this);
            });
        });
    });

    /**
     * Filter exercise items based on the selected category.
     * The category is stored in a data-category attribute on the button.
     * Exercise items have a data-category attribute for matching.
     */
    function filterExercises(button) {
        var filterContainer = button.closest('.filter-tabs');
        if (!filterContainer) return;

        // Update active state on buttons
        var allButtons = filterContainer.querySelectorAll('button');
        allButtons.forEach(function (btn) {
            btn.classList.remove('active');
        });
        button.classList.add('active');

        var category = button.getAttribute('data-category');
        var exerciseItems = document.querySelectorAll('.exercise-item');

        exerciseItems.forEach(function (item) {
            var itemCategory = item.getAttribute('data-category');

            if (!category || category === 'all') {
                item.style.display = '';
            } else if (itemCategory === category) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // Make filterExercises available globally
    window.filterExercises = filterExercises;

    // ============================================
    // Mobile Sidebar Toggle
    // ============================================

    document.addEventListener('DOMContentLoaded', function () {
        var mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', function () {
                var sidebar = document.querySelector('.sidebar');
                if (sidebar) {
                    sidebar.classList.toggle('mobile-open');
                }
            });
        }
    });

    // Close mobile sidebar when clicking outside
    document.addEventListener('click', function (e) {
        var sidebar = document.querySelector('.sidebar.mobile-open');
        if (!sidebar) return;

        var mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (sidebar.contains(e.target) || (mobileMenuBtn && mobileMenuBtn.contains(e.target))) {
            return;
        }

        sidebar.classList.remove('mobile-open');
    });

})();
