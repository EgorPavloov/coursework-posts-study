import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 4000;
const JWT_SECRET = 'dev-secret-change-me';

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);
app.use(express.json());

const users = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Администратор' },
];

let posts = [
  {
    id: 1,
    title: 'Первый пост',
    body: 'Это тестовый пост. Его можно редактировать и удалять.',
  },
  {
    id: 2,
    title: 'Второй пост',
    body: 'Второй тестовый пост для проверки списка и деталей.',
  },
];

let nextId = 3;

function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Требуется авторизация' });
  }

  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Сессия истекла' });
  }
}

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body ?? {};
  const user = users.find(
    (item) => item.username === username && item.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Неверный логин или пароль' });
  }

  const token = jwt.sign(
    { sub: String(user.id), username: user.username },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name },
  });
});

app.get('/api/posts', auth, (_req, res) => {
  res.json(posts);
});

app.get('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    return res.status(404).json({ message: 'Пост не найден' });
  }

  res.json(post);
});

app.post('/api/posts', auth, (req, res) => {
  const { title, body } = req.body ?? {};

  if (!title || !body) {
    return res.status(422).json({ message: 'Поля title и body обязательны' });
  }

  const post = {
    id: nextId++,
    title: String(title),
    body: String(body),
  };

  posts.push(post);
  res.status(201).json(post);
});

app.put('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    return res.status(404).json({ message: 'Пост не найден' });
  }

  const { title, body } = req.body ?? {};

  if (!title || !body) {
    return res.status(422).json({ message: 'Поля title и body обязательны' });
  }

  post.title = String(title);
  post.body = String(body);
  res.json(post);
});

app.delete('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const exists = posts.some((item) => item.id === id);

  if (!exists) {
    return res.status(404).json({ message: 'Пост не найден' });
  }

  posts = posts.filter((item) => item.id !== id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`API-сервер запущен: http://localhost:${PORT}`);
});