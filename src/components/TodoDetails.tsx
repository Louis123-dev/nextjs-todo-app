// src/components/TodoDetails.tsx

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router'; // <-- Make sure this is the only router import
import { Todo } from '@/types';

const TodoDetail = () => {
  // --- CHANGED SECTION START ---
  const router = useRouter();       // Use the useRouter hook
  const { id } = router.query;      // Get the 'id' from router.query
  // --- CHANGED SECTION END ---

  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // router.query can be empty on first render, so we wait for 'id'
    if (!id) {
      return;
    }

    const fetchTodo = async () => {
      try {
        const res = await fetch(`https://jsonplaceholder.typicode.com/todos/${id}`);
        if (!res.ok) throw new Error('Failed to fetch todo');
        const data = await res.json();
        setTodo(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unknown error has occurred');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTodo();
  }, [id]); // The effect now correctly depends on 'id' from the router

  if (loading) return <p>Loading todo details...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!todo) return <p>No todo found.</p>;

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Todo Details</h2>
      <p><strong>ID:</strong> {todo.id}</p>
      <p><strong>Title:</strong> {todo.title}</p>
      {/* CORRECTED: The API and our type use 'completed', not 'isCompleted' */}
      <p><strong>Status:</strong> {todo.completed ? 'Completed ✅' : 'Pending ⏳'}</p>
      <p><strong>User ID:</strong> {todo.userId}</p>
      
      {/* CHANGED: Use router.back() for navigation */}
      <button onClick={() => router.back()} style={{ marginTop: '1rem' }}>
        ← Back
      </button>
    </div>
  );
};

export default TodoDetail;