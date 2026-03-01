const express = require('express');
const path = require('path');
const morgan = require('morgan');
const { getPosts, getPostBySlug } = require('./utils/postData');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', async (req, res) => {
    try {
        const posts = await getPosts();
        res.render('index', { posts, title: 'Tech Blog' });
    } catch (err) {
        res.status(500).send('Error loading posts');
    }
});

app.get('/post/:slug', async (req, res) => {
    try {
        const post = await getPostBySlug(req.params.slug);
        if (!post) return res.status(404).render('404', { title: 'Post Not Found' });
        
        res.render('post', { post, title: post.title });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error loading post');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
