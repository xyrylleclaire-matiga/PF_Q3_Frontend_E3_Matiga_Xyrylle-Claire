import { useState } from 'react';
import './index.css';

// ✅ Check your .NET console output to confirm the port!
const API_BASE_URL = 'http://localhost:5031/api/todo';

function App() {
  // ADVANCED useState USE-CASE: A single, comprehensive state object.
  // Instead of 4 separate useState calls, we group all related state here.
  // This mirrors how Redux stores or class component this.setState works.
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTaskInput: '',
  });

  // Helper to partially update state — spreads previous state, applies new updates only.
  // This prevents us from accidentally wiping out unrelated state fields.
  const updateState = (updates) => {
    setState((prevState) => ({ ...prevState, ...updates }));
  };

  // ── 1. READ ──────────────────────────────────────────────────────────────
  // Manual fetch triggered by button click — no useEffect!
  // This makes the User Action → State Change link explicit and traceable.
  const loadTodos = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos.');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // ── 2. CREATE ─────────────────────────────────────────────────────────────
  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTaskInput.trim()) return;
    updateState({ isLoading: true, error: null });
    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false };
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo),
      });
      if (!response.ok) throw new Error('Failed to create todo.');
      const createdTodo = await response.json();
      // Optimistic local state update — no need to re-fetch the whole list!
      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        isLoading: false,
      });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // ── 3. UPDATE (Toggle Completion) ─────────────────────────────────────────
  const toggleCompletion = async (todo) => {
    updateState({ isLoading: true, error: null });
    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };
      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo),
      });
      if (!response.ok) throw new Error('Failed to update todo.');
      // Map over todos, replace the updated one by ID
      const updatedTodos = state.todos.map((t) =>
        t.id === todo.id ? updatedTodo : t
      );
      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // ── 4. DELETE (Final Challenge) ───────────────────────────────────────────
  const deleteTodo = async (id) => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete todo.');
      // Filter out the deleted todo from local state
      const filteredTodos = state.todos.filter((t) => t.id !== id);
      updateState({ todos: filteredTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // ── Computed stats for the stats bar ─────────────────────────────────────
  const completedCount = state.todos.filter((t) => t.isCompleted).length;
  const totalCount = state.todos.length;

  return (
    <div className="page">
      <div className="container">
        {/* ── Header ── */}
        <div className="header">
          <div className="header-icon">✓</div>
          <h1 className="header-title">Advanced State Todo</h1>
          <p className="header-subtitle">Powered by React + .NET Core API</p>
        </div>

        {/* ── Load Button ── */}
        <button
          id="btn-load"
          className={`btn btn-primary btn-load ${state.isLoading ? 'loading' : ''}`}
          onClick={loadTodos}
          disabled={state.isLoading}
        >
          {state.isLoading ? (
            <>
              <span className="spinner" />
              Loading…
            </>
          ) : (
            <>
              <span className="btn-icon">⟳</span>
              Load Data from API
            </>
          )}
        </button>

        {/* ── Error Banner ── */}
        {state.error && (
          <div className="error-banner" role="alert">
            <span className="error-icon">⚠</span>
            {state.error}
          </div>
        )}

        {/* ── Add Todo Form ── */}
        <form className="add-form" onSubmit={addTodo}>
          <input
            id="input-new-task"
            className="add-input"
            type="text"
            placeholder="What needs to be done?"
            value={state.newTaskInput}
            onChange={(e) => updateState({ newTaskInput: e.target.value })}
            disabled={state.isLoading}
          />
          <button
            id="btn-add"
            className="btn btn-accent"
            type="submit"
            disabled={state.isLoading || !state.newTaskInput.trim()}
          >
            Add
          </button>
        </form>

        {/* ── Stats Bar ── */}
        {totalCount > 0 && (
          <div className="stats-bar">
            <span>{totalCount} task{totalCount !== 1 ? 's' : ''} total</span>
            <span className="stats-dot">•</span>
            <span>{completedCount} completed</span>
            <span className="stats-dot">•</span>
            <span>{totalCount - completedCount} remaining</span>
          </div>
        )}

        {/* ── Todo List ── */}
        <ul className="todo-list">
          {state.todos.length === 0 && !state.isLoading && (
            <li className="empty-state">
              <span className="empty-icon">📋</span>
              <p>No tasks loaded yet.</p>
              <p className="empty-hint">Click &quot;Load Data from API&quot; to begin.</p>
            </li>
          )}
          {state.todos.map((todo) => (
            <li
              key={todo.id}
              className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}
            >
              <input
                type="checkbox"
                className="todo-checkbox"
                checked={todo.isCompleted}
                onChange={() => toggleCompletion(todo)}
                disabled={state.isLoading}
                id={`todo-${todo.id}`}
              />
              <label
                className="todo-label"
                htmlFor={`todo-${todo.id}`}
              >
                {todo.task}
              </label>
              <button
                className="btn btn-delete"
                onClick={() => deleteTodo(todo.id)}
                disabled={state.isLoading}
                title="Delete task"
                aria-label={`Delete ${todo.task}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
