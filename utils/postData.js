const fs = require('fs').promises;
const path = require('path');
const { marked } = require('marked');

// Configure marked just in case
marked.use({
    gfm: true,
    breaks: true
});

const postsDir = path.join(__dirname, '../data/posts');

async function getPosts() {
    try {
        const files = await fs.readdir(postsDir);
        const mdFiles = files.filter(f => f.endsWith('.md'));

        const posts = await Promise.all(mdFiles.map(async file => {
            const content = await fs.readFile(path.join(postsDir, file), 'utf-8');
            const lines = content.split('\n');
            const title = lines[0].replace(/^#\s*/, '').trim();
            // Assuming second line is date
            let date = '';
            for (let i = 1; i < lines.length; i++) {
                if (lines[i].trim()) {
                    date = lines[i].replace(/^_|_$/g, '').replace(/^\*|\*$/g, '').trim(); // Remove _ or * wrapper
                    break;
                }
            }

            return {
                title,
                date,
                slug: file.replace('.md', ''),
            };
        }));

        return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
        if (error.code === 'ENOENT') {
            // Directory doesn't exist yet, return empty
            return [];
        }
        console.error('Error reading posts directory:', error);
        return [];
    }
}

async function getPostBySlug(slug) {
    try {
        const filePath = path.join(postsDir, `${slug}.md`);
        const content = await fs.readFile(filePath, 'utf-8');
        const lines = content.split('\n');
        const title = lines[0].replace(/^#\s*/, '').trim();

        let dateIndex = 1;
        let date = '';
        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
                date = lines[i].replace(/^_|_$/g, '').replace(/^\*|\*$/g, '').trim();
                dateIndex = i;
                break;
            }
        }

        const bodyLines = lines.slice(dateIndex + 1);
        const body = bodyLines.join('\n');
        const htmlContent = marked(body);

        return {
            title,
            date,
            slug,
            content: htmlContent
        };
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(`Error reading post ${slug}:`, error);
        }
        return null;
    }
}

module.exports = { getPosts, getPostBySlug };
