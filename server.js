const express = require("express");
const app = express();

app.use(express.json());

const PORT = 3000;


let users = [
  {
    id: 1,
    name: "Ali",
    email: "ali@example.com",
    age: 22,
    posts: []
  },
  {
    id: 2,
    name: "Aizada",
    email: "aizada@example.com",
    age: 21,
    posts: []
  }
];

let posts = [
  {
    id: 1,
    title: "iPhone 14 Pro",
    description: "Смартфон в отличном состоянии",
    price: 950,
    category: "Electronics",
    image: "https://example.com/iphone14pro.jpg",
    author: {
      name: "Ali",
      email: "ali@example.com"
    }
  },
  {
    id: 2,
    title: "MacBook Air M2",
    description: "Легкий и мощный ноутбук",
    price: 1200,
    category: "Computers",
    image: "https://example.com/macbook-air-m2.jpg",
    author: {
      name: "Aizada",
      email: "aizada@example.com"
    }
  }
];


function syncUserPosts() {
  users = users.map(user => {
    const userPosts = posts.filter(post => post.author.name === user.name);
    return { ...user, posts: userPosts };
  });
}

function findUserById(id) {
  return users.find(user => user.id === Number(id));
}

function findPostById(id) {
  return posts.find(post => post.id === Number(id));
}

function getNextUserId() {
  return users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
}

function getNextPostId() {
  return posts.length ? Math.max(...posts.map(p => p.id)) + 1 : 1;
}

syncUserPosts();


app.get("/", (req, res) => {
  res.json({
    message: "REST API is running",
    endpoints: {
      users: {
        "GET /users": "Получить всех пользователей",
        "GET /users/:id": "Получить одного пользователя",
        "POST /users": "Создать пользователя",
        "PUT /users/:id": "Обновить пользователя",
        "DELETE /users/:id": "Удалить пользователя"
      },
      posts: {
        "GET /posts": "Получить все посты",
        "GET /posts/:id": "Получить один пост",
        "POST /posts": "Создать пост",
        "PUT /posts/:id": "Обновить пост",
        "DELETE /posts/:id": "Удалить пост"
      }
    }
  });
});


app.get("/users", (req, res) => {
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

app.get("/users/:id", (req, res) => {
  const user = findUserById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Пользователь не найден"
    });
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

app.post("/users", (req, res) => {
  const { name, email, age } = req.body;

  if (!name || !email || age === undefined) {
    return res.status(400).json({
      success: false,
      message: "Поля name, email, age обязательны"
    });
  }

  const existingUser = users.find(
    user => user.email.toLowerCase() === email.toLowerCase()
  );

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Пользователь с таким email уже существует"
    });
  }

  const newUser = {
    id: getNextUserId(),
    name,
    email,
    age,
    posts: []
  };

  users.push(newUser);
  syncUserPosts();

  res.status(201).json({
    success: true,
    message: "Пользователь создан",
    data: newUser
  });
});

app.put("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const userIndex = users.findIndex(user => user.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "Пользователь не найден"
    });
  }

  const oldUser = users[userIndex];
  const { name, email, age } = req.body;

  users[userIndex] = {
    ...oldUser,
    name: name ?? oldUser.name,
    email: email ?? oldUser.email,
    age: age ?? oldUser.age
  };

   posts = posts.map(post => {
    if (post.author.name === oldUser.name) {
      return {
        ...post,
        author: {
          ...post.author,
          name: users[userIndex].name,
          email: users[userIndex].email
        }
      };
    }
    return post;
  });

  syncUserPosts();

  res.status(200).json({
    success: true,
    message: "Пользователь обновлен",
    data: users[userIndex]
  });
});

app.delete("/users/:id", (req, res) => {
  const userId = Number(req.params.id);
  const user = findUserById(userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Пользователь не найден"
    });
  }

  users = users.filter(user => user.id !== userId);

  posts = posts.filter(post => post.author.name !== user.name);

  syncUserPosts();

  res.status(200).json({
    success: true,
    message: "Пользователь и его посты удалены"
  });
});

app.get("/posts", (req, res) => {
  res.status(200).json({
    success: true,
    count: posts.length,
    data: posts
  });
});

app.get("/posts/:id", (req, res) => {
  const post = findPostById(req.params.id);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Пост не найден"
    });
  }

  res.status(200).json({
    success: true,
    data: post
  });
});

app.post("/posts", (req, res) => {
  const { title, description, price, category, image, authorName, authorEmail } = req.body;

  if (!title || !description || price === undefined || !category || !image || !authorName || !authorEmail) {
    return res.status(400).json({
      success: false,
      message: "Поля title, description, price, category, image, authorName, authorEmail обязательны"
    });
  }

  const newPost = {
    id: getNextPostId(),
    title,
    description,
    price,
    category,
    image,
    author: {
      name: authorName,
      email: authorEmail
    }
  };

  posts.push(newPost);
  syncUserPosts();

  res.status(201).json({
    success: true,
    message: "Пост создан",
    data: newPost
  });
});

app.put("/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const postIndex = posts.findIndex(post => post.id === postId);

  if (postIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "Пост не найден"
    });
  }

  const oldPost = posts[postIndex];
  const {
    title,
    description,
    price,
    category,
    image,
    authorName,
    authorEmail
  } = req.body;

  posts[postIndex] = {
    ...oldPost,
    title: title ?? oldPost.title,
    description: description ?? oldPost.description,
    price: price ?? oldPost.price,
    category: category ?? oldPost.category,
    image: image ?? oldPost.image,
    author: {
      name: authorName ?? oldPost.author.name,
      email: authorEmail ?? oldPost.author.email
    }
  };

  syncUserPosts();

  res.status(200).json({
    success: true,
    message: "Пост обновлен",
    data: posts[postIndex]
  });
});

app.delete("/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const existingPost = findPostById(postId);

  if (!existingPost) {
    return res.status(404).json({
      success: false,
      message: "Пост не найден"
    });
  }

  posts = posts.filter(post => post.id !== postId);
  syncUserPosts();

  res.status(200).json({
    success: true,
    message: "Пост удален"
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});