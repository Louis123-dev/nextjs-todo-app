import React from "react";
import Link from "next/link";
import { Todo } from "@/types";
import styles from "@/styles/TodoItem.module.css";

// Define the shape of the props object
type TodoItemProps = {
  todo: Todo;
  onToggleCompleted: (id: number) => void;
  onDelete: (id: number) => void;
};
const TodoItem = ({ todo, onToggleCompleted, onDelete }: TodoItemProps) => {
  return (
    <div className={styles.todo}>
      <div className={styles.title}>
        {/* Make the title a clickable Link */}
        <Link href={`/todos/${todo.id}`} className={styles.link}>
          {todo.title}
        </Link>
      </div>
      <div className={todo.completed ? styles.completed : ""}>
        Status: {todo.completed ? "Completed ✅" : "Pending ⏳"}
      </div>
      <button
        onClick={() => onToggleCompleted(todo.id)}
        style={{
          marginTop: "8px",
          padding: "4px 8px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        Toggle Status
      </button>
      <button
        onClick={() => onDelete(todo.id)}
        style={{
          padding: "4px 8px",
          backgroundColor: "#dc3545",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        Delete
      </button>
    </div>
  );
};

export default TodoItem;
