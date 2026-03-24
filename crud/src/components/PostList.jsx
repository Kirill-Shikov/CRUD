import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../services/api';

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await getPosts();
      setPosts(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="posts-list">
      <h2>Список постов</h2>
      <Link to="/posts/new" className="btn btn-primary">Создать пост</Link>

      {posts.map(post => (
        <Link
          key={post.id}
          to={`/posts/${post.id}`}
          className="post-card"
          style={{ cursor: 'pointer' }}
        >
          <h3>Пост #{post.id}</h3>
          <p>{post.content}</p>
          <small>Создан: {new Date(post.created).toLocaleString()}</small>
        </Link>
      ))}
    </div>
  );
};

export default PostList;