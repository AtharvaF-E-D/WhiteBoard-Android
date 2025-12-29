import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Save, PlusSquare, X } from 'lucide-react'; // Added X icon
import { SavedWhiteboard } from '../types/whiteboard';
import { getSavedWhiteboards } from '../services/whiteboardStorage';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';


// Move TabButton outside and export it
interface TabButtonProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export const TabButton: React.FC<TabButtonProps> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-6 py-3 font-semibold border-b-2 transition ${isActive
      ? 'border-blue-500 text-blue-600'
      : 'border-transparent text-gray-500 hover:text-blue-600 hover:border-blue-300'
      }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'history' | 'saved' | 'new'>('history');
  const [whiteboardName, setWhiteboardName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [savedWhiteboards, setSavedWhiteboards] = useState<SavedWhiteboard[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'saved') {
      const whiteboards = getSavedWhiteboards();
      setSavedWhiteboards(whiteboards);
    }
  }, [activeTab]);

  const handleCreateWhiteboard = () => {
    if (whiteboardName.trim()) {
      navigate('/whiteboard', {
        state: {
          name: whiteboardName.trim(),
          isNew: true
        }
      });
    }
  };

  const handleOpenWhiteboard = (whiteboard: SavedWhiteboard) => {
    navigate('/whiteboard', {
      state: {
        id: whiteboard.id,
        name: whiteboard.title,
        savedData: whiteboard.data,
        isNew: false
      }
    });
  };

  // Exit app function
  const handleExitApp = async () => {
    try {
    if (Capacitor.getPlatform() === 'android') {
      App.exitApp();
    } else {
      console.log('Exit app is only supported on Android');
    }
  } catch (error) {
    console.error('Error exiting app:', error);
  }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'history':
      case 'saved':
        return (
          <div className="w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              {activeTab === 'history' ? 'Recent Whiteboards' : 'Saved Whiteboards'}
            </h3>

            {savedWhiteboards.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                No whiteboards found. Create a new one to get started.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedWhiteboards.map((whiteboard) => (
                  <div
                    key={whiteboard.id}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer"
                    onClick={() => handleOpenWhiteboard(whiteboard)}
                  >
                    {whiteboard.thumbnail ? (
                      <img
                        src={whiteboard.thumbnail}
                        alt={whiteboard.title}
                        className="w-full h-32 object-contain bg-gray-100"
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-400">No preview</span>
                      </div>
                    )}
                    <div className="p-3">
                      <h4 className="font-medium text-gray-800 truncate">{whiteboard.title}</h4>
                      <p className="text-sm text-gray-500">
                        Last modified: {new Date(whiteboard.lastModified).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'new':
        return (
          <div className="flex flex-col items-center justify-center p-8 bg-blue-50 rounded-lg">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Create a New Whiteboard</h3>

            {!showNameInput ? (
              <>
                <p className="text-gray-600 mb-6 text-center">Start with a blank canvas and bring your ideas to life.</p>
                <button
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-md flex items-center space-x-2"
                  onClick={() => setShowNameInput(true)}
                >
                  <PlusSquare size={20} />
                  <span>Start New Whiteboard</span>
                </button>
              </>
            ) : (
              <div className="w-full max-w-md">
                <div className="mb-4">
                  <label htmlFor="whiteboard-name" className="block text-sm font-medium text-gray-700 mb-1">
                    Whiteboard Name
                  </label>
                  <input
                    type="text"
                    id="whiteboard-name"
                    value={whiteboardName}
                    onChange={(e) => setWhiteboardName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter a name for your whiteboard"
                    autoFocus
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
                    onClick={handleCreateWhiteboard}
                    disabled={!whiteboardName.trim()}
                  >
                    Create Whiteboard
                  </button>
                  <button
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-300 transition"
                    onClick={() => {
                      setShowNameInput(false);
                      setWhiteboardName('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm p-4 relative">
        <h1 className="text-2xl font-bold text-gray-800 text-center">Dashboard</h1>
        
        {/* Exit Button - Top Right Corner */}
        <button
          onClick={handleExitApp}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm"
          title="Exit Application"
        >
          <X size={18} />
          <span className="font-medium">Exit</span>
        </button>
      </header>
      <main className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center border-b border-gray-200 mb-8">
            <TabButton
              icon={<BookOpen size={18} />}
              label="History"
              isActive={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
            />
            <TabButton
              icon={<Save size={18} />}
              label="Saved"
              isActive={activeTab === 'saved'}
              onClick={() => setActiveTab('saved')}
            />
            <TabButton
              icon={<PlusSquare size={18} />}
              label="New Whiteboard"
              isActive={activeTab === 'new'}
              onClick={() => setActiveTab('new')}
            />
          </div>
          <div className="bg-white rounded-lg shadow p-8">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;