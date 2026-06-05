export function initTabs(selector, panels) {
  const tabButtons = document.querySelectorAll(selector);
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('tabs__btn--active', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panels).forEach(([key, panel]) => {
        const active = key === tab;
        panel.classList.toggle('panel--active', active);
        panel.hidden = !active;
      });
    });
  });
}

export function initSubTabs(container, onChange) {
  const buttons = container.querySelectorAll('[data-subtab]');
  const panels = container.querySelectorAll('[data-subpanel]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.subtab;
      buttons.forEach((b) => b.classList.toggle('subtabs__btn--active', b === btn));
      panels.forEach((p) => {
        p.hidden = p.dataset.subpanel !== id;
      });
      onChange?.(id);
    });
  });
}
