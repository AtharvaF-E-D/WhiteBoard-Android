import React, { useRef, useState, useEffect } from "react";
import ReactDOM from "react-dom";
import { IoMdClose } from "react-icons/io";
import NoteModal, { NoteManager } from "./NoteModal";

interface RecordModalProps {
  isModalOpen: boolean;
  handleNewNote: () => void;
  handleOldNote: () => void;
  onSaveVideo: (videoUrl: string) => void;
  onClose: () => void;
  onSaveNote: (note: { title: string; content: string; date: string }) => void;
}

interface ScreenSource {
  id: string;
  name: string;
  thumbnail: string;
}

interface SavedRecording {
  name: string;
  path: string;
  size: number;
  created: number;
}

declare global {
  interface Window {
    electronAPI?: {
      getScreenSources: () => Promise<ScreenSource[]>;
      saveVideo: (videoBuffer: ArrayBuffer, filename?: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
      openFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;
      getSavedRecordings: () => Promise<SavedRecording[]>;
      deleteRecording: (filePath: string) => Promise<{ success: boolean; error?: string }>;
      openWindowsGameBar: () => Promise<{ success: boolean; error?: string }>;
      openApplication: (appPath: string, args?: string[]) => Promise<{ success: boolean; error?: string }>;
      exitApp: () => Promise<void>;
      platform: string;
      isElectron: boolean;
    };
    isElectron?: boolean;
  }
}

const RecordModal = ({ isModalOpen, handleNewNote, onSaveVideo, onClose, onSaveNote }: RecordModalProps) => {
  const [recording, setRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [showTimer, setShowTimer] = useState(false);
  const [screenSources, setScreenSources] = useState<ScreenSource[]>([]);
  const [selectedSource, setSelectedSource] = useState<ScreenSource | null>(null);
  const [showSourceSelection, setShowSourceSelection] = useState(false);
  const [savedRecordings, setSavedRecordings] = useState<SavedRecording[]>([]);
  const [isElectron, setIsElectron] = useState(false);
  const [useGameBar, setUseGameBar] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isOldNotesModalOpen, setIsOldNotesModalOpen] = useState(false);
  const [oldNotes, setOldNotes] = useState<any[]>([]);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [noteModalMode, setNoteModalMode] = useState<'create' | 'edit'>('create'); // New state to track mode

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const recordedChunks = useRef<Blob[]>([]);

  // Draggable timer state
  const [timerPos, setTimerPos] = useState({ top: 10, right: 10 });
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    setIsElectron(!!window.isElectron && !!window.electronAPI);
  }, []);

  useEffect(() => {
    if (isModalOpen && isElectron && !useGameBar) {
      loadScreenSources();
      loadSavedRecordings();
    }
  }, [isModalOpen, isElectron, useGameBar]);

  // Load old notes when modal opens
  useEffect(() => {
    if (isModalOpen) {
      loadOldNotes();
    }
  }, [isModalOpen]);

  const loadScreenSources = async () => {
    if (!window.electronAPI) return;
    try {
      const sources = await window.electronAPI.getScreenSources();
      setScreenSources(sources);
      if (sources.length > 0) {
        setSelectedSource(sources[0]);
      }
    } catch (error) {
      console.error('Failed to load screen sources:', error);
    }
  };

  const loadSavedRecordings = async () => {
    if (!window.electronAPI) return;
    try {
      const recordings = await window.electronAPI.getSavedRecordings();
      setSavedRecordings(recordings);
    } catch (error) {
      console.error('Failed to load saved recordings:', error);
    }
  };

  const loadOldNotes = () => {
    const notes = NoteManager.getAllNotes();
    setOldNotes(notes);
  };

  // Mouse and touch event handlers for dragging timer
  const handleDragStart = (clientX: number, clientY: number, element: HTMLElement) => {
    setDragging(true);
    const timerRect = element.getBoundingClientRect();
    dragOffset.current = {
      x: clientX - timerRect.right,
      y: clientY - timerRect.top,
    };
    document.body.style.userSelect = 'none';
    document.body.style.touchAction = 'none';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleDragStart(e.clientX, e.clientY, e.currentTarget);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleDragStart(touch.clientX, touch.clientY, e.currentTarget);
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!dragging) return;
    const newRight = window.innerWidth - clientX - dragOffset.current.x;
    const newTop = clientY - dragOffset.current.y;
    setTimerPos({
      top: Math.max(0, Math.min(window.innerHeight - 40, newTop)),
      right: Math.max(0, Math.min(window.innerWidth - 100, newRight)),
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    handleDragMove(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!dragging) return;
    e.preventDefault();
    const touch = e.touches[0];
    handleDragMove(touch.clientX, touch.clientY);
  };

  const handleDragEnd = () => {
    setDragging(false);
    document.body.style.userSelect = '';
    document.body.style.touchAction = '';
  };

  const handleMouseUp = () => {
    handleDragEnd();
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [dragging]);

  // Open Windows Game Bar
  const openWindowsGameBar = async () => {
    if (window.electronAPI?.openWindowsGameBar) {
      await window.electronAPI.openWindowsGameBar();
    } else {
      // Fallback: Show instructions
      alert('Press Win + G to open Windows Game Bar for screen recording.');
    }
    onClose();
  };

  // Start recording with proper Electron constraints
  const startRecording = async () => {
    try {
      let stream: MediaStream;

      if (isElectron && selectedSource) {
        // CORRECT Electron desktop capture constraints
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            // @ts-ignore - Electron specific properties
            mandatory: {
              chromeMediaSource: 'desktop',
              chromeMediaSourceId: selectedSource.id
            }
          } as MediaTrackConstraints
        });
      } else {
        // Browser fallback
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
      }

      recordedChunks.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunks.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(recordedChunks.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setMediaUrl(url);
        setShowTimer(false);
        setTimer(0);

        // Auto-save in Electron
        if (isElectron && window.electronAPI) {
          try {
            const arrayBuffer = await blob.arrayBuffer();
            const result = await window.electronAPI.saveVideo(arrayBuffer);
            if (result.success) {
              loadSavedRecordings();
            }
          } catch (error) {
            console.error('Error saving video:', error);
          }
        }
      };

      mediaRecorder.start();
      setRecording(true);
      setShowTimer(true);
      setTimer(0);

      timerIntervalRef.current = window.setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);

      // Stop recording when stream ends
      stream.getVideoTracks()[0].addEventListener("ended", () => {
        stopRecording();
      });

    } catch (error) {
      console.error('Screen recording failed:', error);
      // If we're on Windows and Electron, switch to Game Bar
      if (isElectron && window.electronAPI?.platform === 'win32') {
        setUseGameBar(true);
      } else {
        alert("Screen recording failed. Please check permissions.");
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
  };

  const downloadVideo = () => {
    if (mediaUrl) {
      const a = document.createElement("a");
      a.href = mediaUrl;
      a.download = "recording.webm";
      a.click();
      onSaveVideo(mediaUrl);
      setMediaUrl(null);
    }
  };

  const openSavedRecording = async (filePath: string) => {
    if (window.electronAPI) {
      await window.electronAPI.openFile(filePath);
    }
  };

  const deleteSavedRecording = async (filePath: string) => {
    if (window.electronAPI) {
      const result = await window.electronAPI.deleteRecording(filePath);
      if (result.success) {
        loadSavedRecordings();
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatTime = (seconds: number) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  // New functions to handle note modals
  const handleTakeNewNote = () => {
    setNoteModalMode('create');
    setSelectedNote(null); // Clear any selected note
    setIsNoteModalOpen(true);
    onClose();
  };

  const handleOldNote = () => {
    setIsOldNotesModalOpen(true);
    onClose();
  };

  const handleSaveNote = (note: { title: string; content: string; date: string; type: string; id?: string }) => {
    onSaveNote(note);
    setIsNoteModalOpen(false);
    setSelectedNote(null); // Clear selected note after saving
    loadOldNotes(); // Refresh the old notes list
  };

  const handleCloseNoteModal = () => {
    setIsNoteModalOpen(false);
    setSelectedNote(null); // Clear selected note when closing
  };

  const handleCloseOldNotesModal = () => {
    setIsOldNotesModalOpen(false);
  };

  const handleEditNote = (note: any) => {
    setNoteModalMode('edit');
    setSelectedNote(note);
    setIsOldNotesModalOpen(false);
    setIsNoteModalOpen(true);
  };

  const handleDeleteNote = (noteId: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      NoteManager.deleteNote(noteId);
      loadOldNotes();
      if (selectedNote && selectedNote.id === noteId) {
        setSelectedNote(null);
      }
    }
  };

  // Create New Note button in Old Notes Modal
  const handleCreateNewFromOldNotes = () => {
    setNoteModalMode('create');
    setSelectedNote(null);
    setIsOldNotesModalOpen(false);
    setIsNoteModalOpen(true);
  };

  // Old Notes Modal Component
  const OldNotesModal = () => {
    if (!isOldNotesModalOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl h-[80vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Saved Notes</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCreateNewFromOldNotes}
                className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors text-sm"
              >
                <span>+ New Note</span>
              </button>
              <button
                onClick={handleCloseOldNotesModal}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <IoMdClose size={20} className="text-gray-500" />
              </button>
            </div>
          </div>

          {/* Notes List */}
          <div className="flex-1 overflow-y-auto p-4">
            {oldNotes.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p className="text-lg mb-2">No saved notes yet.</p>
                <p className="text-sm mb-4">Create your first note to get started</p>
                <button
                  onClick={handleCreateNewFromOldNotes}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                >
                  Create New Note
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                {oldNotes.map((note) => (
                  <div
                    key={note.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-800 text-lg">{note.title}</h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditNote(note)}
                          className="text-blue-500 hover:text-blue-700 text-sm px-3 py-1 rounded hover:bg-blue-50 border border-blue-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="text-red-500 hover:text-red-700 text-sm px-3 py-1 rounded hover:bg-red-50 border border-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                      <span>Time: {note.date}</span>
                      <span>Type: {note.type}</span>
                      <span>Words: {note.content.split(/\s+/).length}</span>
                      <span>Created: {new Date(parseInt(note.id)).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {note.content.length > 200 ? note.content.substring(0, 200) + '...' : note.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center p-4 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              {oldNotes.length} note{oldNotes.length !== 1 ? 's' : ''} saved
            </div>
            <button
              onClick={handleCloseOldNotesModal}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Timer overlay
  const timerOverlay = showTimer ? ReactDOM.createPortal(
    <div
      style={{
        position: "fixed",
        top: timerPos.top,
        right: timerPos.right,
        background: "linear-gradient(90deg, #ff416c 0%, #ff4b2b 100%)",
        color: "#fff",
        padding: "8px 12px",
        borderRadius: "10px",
        fontSize: "1rem",
        zIndex: 9999,
        cursor: dragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        boxShadow: '0 4px 24px 0 rgba(255, 65, 108, 0.25)',
        fontWeight: 700,
        letterSpacing: '0.05em',
        textShadow: '0 0 8px #ff416c, 0 0 2px #fff',
        touchAction: 'none',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      🔴 {formatTime(timer)}
    </div>,
    document.body
  ) : null;

  return (
    <>
      {isModalOpen && (
        <div className="absolute bottom-20 left-[28%] -translate-x-1/2 bg-gray-800 rounded-lg shadow-xl p-2 min-w-[240px] flex flex-col gap-3 border border-gray-200 z-30">
          <button
            className="absolute -top-2 -right-2 bg-gray-800 rounded-full p-1 shadow-md text-gray-400 hover:text-white"
            onClick={onClose}
          >
            <IoMdClose size={15} />
          </button>

          {/* Simplified main options matching the image */}
          <div className="grid grid-cols-1 gap-2">
            <button
              className={`w-full py-2 px-3 rounded text-left font-medium hover:bg-gray-50 transition text-sm ${recording ? 'bg-red-900 text-white hover:text-gray-900' : 'text-white hover:text-gray-900 hover:bg-gray-300'
                }`}
              onClick={recording ? stopRecording : startRecording}
              disabled={isElectron && !selectedSource && !useGameBar}
            >
              {recording ? "⏹️ Stop Recording" : "🔴 Screen Recording"}
            </button>

            <button
              className="py-2 px-3 rounded text-left font-medium transition text-sm text-white hover:text-gray-900 hover:bg-gray-300"
              onClick={handleTakeNewNote}
            >
              📝 Take New Note
            </button>

            <button
              className="py-2 px-3 rounded text-left font-medium transition text-sm text-white hover:text-gray-900 hover:bg-gray-300"
              onClick={handleOldNote}
            >
              📋 Old Notes ({oldNotes.length})
            </button>
          </div>

          {/* Hidden advanced options that appear when relevant */}
          {isElectron && window.electronAPI?.platform === 'win32' && (
            <div className="mt-2 p-2 bg-gray-50 rounded border border-gray-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium">Recording Method</span>
                <button
                  onClick={() => setUseGameBar(!useGameBar)}
                  className="text-xs px-2 py-0.5 bg-gray-100 hover:bg-gray-200 rounded"
                >
                  {useGameBar ? 'Native' : 'Game Bar'}
                </button>
              </div>
            </div>
          )}

          {isElectron && !useGameBar && screenSources.length > 0 && !selectedSource && (
            <div className="text-xs text-red-500 mt-1">Please select a screen source first</div>
          )}

          {showSourceSelection && (
            <div className="mt-1 border rounded-md max-h-40 overflow-y-auto">
              {screenSources.map((source) => (
                <button
                  key={source.id}
                  onClick={() => {
                    setSelectedSource(source);
                    setShowSourceSelection(false);
                  }}
                  className="w-full p-2 flex items-center gap-2 hover:bg-gray-100 border-b last:border-b-0 text-sm"
                >
                  <img
                    src={source.thumbnail}
                    alt={source.name}
                    className="w-6 h-6 rounded object-cover"
                  />
                  <span className="truncate">{source.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Keep the download option for browser */}
          {!isElectron && mediaUrl && (
            <button
              onClick={downloadVideo}
              className="bg-green-500 text-white py-2 px-3 rounded w-full hover:bg-green-600 transition text-sm mt-2"
            >
              💾 Download Video
            </button>
          )}

          {/* Keep saved recordings list */}
          {isElectron && !useGameBar && savedRecordings.length > 0 && (
            <div className="mt-2 border-t pt-2">
              <h4 className="font-medium text-xs mb-1 text-gray-700">Saved Recordings</h4>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {savedRecordings.slice(0, 3).map((recording) => (
                  <div key={recording.path} className="flex items-center justify-between p-1 border rounded hover:bg-gray-50 text-xs">
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{recording.name}</p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => openSavedRecording(recording.path)}
                        className="text-blue-500 px-1 py-0.5 rounded hover:bg-blue-50"
                      >
                        ▶
                      </button>
                      <button
                        onClick={() => deleteSavedRecording(recording.path)}
                        className="text-red-500 px-1 py-0.5 rounded hover:bg-red-50"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Note Modal for new/edit notes */}
      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={handleCloseNoteModal}
        onSaveNote={handleSaveNote}
        existingNote={noteModalMode === 'edit' ? selectedNote : undefined} // Only pass note in edit mode
      />

      {/* Old Notes Modal */}
      <OldNotesModal />

      {timerOverlay}
    </>
  );
};

export default RecordModal;