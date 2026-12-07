/* 桌面端滚动时收缩页眉；移动端使用静态页眉。 */
const header = document.getElementById('site-header');
const trigger = document.getElementById('scroll-trigger');
const desktopHeader = window.matchMedia('(min-width: 641px)');
let triggerVisible = true;

function updateHeader() {
    header.classList.toggle('compact', desktopHeader.matches && !triggerVisible);
}

if (header && trigger && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
        ([entry]) => {
            triggerVisible = entry.isIntersecting;
            updateHeader();
        },
        { rootMargin: '-150px 0px 0px 0px' }
    );

    observer.observe(trigger);
    desktopHeader.addEventListener('change', updateHeader);
}

/* 自动追踪更新日期。 */
const date = new Date(document.lastModified);
const lastUpdated = document.getElementById('last-updated');

if (lastUpdated && !Number.isNaN(date.getTime())) {
    lastUpdated.textContent =
        date.getFullYear() + '-' +
        String(date.getMonth() + 1).padStart(2, '0') + '-' +
        String(date.getDate()).padStart(2, '0');
}
