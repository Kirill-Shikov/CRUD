const API_URL = 'http://localhost:7070/posts';

export const getPosts = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ошибка загрузки постов: HTTP ${response.status} - ${errorText}`);
  }
  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    throw new Error('Сервер вернул не‑JSON данные');
  }
  return await response.json();
};

export const createPost = async (content) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      content,
      id: 0,
      created: new Date().toISOString()
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ошибка создания поста: HTTP ${response.status} - ${errorText}`);
  }

  if (response.status === 204 || !response.body) {
    return { success: true, message: 'Пост создан' };
  }

  const contentType = response.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    try {
      return await response.json();
    } catch (jsonError) {
      console.error('Ошибка парсинга JSON при создании поста:', jsonError);
      throw new Error('Некорректный JSON в ответе сервера при создании поста');
    }
  }
  return { success: true };
};

export const deletePost = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Ошибка удаления поста:', errorText);
    throw new Error(`Ошибка удаления поста: HTTP ${response.status} - ${errorText}`);
  }
  if (response.status === 204) return { success: true };
  const contentType = response.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    return await response.json();
  }
  return { success: true };
};

export const updatePost = async (id, content) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id,
      content,
      created: new Date().toISOString()
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ошибка обновления поста: HTTP ${response.status} - ${errorText}`);
  }

  // Обрабатываем случай без тела ответа (204 No Content)
  if (response.status === 204) {
    return {
      id,
      content,
      created: new Date().toISOString(),
      success: true
    };
  }

  const contentType = response.headers.get('content-type');

  // Если сервер вернул JSON — парсим его
  if (contentType?.includes('application/json')) {
    try {
      const data = await response.json();
      return data;
    } catch (jsonError) {
      console.error('Ошибка парсинга JSON при обновлении поста:', jsonError);
      // Возвращаем данные на основе входных параметров
      return {
        id,
        content,
        created: new Date().toISOString(),
        success: true,
        warning: 'Ответ сервера не удалось распарсить как JSON, использованы локальные данные'
      };
    }
  }

  console.warn('Сервер вернул не‑JSON данные при обновлении поста. Content-Type:', contentType);
  const textResponse = await response.text();
  console.log('Текст ответа:', textResponse);

  return {
    id,
    content,
    created: new Date().toISOString(),
    success: true,
    rawResponse: textResponse
  };
};