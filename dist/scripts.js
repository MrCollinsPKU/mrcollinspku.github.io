/* 滚动时收缩页眉。 */
const header = document.getElementById('site-header');
const main = document.getElementById('main-content');

/* 用等量正文 padding 补回页眉减少的高度，保持文档高度与正文位置不变。 */
function compactPadding() {
    header.classList.remove('compact');
    const expandedHeight = header.offsetHeight;
    header.classList.add('compact');
    main.style.paddingTop = (expandedHeight - header.offsetHeight) + 'px';
}

function updateHeader() {
    const compact = window.scrollY > 80;
    if (compact === header.classList.contains('compact')) return;
    if (compact) {
        compactPadding();
    } else {
        header.classList.remove('compact');
        main.style.paddingTop = '';
    }
}

if (header && main) {
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', () => {
        if (header.classList.contains('compact')) compactPadding();
    });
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
