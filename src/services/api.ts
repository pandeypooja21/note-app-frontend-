import axios from 'axios';
import { Note, NoteCreate, NoteUpdate } from '../types/Note';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const noteApi = {
  // Get all notes
  getAllNotes: async (): Promise<Note[]> => {
    const response = await api.get<Note[]>('/notes');
    return response.data;
  },

  // Get a specific note
  getNote: async (id: number): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}`);
    return response.data;
  },

  // Create a new note
  createNote: async (note: NoteCreate): Promise<Note> => {
    const response = await api.post<Note>('/notes', note);
    return response.data;
  },

  // Update an existing note
  updateNote: async (id: number, note: NoteUpdate): Promise<Note> => {
    const response = await api.put<Note>(`/notes/${id}`, note);
    return response.data;
  },

  // Delete a note
  deleteNote: async (id: number): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },
};

export default api;
