(function () {
  'use strict';

  const STORAGE_KEY = 'nanabana-submitted-prompts';

  function toast(message, type) {
    type = type || 'success';
    let root = document.getElementById('nb-toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'nb-toast-root';
      root.setAttribute('aria-live', 'polite');
      root.style.cssText =
        'position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;display:flex;flex-direction:column;gap:0.5rem;pointer-events:none;';
      document.body.appendChild(root);
    }
    const el = document.createElement('div');
    el.className = 'nb-toast';
    el.textContent = message;
    el.style.cssText =
      'pointer-events:auto;padding:0.75rem 1.25rem;background:#131313;border:1px solid ' +
      (type === 'error' ? '#f87171' : '#ffd400') +
      ';color:#e5e2e1;font-family:Inter,sans-serif;font-size:0.875rem;box-shadow:0 8px 32px rgba(0,0,0,0.4);animation:nb-toast-in 0.25s ease;';
    root.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s';
      setTimeout(function () {
        el.remove();
      }, 200);
    }, 2800);
  }

  if (!document.getElementById('nb-toast-styles')) {
    const style = document.createElement('style');
    style.id = 'nb-toast-styles';
    style.textContent =
      '@keyframes nb-toast-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}';
    document.head.appendChild(style);
  }

  async function copyText(text) {
    if (!text || !text.trim()) {
      toast('Nothing to copy', 'error');
      return false;
    }
    try {
      await navigator.clipboard.writeText(text.trim());
      toast('Copied to clipboard');
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text.trim();
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) toast('Copied to clipboard');
      else toast('Copy failed — check browser permissions', 'error');
      return ok;
    }
  }

  function getPromptFromCard(card) {
    const title = card.querySelector('h3, h4');
    const body = card.querySelector('p.font-body-md, p:not(.font-label-sm)');
    const category = card.querySelector('[class*="uppercase"]');
    const parts = [];
    if (title) parts.push(title.textContent.trim());
    if (category && category !== title) {
      const catText = category.textContent.replace(/\s+/g, ' ').trim();
      if (catText) parts.push('Category: ' + catText);
    }
    if (body) parts.push('', body.textContent.trim());
    return parts.join('\n');
  }

  function setActiveFilterButton(btn, group) {
    group.forEach(function (b) {
      b.classList.remove(
        'border-primary-container',
        'text-primary-container',
        'bg-primary-container/10'
      );
      b.classList.add('border-white/10', 'text-on-surface-variant');
    });
    btn.classList.remove('border-white/10', 'text-on-surface-variant');
    btn.classList.add('border-primary-container', 'text-primary-container');
    if (group === document.querySelectorAll('[data-category-filter]')) {
      btn.classList.add('bg-primary-container/10');
    }
  }

  function initLibraryFilters() {
    const filters = document.querySelectorAll('[data-library-filter]');
    const cards = document.querySelectorAll('[data-prompt-category]');
    if (!filters.length || !cards.length) return;

    const params = new URLSearchParams(window.location.search);
    const initial = (params.get('category') || 'all').toLowerCase();

    function apply(filter) {
      cards.forEach(function (card) {
        const cat = (card.getAttribute('data-prompt-category') || '').toLowerCase();
        const show = filter === 'all' || cat === filter;
        card.style.display = show ? '' : 'none';
      });
    }

    filters.forEach(function (btn) {
      const f = (btn.getAttribute('data-library-filter') || 'all').toLowerCase();
      if (f === initial) setActiveFilterButton(btn, filters);
      btn.addEventListener('click', function () {
        setActiveFilterButton(btn, filters);
        apply(f);
        const search = document.querySelector('[data-library-search]');
        if (search) search.dispatchEvent(new Event('input'));
      });
    });
    apply(initial);
  }

  function initLibrarySearch() {
    const input = document.querySelector('[data-library-search]');
    const cards = document.querySelectorAll('[data-prompt-category]');
    if (!input || !cards.length) return;

    input.addEventListener('input', function () {
      const q = input.value.trim().toLowerCase();
      const activeFilter =
        document.querySelector('[data-library-filter].border-primary-container') ||
        document.querySelector('[data-library-filter]');
      const filter = activeFilter
        ? (activeFilter.getAttribute('data-library-filter') || 'all').toLowerCase()
        : 'all';

      cards.forEach(function (card) {
        const cat = (card.getAttribute('data-prompt-category') || '').toLowerCase();
        const matchesFilter = filter === 'all' || cat === filter;
        const text = card.textContent.toLowerCase();
        const matchesSearch = !q || text.includes(q);
        card.style.display = matchesFilter && matchesSearch ? '' : 'none';
      });
    });
  }

  function initCategoryPickers() {
    document.querySelectorAll('[data-category-picker]').forEach(function (picker) {
      const buttons = picker.querySelectorAll('[data-category-value]');
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) {
            b.classList.remove(
              'border-primary-container',
              'bg-primary-container/10',
              'text-primary-container'
            );
            b.classList.add('border-white/20', 'text-on-surface-variant');
            const dot = b.querySelector('.rounded-full.bg-primary-container');
            if (dot) dot.remove();
          });
          btn.classList.remove('border-white/20', 'text-on-surface-variant');
          btn.classList.add(
            'border-primary-container',
            'bg-primary-container/10',
            'text-primary-container'
          );
          if (!btn.querySelector('.rounded-full.bg-primary-container')) {
            const span = document.createElement('span');
            span.className = 'w-2 h-2 rounded-full bg-primary-container';
            btn.insertBefore(span, btn.firstChild);
          }
          picker.setAttribute('data-selected-category', btn.getAttribute('data-category-value'));
        });
      });
      if (buttons[0] && !picker.getAttribute('data-selected-category')) {
        picker.setAttribute(
          'data-selected-category',
          buttons[0].getAttribute('data-category-value')
        );
      }
    });
  }

  function initSubmitForm() {
    const form = document.querySelector('[data-submit-form]');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = form.querySelector('[name="title"]');
      const content = form.querySelector('[name="content"]');
      const picker = form.querySelector('[data-category-picker]');
      const category = picker
        ? picker.getAttribute('data-selected-category') || 'Visual Arts'
        : 'Visual Arts';
      const publicToggle = form.querySelector('[data-visibility-toggle]');
      const isPublic = publicToggle
        ? publicToggle.getAttribute('data-public') === 'true'
        : true;

      if (!title || !title.value.trim()) {
        toast('Please enter a prompt title', 'error');
        title && title.focus();
        return;
      }
      if (!content || !content.value.trim()) {
        toast('Please enter prompt content', 'error');
        content && content.focus();
        return;
      }

      const tags = [];
      form.querySelectorAll('[data-tag]').forEach(function (tag) {
        tags.push(tag.getAttribute('data-tag'));
      });

      const entry = {
        id: Date.now(),
        title: title.value.trim(),
        category: category,
        content: content.value.trim(),
        tags: tags,
        public: isPublic,
        createdAt: new Date().toISOString(),
      };

      try {
        const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        list.unshift(entry);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch {
        /* ignore storage errors */
      }

      toast('Prompt shared successfully!');
      form.reset();
      setTimeout(function () {
        window.location.href = 'library.html';
      }, 900);
    });
  }

  function initTags() {
    const container = document.querySelector('[data-tags-container]');
    const addInput = document.querySelector('[data-tag-input]');
    if (!container) return;

    container.addEventListener('click', function (e) {
      const close = e.target.closest('[data-remove-tag]');
      if (!close) return;
      const pill = close.closest('[data-tag]');
      if (pill) pill.remove();
    });

    if (addInput) {
      addInput.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const val = addInput.value.trim().toLowerCase();
        if (!val) return;
        if (container.querySelector('[data-tag="' + val + '"]')) {
          addInput.value = '';
          return;
        }
        const pill = document.createElement('div');
        pill.className =
          'px-sm py-xs border border-white/40 flex items-center gap-xs rounded-full';
        pill.setAttribute('data-tag', val);
        pill.innerHTML =
          '<span class="font-label-sm text-label-sm text-on-surface">' +
          val +
          '</span><span class="material-symbols-outlined text-[14px] cursor-pointer hover:text-error transition-colors" data-remove-tag>close</span>';
        container.insertBefore(pill, addInput);
        addInput.value = '';
      });
    }
  }

  function initVisibilityToggle() {
    const toggle = document.querySelector('[data-visibility-toggle]');
    if (!toggle) return;
    toggle.setAttribute('data-public', 'true');
    toggle.addEventListener('click', function () {
      const isPublic = toggle.getAttribute('data-public') === 'true';
      const next = !isPublic;
      toggle.setAttribute('data-public', next ? 'true' : 'false');
      const knob = toggle.querySelector('[data-toggle-knob]');
      if (knob) {
        knob.style.right = next ? '0.25rem' : 'auto';
        knob.style.left = next ? 'auto' : '0.25rem';
      }
      toggle.style.backgroundColor = next ? '' : 'rgba(255,255,255,0.2)';
    });
  }

  function initBookmarks() {
    document.addEventListener('click', function (e) {
      const icon = e.target.closest('[data-bookmark]');
      if (!icon) return;
      e.stopPropagation();
      const saved = icon.getAttribute('data-saved') === 'true';
      icon.setAttribute('data-saved', saved ? 'false' : 'true');
      icon.style.fontVariationSettings = saved
        ? "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24"
        : "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24";
      icon.classList.toggle('text-primary-container', !saved);
      toast(saved ? 'Removed from bookmarks' : 'Saved to bookmarks');
    });
  }

  function initHomeCategories() {
    document.querySelectorAll('[data-home-category]').forEach(function (card) {
      card.addEventListener('click', function () {
        const cat = card.getAttribute('data-home-category');
        window.location.href = 'library.html?category=' + encodeURIComponent(cat);
      });
    });
  }

  function initPromptCardsNavigation() {
    document.querySelectorAll('[data-prompt-card]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('button, [data-bookmark], a')) return;
        window.location.href = 'prompt.html';
      });
    });
    document.querySelectorAll('[data-related-card]').forEach(function (card) {
      card.addEventListener('click', function () {
        window.location.href = 'prompt.html';
      });
    });
  }

  function initCopyButtons() {
    document.addEventListener('click', async function (e) {
      const btn = e.target.closest('[data-copy-prompt], [data-copy-target]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();

      let text = '';
      const targetSel = btn.getAttribute('data-copy-target');
      if (targetSel) {
        const el = document.querySelector(targetSel);
        if (el) text = el.textContent;
      } else {
        const card = btn.closest('[data-prompt-card], article');
        if (card) text = getPromptFromCard(card);
      }
      await copyText(text);
    });
  }

  function initNavActions() {
    const routes = {
      'view-library': 'library.html',
      'go-submit': 'submit.html',
      'go-prompt': 'prompt.html',
      'go-about': 'about.html',
      'go-home': 'home.html',
      'join-community': 'about.html',
      'get-started': 'library.html',
      'view-roadmap': 'about.html',
    };

    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        const key = el.getAttribute('data-nav');
        if (routes[key]) {
          e.preventDefault();
          window.location.href = routes[key];
        }
      });
    });
  }

  function initFooterActions() {
    document.querySelectorAll('[data-share-page]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const url = window.location.href;
        const title = 'NanaBana AI';
        if (navigator.share) {
          try {
            await navigator.share({ title: title, url: url });
            return;
          } catch {
            /* fall through */
          }
        }
        await copyText(url);
      });
    });

    document.querySelectorAll('[data-language-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const html = document.documentElement;
        const next = html.lang === 'fr' ? 'en' : 'fr';
        html.lang = next;
        toast(next === 'fr' ? 'Langue : Français' : 'Language: English');
      });
    });

    document.querySelectorAll('[data-footer-link]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        const type = a.getAttribute('data-footer-link');
        if (type === 'contact') {
          e.preventDefault();
          window.location.href = 'mailto:hello@nanabana.ai';
        } else if (type === 'twitter') {
          e.preventDefault();
          window.open('https://twitter.com', '_blank', 'noopener');
        } else if (type === 'discord') {
          e.preventDefault();
          window.open('https://discord.com', '_blank', 'noopener');
        } else if (type === 'privacy' || type === 'terms') {
          e.preventDefault();
          toast(
            type === 'privacy'
              ? 'Privacy Policy — coming soon'
              : 'Terms of Service — coming soon'
          );
        }
      });
    });
  }

  function initAccountIcon() {
    document.querySelectorAll('[data-account]').forEach(function (el) {
      el.addEventListener('click', function () {
        toast('Sign in — coming soon');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCopyButtons();
    initLibraryFilters();
    initLibrarySearch();
    initCategoryPickers();
    initSubmitForm();
    initTags();
    initVisibilityToggle();
    initBookmarks();
    initHomeCategories();
    initPromptCardsNavigation();
    initNavActions();
    initFooterActions();
    initAccountIcon();
  });
})();
