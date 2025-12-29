import React, { useState, useRef, useEffect } from "react";
import { IoMdClose, IoMdSave, IoMdAdd } from "react-icons/io";
import { MdInsertComment } from "react-icons/md";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveNote: (note: { title: string; content: string; date: string; type: string; id?: string }) => void;
  onInsertToWhiteboard?: (note: { title: string; content: string; date: string }) => void;
  existingNote?: { title: string; content: string; date: string; type: string; id?: string };
}

type TabType = "Summary" | "Q&A" | "Transcript";

// Note management utilities
export const NoteManager = {
  // Get all notes from localStorage
  getAllNotes: (): Array<{ title: string; content: string; date: string; type: string; id: string }> => {
    if (typeof window === 'undefined') return [];
    const notes = localStorage.getItem('savedNotes');
    return notes ? JSON.parse(notes) : [];
  },

  // Save a new note
  saveNote: (note: { title: string; content: string; date: string; type: string; id?: string }) => {
    const notes = NoteManager.getAllNotes();
    const noteWithId = {
      ...note,
      id: note.id || Date.now().toString()
    };
    
    const existingIndex = notes.findIndex(n => n.id === noteWithId.id);
    if (existingIndex >= 0) {
      notes[existingIndex] = noteWithId;
    } else {
      notes.push(noteWithId);
    }
    
    localStorage.setItem('savedNotes', JSON.stringify(notes));
    return noteWithId;
  },

  // Delete a note
  deleteNote: (id: string) => {
    const notes = NoteManager.getAllNotes();
    const filteredNotes = notes.filter(note => note.id !== id);
    localStorage.setItem('savedNotes', JSON.stringify(filteredNotes));
    return filteredNotes;
  },

  // Get note by ID
  getNoteById: (id: string) => {
    const notes = NoteManager.getAllNotes();
    return notes.find(note => note.id === id);
  },

  // Get auto-saved note
  getAutoSavedNote: () => {
    if (typeof window === 'undefined') return null;
    const autoSaved = localStorage.getItem('autoSavedNote');
    return autoSaved ? JSON.parse(autoSaved) : null;
  },

  // Clear auto-saved note
  clearAutoSavedNote: () => {
    localStorage.removeItem('autoSavedNote');
  }
};

const NoteModal = ({ isOpen, onClose, onSaveNote, onInsertToWhiteboard, existingNote }: NoteModalProps) => {
  const [activeTab, setActiveTab] = useState<TabType>("Summary");
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [selectedTime, setSelectedTime] = useState("01:00");
  const [selectedDevice, setSelectedDevice] = useState("Classroom Device");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Time options for the dropdown
  const timeOptions = Array.from({ length: 24 }, (_, i) => {
    const hour = i + 1;
    return `${hour.toString().padStart(2, '0')}:00`;
  });

  // Device options
  const deviceOptions = ["Classroom Device", "Mobile Device", "Tablet", "Laptop", "Desktop"];

  // Initialize or reset form when modal opens/closes or when existingNote changes
  useEffect(() => {
    if (isOpen) {
      if (existingNote) {
        setNoteTitle(existingNote.title);
        setNoteContent(existingNote.content);
        setSelectedTime(existingNote.date);
        setActiveTab(existingNote.type as TabType);
        setHasUnsavedChanges(false);
      } else {
        // Check for auto-saved note
        const autoSavedNote = NoteManager.getAutoSavedNote();
        if (autoSavedNote) {
          setNoteTitle(autoSavedNote.title);
          setNoteContent(autoSavedNote.content);
          setSelectedTime(autoSavedNote.date);
          setActiveTab(autoSavedNote.type as TabType);
          showToast('Auto-saved note restored!', 'info');
        } else {
          setNoteTitle("");
          setNoteContent("");
          setSelectedTime("01:00");
          setActiveTab("Summary");
          setSelectedDevice("Classroom Device");
        }
      }
      setIsEditingTitle(false);
    }
  }, [isOpen, existingNote]);

  // Auto-save functionality
  useEffect(() => {
    if (noteContent.trim() && isOpen) {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
      
      const timer = setTimeout(() => {
        handleAutoSave();
      }, 3000);
      
      setAutoSaveTimer(timer);
      
      return () => {
        if (autoSaveTimer) {
          clearTimeout(autoSaveTimer);
        }
      };
    }
  }, [noteContent, noteTitle, activeTab, isOpen]);

  // Focus title input when editing starts
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        handleSaveAndClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Detect unsaved changes
  useEffect(() => {
    if (existingNote) {
      const hasChanges = 
        noteTitle !== existingNote.title || 
        noteContent !== existingNote.content ||
        selectedTime !== existingNote.date ||
        activeTab !== existingNote.type;
      setHasUnsavedChanges(hasChanges);
    } else if (noteContent.trim() || noteTitle.trim()) {
      setHasUnsavedChanges(true);
    } else {
      setHasUnsavedChanges(false);
    }
  }, [noteTitle, noteContent, selectedTime, activeTab, existingNote]);

  const handleAutoSave = () => {
    if (noteContent.trim()) {
      const noteData = {
        title: noteTitle || generateDefaultTitle(),
        content: noteContent,
        date: selectedTime,
        type: activeTab.toLowerCase()
      };
      
      localStorage.setItem('autoSavedNote', JSON.stringify(noteData));
    }
  };

  const generateDefaultTitle = (): string => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const typeMap = {
      "Summary": "Summary",
      "Q&A": "Q&A Session",
      "Transcript": "Transcript"
    };
    return `${typeMap[activeTab]} - ${timeString}`;
  };

  const handleSaveNote = () => {
    if (noteContent.trim()) {
      const noteData = {
        title: noteTitle || generateDefaultTitle(),
        content: noteContent,
        date: selectedTime,
        type: activeTab.toLowerCase(),
        id: existingNote?.id
      };
      
      const savedNote = NoteManager.saveNote(noteData);
      onSaveNote(savedNote);
      NoteManager.clearAutoSavedNote();
      setHasUnsavedChanges(false);
      showToast(existingNote ? 'Note updated successfully!' : 'Note saved successfully!', 'success');
    } else {
      showToast('Please add some content before saving', 'error');
    }
  };

  const handleInsertToWhiteboard = () => {
    if (noteContent.trim()) {
      const noteData = {
        title: noteTitle || generateDefaultTitle(),
        content: noteContent,
        date: selectedTime
      };
      
      if (onInsertToWhiteboard) {
        onInsertToWhiteboard(noteData);
        showToast('Note inserted to whiteboard!', 'success');
      }
    } else {
      showToast('Please add some content before inserting', 'error');
    }
  };

  const handleSaveAndClose = () => {
    if (hasUnsavedChanges) {
      handleSaveNote();
    }
    onClose();
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('[data-toast]');
    existingToasts.forEach(toast => toast.remove());

    const toast = document.createElement('div');
    toast.setAttribute('data-toast', 'true');
    toast.className = `fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 text-sm transition-all duration-300 ${
      type === 'success' ? 'bg-green-500 text-white' :
      type === 'error' ? 'bg-red-500 text-white' :
      'bg-blue-500 text-white'
    }`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  };

  const handleTabChange = (tab: TabType) => {
    if (noteContent.trim()) {
      handleAutoSave();
    }
    
    setActiveTab(tab);
    setNoteContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSaveNote();
    }
    
    if (e.key === 'Escape') {
      handleSaveAndClose();
    }
  };

  const getWordCount = () => {
    return noteContent.trim() ? noteContent.split(/\s+/).length : 0;
  };

  const getCharacterCount = () => {
    return noteContent.length;
  };

  const formatPreviewContent = (content: string) => {
    if (!content) return "Start typing to see preview...";
    
    if (content.length > 150) {
      return content.substring(0, 150) + '...';
    }
    
    return content;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3">
      <div 
        ref={modalRef}
        className="bg-white rounded-xl shadow-xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
        onKeyDown={handleKeyDown}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <button
            onClick={handleSaveAndClose}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors px-2 py-1 rounded-lg hover:bg-white text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-medium">Back</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="font-medium">Auto-save: </span>
              <span className="text-green-500">● Active</span>
            </div>
            
            {hasUnsavedChanges && (
              <div className="text-xs text-orange-500 font-medium">
                ● Unsaved changes
              </div>
            )}
            
            <button
              onClick={handleSaveAndClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <IoMdClose size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Compact Tabs */}
          <div className="flex border-b border-gray-200 bg-white">
            {(["Summary", "Q&A", "Transcript"] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`flex-1 py-3 px-4 text-center font-semibold transition-colors relative text-sm ${
                  activeTab === tab
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                )}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 flex min-h-0">
            {/* Left Panel - Note Input */}
            <div className="flex-1 flex flex-col p-4 border-r border-gray-200 min-h-0">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-1 bg-gray-100 rounded-md px-2 py-1 text-xs">
                  <span className="text-gray-600">Time</span>
                  <select 
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="bg-transparent border-none focus:outline-none font-medium cursor-pointer text-xs"
                  >
                    {timeOptions.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center gap-1 bg-gray-100 rounded-md px-2 py-1 text-xs">
                  <span className="text-gray-600">Device</span>
                  <select 
                    value={selectedDevice}
                    onChange={(e) => setSelectedDevice(e.target.value)}
                    className="bg-transparent border-none focus:outline-none font-medium cursor-pointer text-xs"
                  >
                    {deviceOptions.map(device => (
                      <option key={device} value={device}>{device}</option>
                    ))}
                  </select>
                </div>

                {/* Statistics */}
                <div className="flex items-center gap-3 ml-auto text-xs text-gray-500">
                  <span>{getWordCount()} words</span>
                  <span>{getCharacterCount()} chars</span>
                </div>
              </div>

              {/* Compact Note Title */}
              <div className="mb-3">
                {isEditingTitle ? (
                  <input
                    ref={titleInputRef}
                    type="text"
                    placeholder="Enter note title..."
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    onBlur={() => setIsEditingTitle(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setIsEditingTitle(false);
                      }
                    }}
                    className="w-full text-lg font-bold p-2 border-b-2 border-blue-500 focus:outline-none bg-transparent text-sm"
                  />
                ) : (
                  <div 
                    onClick={() => setIsEditingTitle(true)}
                    className="w-full text-lg font-bold p-2 cursor-text hover:bg-gray-50 rounded transition-colors text-sm"
                  >
                    {noteTitle || "Click to add title..."}
                  </div>
                )}
              </div>

              {/* Note Content */}
              <div className="flex-1 flex flex-col min-h-0">
                <textarea
                  placeholder={`Start writing your ${activeTab.toLowerCase()}...\n\n• Use bullet points for key ideas\n• Add timestamps for important moments`}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="flex-1 w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 resize-none text-gray-700 leading-relaxed text-sm min-h-0"
                />
                
                {/* Compact Formatting Toolbar */}
                <div className="flex gap-1 mt-2 p-1 bg-gray-50 rounded text-xs">
                  <button
                    onClick={() => {
                      const text = "**bold text**";
                      setNoteContent(prev => prev + text);
                    }}
                    className="px-2 py-1 font-bold bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                    title="Bold"
                  >
                    B
                  </button>
                  <button
                    onClick={() => {
                      const text = "*italic text*";
                      setNoteContent(prev => prev + text);
                    }}
                    className="px-2 py-1 italic bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                    title="Italic"
                  >
                    I
                  </button>
                  <button
                    onClick={() => {
                      const text = "\n• ";
                      setNoteContent(prev => prev + text);
                    }}
                    className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                    title="Bullet Point"
                  >
                    •
                  </button>
                  <button
                    onClick={() => {
                      const now = new Date();
                      const timestamp = `[${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}] `;
                      setNoteContent(prev => prev + timestamp);
                    }}
                    className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors text-xs"
                    title="Add Timestamp"
                  >
                    ⏱️
                  </button>
                </div>
              </div>

              {/* Compact Action Buttons */}
              <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-200">
                <button
                  onClick={handleInsertToWhiteboard}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all shadow hover:shadow-md text-sm"
                >
                  <MdInsertComment size={16} />
                  Insert to Whiteboard
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={onClose}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-sm"
                  >
                    <IoMdClose size={14} />
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNote}
                    disabled={!noteContent.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow hover:shadow-md text-sm"
                  >
                    <IoMdSave size={14} />
                    {existingNote ? 'Update' : 'Save'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Panel - Compact Preview */}
            <div className="w-64 bg-gray-50 p-4 flex flex-col min-h-0">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm">Preview</h3>
              <div className="bg-white p-3 rounded border border-gray-200 shadow-sm flex-1 flex flex-col min-h-0">
                <h4 className="font-semibold mb-1 text-gray-800 text-sm">
                  {noteTitle || "Untitled Note"}
                </h4>
                <p className="text-xs text-gray-600 mb-2">
                  {selectedTime} • {activeTab}
                </p>
                <div className="text-xs text-gray-700 flex-1 overflow-y-auto leading-relaxed min-h-0">
                  {noteContent ? (
                    <div className="whitespace-pre-wrap">
                      {formatPreviewContent(noteContent)}
                    </div>
                  ) : (
                    <div className="text-gray-400 italic h-full flex items-center justify-center text-center">
                      Start typing to see preview...
                    </div>
                  )}
                </div>
                
                {/* Compact Preview Footer */}
                {noteContent && (
                  <div className="mt-3 pt-2 border-t border-gray-200 text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>{getWordCount()} words</span>
                      <span>{getCharacterCount()} chars</span>
                    </div>
                    <div className="mt-1 text-green-600 text-xs">
                      ✓ Auto-saved
                    </div>
                  </div>
                )}
              </div>
              
              {/* Compact Quick Tips */}
              <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                <h4 className="font-semibold text-blue-800 text-xs mb-1">Quick Tips</h4>
                <ul className="text-xs text-blue-700 space-y-0.5">
                  <li>• <kbd className="px-1 bg-white rounded text-xs">Ctrl+S</kbd> to save</li>
                  <li>• <kbd className="px-1 bg-white rounded text-xs">Esc</kbd> to close</li>
                  <li>• Auto-saves every 3s</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteModal;