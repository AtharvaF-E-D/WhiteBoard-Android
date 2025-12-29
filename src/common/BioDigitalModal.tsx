import React, { useState, useEffect } from 'react';

interface BioDigitalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BioDigitalModal: React.FC<BioDigitalModalProps> = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Reset loading state when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setError(null);
      setRetryCount(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleIframeLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setError('Failed to load anatomy viewer. This might be due to API authentication requirements.');
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setRetryCount(prev => prev + 1);
    
    // Force iframe refresh by changing the key
    const iframe = document.querySelector('iframe[title="BioDigital Human Anatomy Viewer"]') as HTMLIFrameElement;
    if (iframe) {
      const currentSrc = iframe.src;
      iframe.src = '';
      setTimeout(() => {
        iframe.src = currentSrc;
      }, 100);
    }
  };

  // Alternative anatomy viewer URL with basic parameters (no authentication required)
const anatomyUrl = `https://www.z-anatomy.com/`;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <div className="bg-white rounded-lg w-11/12 h-5/6 flex flex-col overflow-hidden shadow-2xl">
        <div className="flex justify-between items-center p-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-xl font-semibold text-gray-800">Human Anatomy Viewer</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl bg-gray-200 hover:bg-gray-300 rounded-full w-8 h-8 flex items-center justify-center transition-colors duration-200"
            aria-label="Close anatomy viewer"
          >
            ×
          </button>
        </div>
        
        <div className="relative flex-1">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-3"></div>
                <p className="text-gray-600">Loading anatomy viewer...</p>
                {retryCount > 0 && (
                  <p className="text-sm text-gray-500 mt-2">Attempt {retryCount + 1}</p>
                )}
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="text-center p-6 max-w-md">
                <div className="text-red-500 text-lg mb-2">⚠️ Loading Issue</div>
                <p className="text-gray-700 mb-4">{error}</p>
                <div className="space-y-2">
                  <button 
                    onClick={handleRetry}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors mr-2"
                  >
                    Retry
                  </button>
                  <p className="text-xs text-gray-500 mt-3">
                    Note: This viewer may require a BioDigital developer account for full functionality.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <iframe 
            key={`anatomy-viewer-${retryCount}`} // Force re-render on retry
            src={anatomyUrl}
            className="w-full h-full border-0"
            allowFullScreen
            title="BioDigital Human Anatomy Viewer"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        </div>
        
        <div className="p-3 border-t bg-gradient-to-r from-blue-50 to-indigo-50 text-sm text-gray-600 text-center">
          <p>
            Powered by{' '}
            <a 
              href="https://biodigital.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-600 hover:underline font-medium"
            >
              BioDigital Human
            </a>
            {' '}• Interactive 3D anatomy models
          </p>
        </div>
      </div>
    </div>
  );
};

export default BioDigitalModal;