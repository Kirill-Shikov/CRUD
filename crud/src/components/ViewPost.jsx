import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPosts, deletePost, updatePost } from '../services/api';
import EditPost from './EditPost';

const ViewPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const loadPost = async () => {
      try {
        const allPosts = await getPosts();
        const foundPost = allPosts.find(p => p.id == id);

        if (!foundPost) {
          throw new Error('Пост не найден');
        }

        setPost(foundPost);
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Удалить этот пост?')) {
      try {
        await deletePost(id);
        navigate('/');
      } catch (error) {
        alert(error.message);
      }
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async (updatedContent) => {
    try {
      const updatedPost = await updatePost(id, updatedContent);
      setPost(updatedPost);
      setIsEditing(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  if (loading) return <div>Загрузка...</div>;
  if (!post) return <div>Пост не найден</div>;

  return (
    <div className="view-post">
      {isEditing ? (
        <EditPost
          initialContent={post.content}
          onSave={handleSave}
          onCancel={handleCancelEdit}
          loading={loading}
        />
      ) : (
        <>
          <h2>Пост #{post.id}</h2>
          <p>{post.content}</p>
          <small>Создан: {new Date(post.created).toLocaleString()}</small>
          <div className="post-actions">
            <button onClick={handleEdit} className="btn btn-secondary">
              Редактировать
            </button>
            <button onClick={handleDelete} className="btn btn-danger">
              Удалить
            </button>
          </div>
          <button onClick={() => navigate('/')} className="btn btn-link">
            ← Назад к списку
          </button>
        </>
      )}
    </div>
  );
};

export default ViewPost;