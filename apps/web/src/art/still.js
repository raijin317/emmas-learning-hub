/* Pictures outside the window stop moving, which keeps tablets cool. */
if ('IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('still', !e.isIntersecting)), { rootMargin: '80px' });
  const watch = node => { if (node.querySelectorAll) (node.matches('svg') ? [node] : node.querySelectorAll('svg.art, svg.mascot')).forEach(s => watcher.observe(s)); };
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(watch))).observe(document.documentElement, { childList: true, subtree: true });
}
