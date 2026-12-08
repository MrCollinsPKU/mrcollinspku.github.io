const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SOURCE_ROOT = path.join(ROOT, 'pages');
const OUTPUT_ROOT = path.join(ROOT, 'dist');

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : file;
});

const pages = walk(SOURCE_ROOT)
    .filter(file => file.endsWith('.html'))
    .map(file => {
        const id = path.relative(SOURCE_ROOT, file).replaceAll('\\', '/').replace(/\.html$/, '');
        const source = fs.readFileSync(file, 'utf8');
        const frontMatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
        if (!frontMatter) throw new Error(`Missing front matter: pages/${id}.html`);

        const metadata = Object.fromEntries(frontMatter[1].split(/\r?\n/).map(line => {
            const separator = line.indexOf(':');
            return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
        }));
        if (!metadata.title) throw new Error(`Missing title: pages/${id}.html`);

        const parentPath = path.posix.dirname(id);
        return {
            id,
            title: metadata.title,
            order: Number(metadata.order || 999),
            parent: parentPath === '.' ? null : parentPath,
            content: source.slice(frontMatter[0].length),
        };
    });

const pageById = new Map(pages.map(page => [page.id, page]));
for (const page of pages) {
    if (page.parent && !pageById.has(page.parent)) {
        throw new Error(`Missing parent page: ${page.parent}`);
    }
}

const topLevelPages = pages
    .filter(page => !page.parent)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const shell = read('templates/shell.html');
const header = read('templates/header.html');
const footer = read('templates/footer.html');

fs.rmSync(OUTPUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUTPUT_ROOT, { recursive: true });
for (const directory of ['images', 'files']) {
    fs.cpSync(path.join(ROOT, directory), path.join(OUTPUT_ROOT, directory), { recursive: true });
}
for (const file of ['style.css', 'scripts.js']) {
    fs.copyFileSync(path.join(ROOT, file), path.join(OUTPUT_ROOT, file));
}

for (const page of pages) {
    const { id, title, parent } = page;
    const pageName = title.split(' | ')[0];
    const content = page.content.replace(
        /<span class="directory-title" data-page="([^"]+)">([^<]*)<\/span>/g,
        (placeholder, targetId, customTitle) => {
            if (customTitle.trim()) return placeholder;
            const target = pageById.get(targetId);
            if (!target) throw new Error(`Unknown page reference: ${targetId}`);
            return `<span class="directory-title" data-page="${targetId}">${target.title.split(' | ')[0]}</span>`;
        }
    );
    const depth = id.split('/').length - 1;
    const base = depth ? '../'.repeat(depth) : './';
    const ancestors = [];
    let ancestor = parent ? pageById.get(parent) : null;
    while (ancestor) {
        ancestors.unshift(ancestor);
        ancestor = ancestor.parent ? pageById.get(ancestor.parent) : null;
    }

    const activeId = ancestors.length ? ancestors[0].id : id;
    const navigation = topLevelPages.map(item => {
        const active = item.id === activeId ? ' class="active" aria-current="page"' : '';
        const [label, englishLabel] = item.title.split(' | ');
        const navigationLabel = englishLabel
            ? `${label}<span class="nav-label-en"> ${englishLabel}</span>`
            : label;
        return `<a href="${base}${item.id}.html"${active}>${navigationLabel}</a>`;
    }).join('\n            ');
    const titleSeparator = '<span class="page-title-separator" aria-hidden="true">/</span>';
    const pageHeading = ancestors.length ? `
        ${ancestors.map(item => `<a class="page-title-parent" href="${base}${item.id}.html">${item.title.split(' | ')[0]}</a>`).join(titleSeparator)}
        ${titleSeparator}
        <span>${pageName}</span>` : title;

    const pageHeader = header
        .replace('{{NAVIGATION}}', navigation)
        .replaceAll('{{BASE_PATH}}', base)
        .replace('{{PAGE_HEADING}}', pageHeading);
    const html = shell
        .replace('{{PAGE_TITLE}}', title)
        .replace('{{HEADER}}', pageHeader)
        .replace('{{CONTENT}}', content)
        .replace('{{FOOTER}}', footer)
        .replaceAll('{{BASE_PATH}}', base);

    const output = path.join(OUTPUT_ROOT, `${id}.html`);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html);
    console.log(`[√] built dist/${id}.html`);
}