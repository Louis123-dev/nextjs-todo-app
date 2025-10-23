import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '@/lib/supabaseClient';
import { Todo } from '@/types';
import TodoItem from './TodoItem';

const TodoList = () => {

  const router = useRouter();

  const [authLoading, setAuthLoading] = useState(true);

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const todosPerPage = 10;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // New state for the input form
  const [newTodoTitle, setNewTodoTitle] = useState('');

  // --- NEW: useEffect for Authentication Check ---
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // If no user is logged in, redirect to the login page
        router.replace('/signup');
      } else {
        // User is logged in, proceed with the app
        setAuthLoading(false);
      }
    };

    checkUser();
  }, [router]);

  const fetchTodos = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1 Get the current user session
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // This shouldn't happen if auth check worked, but it's good practice
        throw new Error('User not logged in.');
      }

      // 2 Fetch todos from Supabase where the user_id matches the current user's ID
      const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id) // IMPORTANT: Filters for only the current user's todos
      .order('id', { ascending: false }); // Sorts newest first

      if (error) throw error;

      // 3. Update the state with the real data
      setTodos(data as Todo[])
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred while fetching.');
      }
    } finally { 
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch todos only if user is logged in
    if (!authLoading) {
      fetchTodos();
    }
  }, [authLoading]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Filter todos based on search and status filter
  const filteredTodos = todos.filter((todo) => {
    const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Completed' && todo.completed) ||
      (statusFilter === 'Pending' && !todo.completed);
    return matchesSearch && matchesStatus;
  });

  // Pagination logic on filtered todos
  const indexOfLastTodo = currentPage * todosPerPage;
  const indexOfFirstTodo = indexOfLastTodo - todosPerPage;
  const currentTodos = filteredTodos.slice(indexOfFirstTodo, indexOfLastTodo);

  const totalPages = Math.ceil(filteredTodos.length / todosPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };


 const handleToggleCompleted = async (id: number) => {
    // 1. Find the current status of the item locally
    const todoToUpdate = todos.find(t => t.id === id);
    if (!todoToUpdate) return;
    const newStatus = !todoToUpdate.completed;

    try {
      // 2. Update the status in the database
      const { error } = await supabase
        .from('todos')
        .update({ completed: newStatus })
        .eq('id', id); // Only update the todo with this ID

      if (error) throw error;

      // 3. Update local state for immediate UI feedback
      setTodos((prevTodos) =>
        prevTodos.map((todo) =>
          todo.id === id ? { ...todo, completed: newStatus } : todo
        )
      );
    } catch (error) {
      if (error instanceof Error) {
        alert(`Error: ${error.message}`);
      } else {
        alert('An unknown error occurred.')
      }
    }
  };
  // Handle Add Todo form submission
 const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not logged in for creation.');

      // 1. Insert the new todo into the database
      const { data: newTodoArray, error } = await supabase
        .from('todos')
        .insert({ 
          title: newTodoTitle.trim(), 
          completed: false,
          user_id: user.id // Attach the user's ID
        })
        .select(); // Ask Supabase to return the newly created item

      if (error) throw error;
      
      // 2. Update local state with the newly created todo from the database
      const newTodo = newTodoArray[0] as Todo;
      setTodos((prevTodos) => [newTodo, ...prevTodos]);

      setNewTodoTitle('');
      setCurrentPage(1);
    } catch (error) {
      if (error instanceof Error) {
        alert(`Error: ${error.message}`);
      } else {
        alert('An unknown error occurred.')
      }
    }
  };
 
  const handleDelete = async (id: number) => {
    try {
      // 1. Delete the item from the database
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // 2. Update local state
      const updatedTodos = todos.filter(todo => todo.id !== id);
      setTodos(updatedTodos);

    } catch (error) {
      if (error instanceof Error) {
        alert(`Error: ${error.message}`);
      } else {
        alert('An unknown error occurred.')
      }
    }
  };
const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login'); // Redirect to login page after signing out
  };

  // Event handlers for inputs
const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => { // <-- ADDED type
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => { // <-- ADDED type
    setStatusFilter(e.target.value);
  };
  
  const handleNewTodoChange = (e: React.ChangeEvent<HTMLInputElement>) => { // <-- ADDED type
    setNewTodoTitle(e.target.value);
  };

// Router Readiness check
   if (!router.isReady) {
    return <p style={{ textAlign: 'center', marginTop:'50px'}}>Preparing...</p>;
  }
  // --- NEW: Render loading state while checking authentication
  if (authLoading) {
    return <p style={{ textAlign: 'center', marginTop: '50px'}}>Checking authentication...</p>
  }
  // Data loading/error
  if  (loading)  return <p>Loading todos...</p>
  if (error) {
    return (
      <div
        style={{
          padding: '1rem',
          backgroundColor: '#ffe6e6',
          color: '#cc0000',
          borderRadius: '5px',
          maxWidth: '400px',
          margin: '1rem auto',
          textAlign: 'center',
        }}
      >
        <p>Error: {error}</p>
        <button
          onClick={fetchTodos}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#cc0000',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </div>
    );
  }


  return (
    <div className='todo-container'>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
      <h2>Todo List</h2>
      <button
        onClick={handleLogout}
        style={{ 
          padding: '8px 16px', 
          borderRadius: '4px', 
          border: 'none', 
          backgroundColor: '#dc3545', 
          color: 'white', 
          cursor: 'pointer' 
        }}
      >
        Logout
      </button>
    </div>
      <label htmlFor=""></label>
      {/* Add Todo form */}
      <form onSubmit={handleAddTodo} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Add new todo..."
          value={newTodoTitle}
          onChange={handleNewTodoChange}
          style={{
            padding: '8px',
            width: '300px',
            marginRight: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
          aria-label="New todo title"
        />
        <button
          type="submit"
          aria-label="Add todo"
          style={{
            padding: '8px 16px',
            borderRadius: '4px',
            border: 'none',
            backgroundColor: '#4CAF50',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          Add
        </button>
      </form>

      <div className="todo-controls">
        <label htmlFor="search" style={{ marginRight: '8px' }}>
  
        </label>
        <input
          id="search"
          type="text"
          placeholder="Search todos..."
          value={searchQuery}
          onChange={handleSearchChange}
          style={{
            padding: '8px',
            marginRight: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <label htmlFor="statusFilter" style={{ marginRight: '8px' }}>
          Filter
        </label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={handleFilterChange}
          style={{
            padding: '8px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
          aria-label="Filter todos by status"
        >
          <option value="All">All</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <ul aria-live="polite" style={{ listStyle: 'none', padding: 0 }}>
  {currentTodos.map((todo) => (
    <li
      key={todo.id}
      tabIndex={0}
      aria-checked={todo.completed}
      role="checkbox"
      style={{ marginBottom: '10px' }}
    >
      {/* Ensure you only have this ONE TodoItem component per list item */}
      <TodoItem
        todo={todo}
        onToggleCompleted={handleToggleCompleted}
        onDelete={handleDelete}
      />
    </li>
  ))}
</ul>

      <div className="todo-pagination">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          aria-label="Previous page"
          style={{ marginRight: '10px' }}
        >
          Prev
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          style={{ marginLeft: '10px' }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default TodoList;


