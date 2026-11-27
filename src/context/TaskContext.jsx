import { createContext, useContext, useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';

const TaskCtx = createContext(null);
export const useTasks = () => useContext(TaskCtx);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/careTasks');
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const addTask = async (newTask) => {
    const res = await axiosInstance.post('/careTasks', newTask);
    setTasks((prev) => [...prev, res.data]);
    return res.data;
  };

  const updateTask = async (id, updates) => {
    const res = await axiosInstance.patch(`/careTasks/${id}`, updates);
    // ✅ Fixed: String coercion
    setTasks((prev) => prev.map((t) => (String(t.id) === String(id) ? res.data : t)));
    return res.data;
  };

  const deleteTask = async (id) => {
    try {
      await axiosInstance.delete(`/careTasks/${id}`);
      // ✅ Fixed: String coercion
      setTasks((prev) => prev.filter((t) => String(t.id) !== String(id)));
    } catch (err) {
      console.error("Error deleting task from context:", err);
      throw err;
    }
  };

  return (
    <TaskCtx.Provider value={{ tasks, loading, addTask, updateTask, deleteTask }}>
      {children}
    </TaskCtx.Provider>
  );
}