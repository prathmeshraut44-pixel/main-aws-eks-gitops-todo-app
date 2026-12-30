import React, { useEffect, useState } from "react";
import "./App.css";

const API_URL = "/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch tasks");

      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load tasks. Check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task
  const addTask = async () => {
    if (!userInput.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: userInput })
      });

      if (!response.ok) throw new Error("Failed to add task");

      setUserInput("");
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Unable to add task.");
    }
  };

  // Edit task
  const editTask = async (task) => {
    const title = prompt("Edit task:", task.title);

    if (title === null || !title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });

      if (!response.ok) throw new Error("Failed to edit task");

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Unable to edit task.");
    }
  };

  // Complete or undo task
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed })
      });

      if (!response.ok) throw new Error("Failed to update task");

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Unable to update task.");
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Failed to delete task");

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Unable to delete task.");
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">My ToDo Application</h1>

      <div className="input-group mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Enter a new task"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
        />
        <button className="btn btn-primary" onClick={addTask}>
          Add Task
        </button>
      </div>

      {loading ? (
        <p className="text-center">Loading tasks...</p>
      ) : (
        <ul className="list-group">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <span
                onClick={() => toggleTask(task)}
                style={{
                  cursor: "pointer",
                  textDecoration: task.completed ? "line-through" : "none"
                }}
              >
                {task.title}
              </span>

              <div>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => editTask(task)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
