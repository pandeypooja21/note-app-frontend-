import React, { useState, useEffect } from 'react';
import { Note, NoteCreate, NoteUpdate } from './types/Note';
import { noteApi } from './services/api';
import NoteCard from './components/NoteCard';
import NoteForm from './components/NoteForm';
import './App.css';

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load notes on component mount
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedNotes = await noteApi.getAllNotes();
      setNotes(fetchedNotes.sort((a, b) => 
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      ));
    } catch (error) {
      console.error('Error loading notes:', error);
      setError('Failed to load notes. Please check if the backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNote = async (noteData: NoteCreate) => {
    try {
      const newNote = await noteApi.createNote(noteData);
      setNotes(prev => [newNote, ...prev]);
    } catch (error) {
      console.error('Error creating note:', error);
      throw error;
    }
  };

  const handleUpdateNote = async (noteData: NoteCreate) => {
    if (!editingNote) return;
    
    try {
      const updatedNote = await noteApi.updateNote(editingNote.id, noteData as NoteUpdate);
      setNotes(prev => prev.map(note => 
        note.id === updatedNote.id ? updatedNote : note
      ));
      setEditingNote(null);
    } catch (error) {
      console.error('Error updating note:', error);
      throw error;
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      await noteApi.deleteNote(id);
      setNotes(prev => prev.filter(note => note.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note. Please try again.');
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingNote(null);
  };

  const handleSubmitForm = editingNote ? handleUpdateNote : handleCreateNote;

  return (
    <div className="App">
      <header className="app-header">
        <h1>📝 My Notes</h1>
        <button 
          className="add-note-btn"
          onClick={() => setIsFormOpen(true)}
        >
          + Add Note
        </button>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="loading">
            Loading notes...
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <h2>No notes yet</h2>
            <p>Create your first note to get started!</p>
            <button 
              className="add-note-btn primary"
              onClick={() => setIsFormOpen(true)}
            >
              Create First Note
            </button>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                onEdit={handleEditNote}
                onDelete={handleDeleteNote}
              />
            ))}
          </div>
        )}
      </main>

      <NoteForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
        editingNote={editingNote}
      />
    </div>
  );
}

export default App;
