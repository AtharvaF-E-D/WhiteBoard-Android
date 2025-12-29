import React, { useState, useEffect, useRef } from 'react';
import KonvaWhiteboard from '../components/Canvas';
import { MediaElement } from '../components/MediaElement';
import { TextInput } from '../components/TextInput';
import {
  WhiteboardState,
  MediaElement as MediaElementType,
  Point,
} from '../types/whiteboard';
import { useWhiteboardState } from '../hooks/useWhiteboardState';
import { useDraggedFile } from '../common/DraggedFileProvider';
import {
  BackgroundLineStyle,
  ScaleObject,
  ScaleType,
  TextObject,
  QuizData,
} from '../types/types';
import MainToolbar from '../components/Toolbar/MainToolbar';
import SummaryPanel from '../components/Panels/SummaryPanel';
import QuizPanel from '../components/Panels/QuizPanel';
import Spinner from '../common/Spinner';
import { CreateOcr } from '../utils/api/whiteboard-api/ocr';
import LessonPanel from '../components/Panels/LessonPanel';
import KeyConceptPanel from '../components/Panels/KeyConceptPanel';
import { useNavigate } from 'react-router-dom';
import {
  saveWhiteboard,
  getSavedWhiteboards,
  updateWhiteboard,
} from '../services/whiteboardStorage';
import { generateThumbnail } from '../utils/thumbnail';
import { useLocation } from 'react-router-dom';
import CurtainRevealBox from '../components/CurtainRevealBox';

const initialState: WhiteboardState = {
  tool: 'pen',
  color: '#000000',
  brushSize: 5,
  paths: [],
  shapes: [],
  textElements: [],
  mediaElements: [],
  isDrawing: false,
  selectedElements: [],
};

export const Whiteboard: React.FC = () => {
  const {
    tool,
    setTool,
    brushSize,
    setBrushSize,
    color,
    setColor,
    lines,
    setLines,
    texts,
    setTexts,
    shapes,
    setShapes,
    arrows,
    setArrows,
    images,
    setImages,
    scale,
    setScale,
    position,
    setPosition,
    isDrawing,
    setIsDrawing,
    undo,
    redo,
    canUndo,
    canRedo,
    clearCanvas,
    saveToHistory,
    scales,
    setScales,
    selectedScaleId,
    mediaElements,
    setMediaElements,
    setSelectedScaleId,
  } = useWhiteboardState();

  const [isDraggingFromLesson, setIsDraggingFromLesson] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processedLinesRef = useRef(new Set());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [penColor, setPenColor] = useState('#000000');

  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const location = useLocation();
  const savedData = location.state?.savedData;
  const whiteboardName = location.state?.name || 'Untitled Whiteboard';
  const whiteboardId = location.state?.id;
  const isNew = location.state?.isNew;

  const [state, setState] = useState<WhiteboardState>(() => {
    if (savedData) {
      return {
        ...initialState,
        ...savedData,
        mediaElements: savedData.mediaElements || initialState.mediaElements,
        paths: savedData.paths || initialState.paths,
        textElements: savedData.textElements || initialState.textElements,
        selectedElements:
          savedData.selectedElements || initialState.selectedElements,
      };
    }
    return initialState;
  });

  // Monitor state changes
  useEffect(() => {
    console.log(
      'State updated - mediaElements count:',
      state.mediaElements.length,
    );
  }, [state.mediaElements]);

  const [showTextInput, setShowTextInput] = useState(false);
  const [textInputPosition] = useState<Point>({ x: 0, y: 0 });
  const [dragOver, setDragOver] = useState(false);

  // Add state for all whiteboard elements
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [backgroundLineStyle, setBackgroundLineStyle] =
    useState<BackgroundLineStyle>('horizontal');
  const [isSpotlightActive, setIsSpotlightActive] = useState(false);
  const [spotlightPosition, setSpotlightPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const spotlightRadius = 220;
  const [isToolbarModalOpen, setIsToolbarModalOpen] = useState(false);
  const [selectedText, setSelectedText] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Enhanced touch drag state
  const [touchDragData, setTouchDragData] = useState<{
    active: boolean;
    elementId?: string;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    originalPosition: Point;
  } | null>(null);

  const { getDraggedFile } = useDraggedFile();

  const [latestCircleId, setLatestCircleId] = useState<string | null>(null);
  const [circleData, setCircleData] = useState<boolean>(false);

  const [loader, setLoader] = useState(false);
  const [visiblePanel, setVisiblePanel] = useState<
    'summary' | 'quiz' | 'lesson' | 'keyConcept' | null
  >(null);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [quizeData, setQuizeData] = useState<any>(null);
  const [lessonData, setLessonData] = useState<any>(null);
  const [keyConceptData, setKeyConceptData] = useState<any>(null);
  const [visibleAnswers, setVisibleAnswers] = useState<Record<number, boolean>>(
    {},
  );

  const [isCurtainOpen, setIsCurtainOpen] = useState(true);

  const handleSummarize = (data: any) => {
    setSummaryData(data);
  };

  const handleQuiz = (data: QuizData) => {
    setQuizeData(data);
  };

  const handleKeyConcept = (data: any) => {
    setKeyConceptData(data);
  };

  const handleGenerateLesson = (data: any) => {
    setLessonData(data);
  };

  const handleloader = (val: boolean) => {
    setLoader(val);
  };

  const handlePanel = (data: any) => {
    setVisiblePanel(data);
  };

  const handleBackgroundColorChange = (color: string) => {
    setBackgroundColor(color);
    if (backgroundImage) {
      setBackgroundImage(null);
    }
  };

  const handlePenColorChange = (color: string) => {
    setPenColor(color);
    setColor(color); // Update the main color state that's used for drawing
  };

  const handleBackgroundImageChange = (imageData: string | null) => {
    setBackgroundImage(imageData);
    if (imageData) {
      setBackgroundColor('#ffffff');
    }
  };

  const handleToggleSpotlight = () => {
    setIsSpotlightActive((prev) => !prev);
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      // Save current page state before switching
      const savedPages = JSON.parse(
        localStorage.getItem('whiteboardPages') || '{}',
      );
      savedPages[`page_${currentPage}`] = {
        tool,
        brushSize,
        color,
        lines,
        texts,
        shapes,
        arrows,
        images,
        scale,
        position,
        mediaElements,
        backgroundImage,
        backgroundColor,
        backgroundLineStyle,
      };
      localStorage.setItem('whiteboardPages', JSON.stringify(savedPages));

      // Load the new page state
      const pageToLoad = savedPages[`page_${page}`];
      if (pageToLoad) {
        setTool(pageToLoad.tool || 'pen');
        setBrushSize(pageToLoad.brushSize || 5);
        setColor(pageToLoad.color || '#000000');
        setLines(pageToLoad.lines || []);
        setTexts(pageToLoad.texts || []);
        setShapes(pageToLoad.shapes || []);
        setArrows(pageToLoad.arrows || []);
        setImages(pageToLoad.images || []);
        setScale(pageToLoad.scale || 1);
        setPosition(pageToLoad.position || { x: 0, y: 0 });
        setMediaElements(pageToLoad.mediaElements || []);
        setBackgroundImage(pageToLoad.backgroundImage || null);
        setBackgroundColor(pageToLoad.backgroundColor || '#ffffff');
        setBackgroundLineStyle(pageToLoad.backgroundLineStyle || 'horizontal');
      } else {
        // If no saved state for this page, initialize with defaults
        setLines([]);
        setTexts([]);
        setShapes([]);
        setArrows([]);
        setImages([]);
        setMediaElements([]);
        setBackgroundImage(null);
        setBackgroundColor('#ffffff');
        setBackgroundLineStyle('horizontal');
      }

      setCurrentPage(page);
      console.log(`Switched to page ${page}`);
    }
  };

  const handleAddPage = () => {
    // Save current page state
    const currentPageState = {
      tool,
      brushSize,
      color,
      lines,
      texts,
      shapes,
      arrows,
      images,
      scale,
      position,
      mediaElements,
      backgroundImage,
      backgroundColor,
      backgroundLineStyle,
    };

    // Save to local storage or state management
    const savedPages = JSON.parse(
      localStorage.getItem('whiteboardPages') || '{}',
    );
    savedPages[`page_${currentPage}`] = currentPageState;
    localStorage.setItem('whiteboardPages', JSON.stringify(savedPages));

    // Add new page
    setTotalPages((prev) => {
      const newTotal = prev + 1;
      setCurrentPage(newTotal);

      // Reset canvas state for new page
      setLines([]);
      setTexts([]);
      setShapes([]);
      setArrows([]);
      setImages([]);
      setMediaElements([]);
      setBackgroundImage(null);
      setBackgroundColor('#ffffff');
      setBackgroundLineStyle('horizontal');

      console.log(`Added new page. Total pages: ${newTotal}`);
      return newTotal;
    });
  };

  const handleSpotlightMove = (
 event: React.TouchEvent | React.MouseEvent
  ) => {
    if (!isSpotlightActive || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    // TOUCH EVENT
    if ('touches' in event) {
      if (event.touches.length === 0) return; // Prevent crash
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    }
    // MOUSE EVENT
    else {
      clientX = event.clientX;
      clientY = event.clientY;
    }

    setSpotlightPosition({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  const handleSpotlightLeave = () => {
    setSpotlightPosition(null);
  };

  useEffect(() => {
    if (!isSpotlightActive) {
      setSpotlightPosition(null);
    }
  }, [isSpotlightActive]);

  useEffect(() => {
    if (isToolbarModalOpen && isSpotlightActive) {
      setIsSpotlightActive(false);
    }
  }, [isToolbarModalOpen, isSpotlightActive]);

  const handleSave = () => {
    handleSaveWhiteboard(whiteboardName);
  };

  const handleLeaveClick = () => {
    setShowLeaveConfirm(true);
  };

  useEffect(() => {
    const findCanvas = () => {
      // Try to find the Konva canvas
      const konvaContainer = document.querySelector('.konva-container');
      const canvases = document.querySelectorAll('canvas');

      for (const canvas of canvases) {
        // Look for the main drawing canvas (usually the one with higher dimensions)
        if (canvas.width > 100 || canvas.height > 100) {
          canvasRef.current = canvas as HTMLCanvasElement;
          setIsCanvasReady(true);
          console.log(
            'Canvas reference set with dimensions:',
            canvas.width,
            'x',
            canvas.height,
          );
          return;
        }
      }

      // If no suitable canvas found, try again later
      if (!canvasRef.current) {
        console.log('No suitable canvas found, will try again');
        setTimeout(findCanvas, 500);
      }
    };

    // Initial try
    findCanvas();

    // Also try when the component is fully mounted
    const timer = setTimeout(findCanvas, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleStageRendered = () => {
      const canvases = document.querySelectorAll('canvas');
      for (const canvas of canvases) {
        if (canvas.width > 0 && canvas.height > 0) {
          canvasRef.current = canvas as HTMLCanvasElement;
          setIsCanvasReady(true);
          console.log(
            'Canvas ready after stage render:',
            canvas.width,
            'x',
            canvas.height,
          );
          break;
        }
      }
    };

    // You might need to adjust this event listener based on how Konva works in your app
    window.addEventListener('konva-rendered', handleStageRendered);

    return () => {
      window.removeEventListener('konva-rendered', handleStageRendered);
    };
  }, []);

  const handleSaveWhiteboard = async (
    title: string,
    retryCount = 0,
  ): Promise<boolean> => {
    try {
      setIsSaving(true);
      // Wait a bit to ensure canvas is rendered
      await new Promise((resolve) => setTimeout(resolve, 300));

      let canvas = canvasRef.current;

      // If canvas is not ready, try to find it
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        console.log('Canvas not ready, attempting to find it...');
        const canvases = document.querySelectorAll('canvas');

        for (const canvasEl of canvases) {
          if (canvasEl.width > 0 && canvasEl.height > 0) {
            canvas = canvasEl as HTMLCanvasElement;
            canvasRef.current = canvas;
            console.log(
              'Found canvas with dimensions:',
              canvas.width,
              'x',
              canvas.height,
            );
            break;
          }
        }
      }

      // If still not ready and we haven't exceeded retry count, try again
      if (
        (!canvas || canvas.width === 0 || canvas.height === 0) &&
        retryCount < 3
      ) {
        console.log(`Retrying save (attempt ${retryCount + 1}/3)...`);
        return handleSaveWhiteboard(title, retryCount + 1);
      }

      // If canvas is still not ready after retries, use fallback
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        console.warn(
          'Canvas still not ready after retries, using fallback thumbnail',
        );
      }

      console.log('Generating thumbnail from canvas:', canvas);
      const thumbnail = canvas ? generateThumbnail(canvas) : '';

      // Prepare whiteboard data
      const whiteboardData = {
        id: whiteboardId || Date.now().toString(),
        title,
        thumbnail,
        data: {
          tool,
          brushSize,
          color,
          lines,
          texts,
          shapes: shapes.map((shape: any) => ({
            ...shape,
            startPoint: shape.startPoint ?? { x: 0, y: 0 },
            endPoint: shape.endPoint ?? { x: 0, y: 0 },
          })),
          arrows,
          images,
          scales,
          backgroundColor,
          backgroundImage,
          backgroundLineStyle,
          mediaElements: state.mediaElements,
          isDrawing: false,
          selectedElements: [],
          // Add missing properties for compatibility
          paths: [],
          textElements: [],
        },
      };

      // Use update if we have an existing ID, otherwise create new
      if (whiteboardId) {
        updateWhiteboard(whiteboardId, whiteboardData);
        console.log('Whiteboard updated with ID:', whiteboardId);
      } else {
        const id = saveWhiteboard(whiteboardData);
        console.log('Whiteboard saved with ID:', id);
      }

      setSaveSuccess(true);
      setIsSaving(false);
      return true;
    } catch (error) {
      console.error('Error saving whiteboard:', error);
      setIsSaving(false);

      // Even if thumbnail generation fails, try to save the data without it
      try {
        const whiteboardData = {
          id: whiteboardId || Date.now().toString(),
          title,
          thumbnail: '', // Empty thumbnail
          data: {
            tool,
            brushSize,
            color,
            lines, // Make sure this is included
            texts,
            shapes: shapes.map((shape: any) => ({
              ...shape,
              startPoint: shape.startPoint ?? { x: 0, y: 0 },
              endPoint: shape.endPoint ?? { x: 0, y: 0 },
            })),
            arrows,
            images,
            scales,
            backgroundColor,
            backgroundImage,
            backgroundLineStyle,
            paths: [],
            textElements: [],
            mediaElements: state.mediaElements,
            isDrawing: false,
            selectedElements: [],
          },
        };

        if (whiteboardId) {
          updateWhiteboard(whiteboardId, whiteboardData);
          console.log(
            'Whiteboard updated without thumbnail, ID:',
            whiteboardId,
          );
        } else {
          const id = saveWhiteboard(whiteboardData);
          console.log('Whiteboard saved without thumbnail, ID:', id);
        }

        setSaveSuccess(true);
        return true;
      } catch (fallbackError) {
        console.error('Fallback save also failed:', fallbackError);
        return false;
      }
    }
  };

  const saveLinesToStorage = () => {
    try {
      const whiteboardData = {
        lines,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem('whiteboard-lines', JSON.stringify(whiteboardData));
      console.log('Lines saved to localStorage');
    } catch (error) {
      console.error('Error saving lines to localStorage:', error);
    }
  };

  const saveAllToStorage = () => {
    try {
      const whiteboardData = {
        lines,
        texts,
        shapes,
        arrows,
        images,
        mediaElements: state.mediaElements,
        scales,
        backgroundColor,
        backgroundImage,
        backgroundLineStyle,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem('whiteboard-data', JSON.stringify(whiteboardData));
      console.log('All whiteboard data saved to localStorage');
    } catch (error) {
      console.error('Error saving whiteboard data to localStorage:', error);
    }
  };

  // Add this useEffect to the Whiteboard component to listen for content drops
  useEffect(() => {
    const handleContentDropEvent = (event: CustomEvent) => {
      const { type, data, x, y } = event.detail;

      switch (type) {
        case 'image':
          handleContentDrop('image', data.link, undefined, x, y);
          break;
        case 'video':
          const youtubeUrl = `https://www.youtube.com/watch?v=${data.id.videoId}`;
          handleContentDrop(
            'youtube',
            youtubeUrl,
            data.id.videoId,
            x,
            y,
            data.snippet.title,
          );
          break;
        case 'text':
          if (data.content) {
            handleContentDrop('text', '', undefined, x, y, data.content);
          }
          break;
        // Add other cases as needed
      }
    };

    // Add event listener for custom content-drop events
    const handler = (e: Event) => handleContentDropEvent(e as CustomEvent);
    window.addEventListener('content-drop', handler as EventListener);

    return () => {
      window.removeEventListener('content-drop', handler as EventListener);
    };
  }, []);

  // Enhance the existing touch event handlers in the Whiteboard component
  const handleTouchStart = (e: React.TouchEvent) => {
    // Don't interfere with drawing tools
    if (tool === 'pen' || tool === 'eraser') {
      return;
    }

    const target = e.target as HTMLElement;
    const mediaElement = target.closest('[data-media-element]');

    if (mediaElement && containerRef.current) {
      const elementId = mediaElement.getAttribute('data-element-id');
      const element = state.mediaElements.find((el) => el.id === elementId);

      if (element) {
        const touch = e.touches[0];
        const rect = containerRef.current.getBoundingClientRect();

        setTouchDragData({
          active: true,
          elementId: element.id,
          startX: touch.clientX,
          startY: touch.clientY,
          offsetX: touch.clientX - rect.left - element.position.x,
          offsetY: touch.clientY - rect.top - element.position.y,
          originalPosition: { ...element.position },
        });

        // Select the element
        handleSelect(element.id);
        setDragOver(true);

        e.preventDefault();
      }
    }

    // Check if this is a content drop from ContentModal
    const isContentDrag = (e.target as HTMLElement).closest(
      '[data-content-draggable]',
    );
    if (isContentDrag) {
      // Let the ContentModal handle this
      return;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    // Handle spotlight movement
    if (isSpotlightActive) {
      handleSpotlightMove(e);
    }

    // Handle drag and drop for existing media elements
    if (touchDragData?.active && containerRef.current) {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = containerRef.current.getBoundingClientRect();

      const element = state.mediaElements.find(
        (el) => el.id === touchDragData.elementId,
      );
      if (element) {
        const newX = touch.clientX - rect.left - touchDragData.offsetX;
        const newY = touch.clientY - rect.top - touchDragData.offsetY;

        handleMediaUpdate({
          ...element,
          position: { x: newX, y: newY },
        });
      }
      setDragOver(true);
    }

    // Show visual feedback for content being dragged from ContentModal
    // You could show a floating preview here
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    // Handle drag end for existing media elements
    if (touchDragData?.active) {
      setTouchDragData(null);
      setDragOver(false);
      saveToHistory();
    }

    // Handle content drop from ContentModal
    const touch = e.changedTouches[0];
    if (touch && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const dropX = touch.clientX - rect.left;
      const dropY = touch.clientY - rect.top;

      // You could add logic here to handle drops at specific positions
      console.log('Touch drop at:', dropX, dropY);
    }

    // Handle spotlight
    handleSpotlightLeave();
  };

  // Add a visual drop zone indicator for touch
  const renderTouchDropZone = () => {
    if (!dragOver) return null;

    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
        <div className="border-4 border-dashed border-blue-500 bg-blue-100 bg-opacity-30 rounded-lg p-8">
          <div className="bg-blue-500 text-white px-6 py-4 rounded-md text-lg font-semibold shadow-lg flex items-center">
            <svg
              className="w-8 h-8 mr-3"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z"
                clipRule="evenodd"
              />
            </svg>
            Release to add content
          </div>
        </div>
      </div>
    );
  };

  // Add this to your Whiteboard return JSX, alongside the existing dragOver indicator
  {
    renderTouchDropZone();
  }

  useEffect(() => {
    // Debounce the save to avoid too frequent saves
    const timeoutId = setTimeout(() => {
      saveAllToStorage();
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [
    lines,
    texts,
    shapes,
    arrows,
    images,
    state.mediaElements,
    scales,
    backgroundColor,
    backgroundImage,
  ]);

  useEffect(() => {
    const loadSavedData = () => {
      // Don't load from localStorage if this is a new whiteboard
      if (isNew) {
        console.log('New whiteboard - skipping localStorage load');
        return;
      }

      try {
        const savedData = localStorage.getItem('whiteboard-data');
        if (savedData) {
          const parsedData = JSON.parse(savedData);

          // Load all elements
          if (parsedData.lines && Array.isArray(parsedData.lines)) {
            setLines(parsedData.lines);
          }
          if (parsedData.texts && Array.isArray(parsedData.texts)) {
            setTexts(parsedData.texts);
          }
          if (parsedData.shapes && Array.isArray(parsedData.shapes)) {
            setShapes(parsedData.shapes);
          }
          if (parsedData.arrows && Array.isArray(parsedData.arrows)) {
            setArrows(parsedData.arrows);
          }
          if (parsedData.images && Array.isArray(parsedData.images)) {
            setImages(parsedData.images);
          }
          if (
            parsedData.mediaElements &&
            Array.isArray(parsedData.mediaElements)
          ) {
            setState((prev) => ({
              ...prev,
              mediaElements: parsedData.mediaElements,
            }));
          }
          if (parsedData.scales && Array.isArray(parsedData.scales)) {
            setScales(parsedData.scales);
          }
          if (parsedData.backgroundColor) {
            setBackgroundColor(parsedData.backgroundColor);
          }
          if (parsedData.backgroundImage) {
            setBackgroundImage(parsedData.backgroundImage);
          }
          if (parsedData.backgroundLineStyle) {
            setBackgroundLineStyle(
              parsedData.backgroundLineStyle as BackgroundLineStyle,
            );
          }

          console.log('All whiteboard data loaded from localStorage');
        }
      } catch (error) {
        console.error(
          'Error loading whiteboard data from localStorage:',
          error,
        );
      }
    };

    loadSavedData();
  }, [isNew]);

  useEffect(() => {
    if (!isNew) {
      const autoSaveTimer = setTimeout(() => {
        handleSaveWhiteboard(whiteboardName);
      }, 30000); // Auto-save every 30 seconds

      return () => clearTimeout(autoSaveTimer);
    }
  }, [
    lines,
    texts,
    shapes,
    arrows,
    images,
    state.mediaElements,
    scales,
    backgroundColor,
    backgroundImage,
  ]);

  // Update latest circle ID when shapes array changes
  useEffect(() => {
    const circles = shapes.filter((s) => s.type === 'circle');
    if (circles.length > 0) {
      const lastCircle = circles[circles.length - 1];
      if (lastCircle.id !== latestCircleId) {
        setLatestCircleId(lastCircle.id);
      }
    }
  }, [shapes]);

  useEffect(() => {
    if (!lines || lines.length === 0) return;
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    debounceTimeout.current = setTimeout(() => {
      const runAsync = async () => {
        for (const line of lines) {
          const isClosed = isLineClosed(line.points, 0.2);
          if (
            isClosed &&
            !processedLinesRef.current.has(line.id) &&
            circleData
          ) {
            const mediaInClosedLines = getMediaElementsUnderClosedLines(
              [line],
              state.mediaElements,
              0.2,
            );
            if (mediaInClosedLines.length > 0) {
              // Mark as processed before the async call
              processedLinesRef.current.add(line.id);
              for (const element of mediaInClosedLines) {
                const imageDataUrl = await convertMediaElementToImage(element);
                const apiResponse = await CreateOcr(imageDataUrl);
                if (apiResponse && apiResponse.extracted_text) {
                  handleContentDrop(
                    'text',
                    '',
                    '',
                    undefined,
                    undefined,
                    apiResponse.extracted_text,
                  );
                }
              }
            }
          }
        }
      };
      runAsync();
    }, 1000);
    return () => {
      if (debounceTimeout.current !== null) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [lines, circleData]);

  const handleTextComplete = (text: string) => {
    const newText: TextObject = {
      id: Date.now().toString(),
      text,
      x: textInputPosition.x,
      y: textInputPosition.y,
      color,
      fontSize: brushSize * 3,
    };

    setTexts((prev) => [...prev, newText]);
    saveToHistory();
    setShowTextInput(false);
  };

  const handleLeaveConfirm = async () => {
    const success = await handleSaveWhiteboard(whiteboardName);

    if (success) {
      navigate('/dashboard');
      setTimeout(() => {
        alert(`Whiteboard "${whiteboardName}" saved successfully!`);
      }, 100);
    } else {
      alert('Failed to save whiteboard. Please try again.');
    }
  };
  const handleLeaveCancel = () => {
    setShowLeaveConfirm(false);
  };

  const handleTextCancel = () => {
    setShowTextInput(false);
  };

  // Handle selection
  const handleSelect = (id: string, e?: React.MouseEvent) => {
    console.log('Selecting element:', id);
    setSelectedElementId(id);

    // Update the state for backward compatibility
    setState((prev) => ({
      ...prev,
      selectedElements: [id],
    }));
  };

  // Handle deselection
  const handleDeselect = () => {
    console.log('Deselecting element');
    setSelectedElementId(null);

    // Update the state for backward compatibility
    setState((prev) => ({
      ...prev,
      selectedElements: [],
    }));
  };

  useEffect(() => {
    const handleCanvasClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Check if clicking on the canvas background (not on any media element or UI)
      const isClickingOnMediaElement = target.closest('[data-media-element]');
      const isClickingOnUI =
        target.closest('button') ||
        target.closest('.toolbar') ||
        target.closest('.main-toolbar') ||
        target.closest('[role="toolbar"]') ||
        target.closest('.summary-panel') ||
        target.closest('.quiz-panel') ||
        target.closest('[data-panel]');

      // If clicking on empty canvas (not on media elements or UI), deselect all
      if (!isClickingOnMediaElement && !isClickingOnUI && selectedElementId) {
        handleDeselect();
      }
    };

    document.addEventListener('mousedown', handleCanvasClick);
    return () => {
      document.removeEventListener('mousedown', handleCanvasClick);
    };
  }, [selectedElementId]);

  const handleMediaUpdate = (updatedElement: MediaElementType) => {
    setState((prev) => ({
      ...prev,
      mediaElements: prev.mediaElements.map((el) =>
        el.id === updatedElement.id ? updatedElement : el,
      ),
    }));
  };

  const handleMediaDelete = (id: string) => {
    setState((prev) => ({
      ...prev,
      mediaElements: prev.mediaElements.filter((el) => el.id !== id),
    }));
    saveToHistory();
  };

  const handleMediaSelect = (id: string, e?: React.MouseEvent | React.TouchEvent) => {
    
    setState((prev) => {
      if (e && (e.ctrlKey || e.metaKey)) {
        // Toggle selection
        const alreadySelected = prev.selectedElements.includes(id);
        return {
          ...prev,
          selectedElements: alreadySelected
            ? prev.selectedElements.filter((elId) => elId !== id)
            : [...prev.selectedElements, id],
        };
      } else {
        // Single select
        return {
          ...prev,
          selectedElements: [id],
        };
      }
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
    console.log('Drag over event');
  };

  const handleDragEnter = (e: React.DragEvent) => {
    const mediaType = e.dataTransfer.getData('media-type');
    if (mediaType === 'text') {
      setIsDraggingFromLesson(true);
    }
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    console.log('Drag leave event');
  };

  // Enhanced touch drop handler
  const handleTouchDrop = (e: React.TouchEvent) => {
    e.preventDefault();
    setDragOver(false);

    // Handle touch drop logic here
    // This would need to be integrated with your existing drop logic
    console.log('Touch drop event');
  };

  // Prevent default touch behaviors that interfere with dragging
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      if (touchDragData?.active) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', preventDefault, { passive: false });
    document.addEventListener('touchend', preventDefault, { passive: false });

    return () => {
      document.removeEventListener('touchmove', preventDefault);
      document.removeEventListener('touchend', preventDefault);
    };
  }, [touchDragData]);

  useEffect(() => {
    // Wait for the canvas to be rendered
    const timer = setTimeout(() => {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        canvasRef.current = canvas as HTMLCanvasElement;
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Enhanced file upload handler for images and videos, now supports drop position
  const handleFileUpload = (files: FileList, x?: number, y?: number) => {
    console.log('File upload started with files:', files);
    Array.from(files).forEach((file) => {
      console.log(
        'Processing file:',
        file.name,
        'Type:',
        file.type,
        'Size:',
        file.size,
      );
      if (file.type.startsWith('image/')) {
        const img = new window.Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          console.log('Image loaded successfully:', file.name);
          const aspectRatio = img.width / img.height || 4 / 3;
          const width = 200;
          const height = width / aspectRatio;
          const mediaElement: MediaElementType = {
            id: Date.now().toString() + Math.random(),
            type: 'image',
            src: url,
            position: { x: x ?? 100, y: y ?? 100 },
            width,
            height,
            aspectRatio,
            rotation: 0,
            title: file.name,
          };
          setState((prev) => ({
            ...prev,
            mediaElements: [...prev.mediaElements, mediaElement],
          }));
          saveToHistory();
        };
        img.onerror = (e) => {
          console.error('Image loading error:', e);
          alert(`Failed to load image: ${file.name}`);
        };
        img.src = url;
      } else if (file.type.startsWith('video/')) {
        // Enhanced video file handling
        const supportedFormats = [
          'video/mp4',
          'video/webm',
          'video/ogg',
          'video/avi',
          'video/mov',
          'video/wmv',
          'video/quicktime',
          'video/x-msvideo',
        ];

        if (
          !supportedFormats.some((format) =>
            file.type.includes(format.split('/')[1]),
          )
        ) {
          console.warn('Unsupported video format:', file.type);
          alert(
            `Unsupported video format: ${file.type}. Please use MP4, WebM, OGG, AVI, MOV, or WMV formats.`,
          );
          return;
        }

        const url = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.muted = true;
        video.preload = 'metadata';
        video.crossOrigin = 'anonymous';

        // Set up timeout for metadata loading
        const timeoutId = setTimeout(() => {
          console.log(
            'Video metadata loading timeout, creating element with default dimensions',
          );
          const width = 320;
          const height = 180;
          const aspectRatio = 16 / 9;
          const mediaElement: MediaElementType = {
            id: Date.now().toString() + Math.random(),
            type: 'video',
            src: url,
            position: { x: x ?? 100, y: y ?? 100 },
            width,
            height,
            aspectRatio,
            rotation: 0,
            title: file.name,
          };
          setState((prev) => ({
            ...prev,
            mediaElements: [...prev.mediaElements, mediaElement],
          }));
          saveToHistory();
        }, 5000);

        video.onloadedmetadata = () => {
          clearTimeout(timeoutId);
          console.log('Video metadata loaded successfully:', file.name);
          console.log(
            'Video dimensions:',
            video.videoWidth,
            'x',
            video.videoHeight,
          );
          const aspectRatio = video.videoWidth / video.videoHeight || 16 / 9;
          const width = 320;
          const height = width / aspectRatio;
          const mediaElement: MediaElementType = {
            id: Date.now().toString() + Math.random(),
            type: 'video',
            src: url,
            position: { x: x ?? 100, y: y ?? 100 },
            width,
            height,
            aspectRatio,
            rotation: 0,
            title: file.name,
          };
          setState((prev) => ({
            ...prev,
            mediaElements: [...prev.mediaElements, mediaElement],
          }));
          saveToHistory();
        };

        video.onerror = (e) => {
          clearTimeout(timeoutId);
          console.error('Video metadata loading error:', e);

          // Create element with fallback dimensions
          const width = 320;
          const height = 180;
          const aspectRatio = 16 / 9;
          const mediaElement: MediaElementType = {
            id: Date.now().toString() + Math.random(),
            type: 'video',
            src: url,
            position: { x: x ?? 100, y: y ?? 100 },
            width,
            height,
            aspectRatio,
            rotation: 0,
            title: file.name,
          };
          setState((prev) => ({
            ...prev,
            mediaElements: [...prev.mediaElements, mediaElement],
          }));
          saveToHistory();
        };

        video.src = url;
      }
    });
  };

  // Add this function inside the Whiteboard component
  const handleCreateScale = (scaleId: string) => {
    const id = Date.now().toString();
    let width = 300;
    let height = 40;
    // Set default size for each scale type
    switch (scaleId) {
      case 'ruler':
        width = 300;
        height = 40;
        break;
      case 'protractor':
        width = 200;
        height = 100;
        break;
      case 'compass':
        width = 120;
        height = 120;
        break;
      case '45 Set square':
        width = 120;
        height = 120;
        break;
      case '60 Set square':
        width = 140;
        height = 120;
        break;
      default:
        width = 300;
        height = 40;
    }
    const newScale = {
      id,
      scaleType: scaleId as ScaleType,
      x: 100,
      y: 200,
      width,
      height,
      minValue: 0,
      maxValue: 100,
    };
    setScales((prev) => [...prev, newScale]);
    saveToHistory();
  };

  // Clear all whiteboard data
  const clearAll = () => {
    clearCanvas();
    setState(initialState);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    console.log('Drop event triggered');

    const files = e.dataTransfer.files;
    const mediaType = e.dataTransfer.getData('media-type');
    const mediaUrl = e.dataTransfer.getData('text/plain');
    const youtubeId = e.dataTransfer.getData('youtube-id');
    const videoTitle = e.dataTransfer.getData('video-title');
    const x = e.clientX;
    const y = e.clientY;

    console.log('Drop data:', {
      files: files.length,
      mediaType,
      mediaUrl,
      youtubeId,
      videoTitle,
      x,
      y,
    });

    if (mediaType === 'text' && mediaUrl) {
      handleContentDrop('text', '', undefined, x, y, mediaUrl);
      setIsDraggingFromLesson(false);
      return;
    }

    if (mediaType === 'file' && mediaUrl) {
      const file = getDraggedFile();
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const textContent = event.target?.result as string;
          handleContentDrop('file', '', undefined, x, y, textContent);
        };
        reader.readAsText(file);
      }
      return;
    }

    if (mediaType === 'pdf' && mediaUrl) {
      const fileName = e.dataTransfer.getData('file-name');
      if (fileName) {
        const fileUrl = mediaUrl;
        handleContentDrop('pdf', fileUrl, undefined, x, y);
      } else {
        const pdfFile = getDraggedFile();
        if (pdfFile) {
          const fileUrl = URL.createObjectURL(pdfFile);
          handleContentDrop('pdf', fileUrl, undefined, x, y);
        }
      }
      return;
    }

    // Handle file uploads
    if (files.length > 0) {
      handleFileUpload(files, x, y);
      return;
    }

    // Handle content from ContentModal - IMPROVED VIDEO HANDLING
    if (mediaType && mediaUrl) {
      if (mediaType === 'image') {
        handleContentDrop('image', mediaUrl, undefined, x, y);
      } else if (mediaType === 'youtube' && youtubeId) {
        // Pass the video title for better identification
        handleContentDrop('youtube', mediaUrl, youtubeId, x, y, videoTitle);
      }
      return;
    }

    if (mediaUrl) {
      handleContentDrop('text', '', undefined, x, y, mediaUrl);
      return;
    } else if (selectedText) {
      handleContentDrop('text', '', undefined, x, y, selectedText);
      return;
    }
  };

  const handleContentDrop = (
    mediaType: string,
    mediaUrl: string,
    youtubeId?: string,
    x?: number,
    y?: number,
    textContent?: string | TextObject[],
  ) => {
    let mediaElement: MediaElementType;

    if (mediaType === 'image') {
      mediaElement = {
        id: Date.now().toString() + Math.random(),
        type: 'image',
        src: mediaUrl,
        position: { x: x ?? 100, y: y ?? 100 },
        width: 200,
        height: 150,
        aspectRatio: 200 / 150,
        rotation: 0,
        title:''
      };

      // Get actual image dimensions
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        mediaElement.aspectRatio = aspectRatio;
        mediaElement.height = mediaElement.width / aspectRatio;

        setState((prev) => ({
          ...prev,
          mediaElements: [...prev.mediaElements, mediaElement],
        }));
        saveToHistory();
      };
      img.onerror = () => {
        // Still add the element even if image fails to load
        setState((prev) => ({
          ...prev,
          mediaElements: [...prev.mediaElements, mediaElement],
        }));
        saveToHistory();
      };
      img.src = mediaUrl;
    } else if (mediaType === 'youtube' && youtubeId) {
      // Enhanced YouTube video handling
      const videoTitle =
        typeof textContent === 'string' ? textContent : 'YouTube Video';

      mediaElement = {
        id: Date.now().toString() + Math.random(),
        type: 'video',
        src: `https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&origin=${window.location.origin}`,
        position: { x: x ?? 100, y: y ?? 100 },
        width: 320,
        height: 180,
        aspectRatio: 16 / 9,
        rotation: 0,
        youtubeId: youtubeId,
        title: videoTitle, // Store video title for better identification
        youtube_Url: `https://www.youtube.com/watch?v=${youtubeId}`,
      };

      setState((prev) => ({
        ...prev,
        mediaElements: [...prev.mediaElements, mediaElement],
      }));
      saveToHistory();
    } else if (mediaType === 'file' && textContent) {
      mediaElement = {
        id: Date.now().toString() + Math.random(),
        type: 'file',
        src: '',
        position: { x: 700, y: 50 },
        width: 500,
        height: 600,
        aspectRatio: 600 / 800,
        rotation: 0,
        text: textContent,
        title:''
      };
      setState((prev) => ({
        ...prev,
        mediaElements: [...prev.mediaElements, mediaElement],
      }));
      saveToHistory();
    } else if (mediaType === 'pdf' && mediaUrl) {
      mediaElement = {
        id: Date.now().toString() + Math.random(),
        type: 'pdf',
        src: mediaUrl,
        position: { x: 70, y: 70 },
        width: 500,
        height: 600,
        aspectRatio: 600 / 800,
        rotation: 0,
        title:''
      };
      setState((prev) => ({
        ...prev,
        mediaElements: [...prev.mediaElements, mediaElement],
      }));
      saveToHistory();
    } else if (mediaType === 'text' && textContent) {
      const mediaElement: MediaElementType = {
        id: Date.now().toString(),
        type: 'text',
        text: textContent,
        position: { x: x ?? 100, y: y ?? 100 },
        width: 320,
        height: 150,
        aspectRatio: 4,
        rotation: 0,
        src: '',
        title:''
      };

      setState((prev) => ({
        ...prev,
        mediaElements: [...prev.mediaElements, mediaElement],
      }));
      saveToHistory();
    }
  };

  console.log('Shapes array', shapes);
  console.log('MediaElements', state.selectedElements);
  console.log('Lines on canvas', lines);

  const distance = (p1: Point, p2: Point): number =>
    Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);

  const isLineNearlyClosed = (points: number[], threshold = 0.05): boolean => {
    if (points.length < 4) return false; // less than 2 points no close loop possible
    const start = { x: points[0], y: points[1] };
    const end = { x: points[points.length - 2], y: points[points.length - 1] };

    // Calculate total length
    let length = 0;
    for (let i = 2; i < points.length; i += 2) {
      const p1 = { x: points[i - 2], y: points[i - 1] };
      const p2 = { x: points[i], y: points[i + 1] };
      length += distance(p1, p2);
    }

    const endToStartDist = distance(start, end);
    return endToStartDist <= threshold * length;
  };

  const isPointInPolygon = (point: Point, polygon: Point[]): boolean => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x,
        yi = polygon[i].y;
      const xj = polygon[j].x,
        yj = polygon[j].y;

      const intersect =
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  // Additional check for overlap even if corners are outside
  const doesRectIntersectPolygon = (
    rectX: number,
    rectY: number,
    rectW: number,
    rectH: number,
    polygon: Point[],
  ): boolean => {
    // Check corners first
    const corners = [
      { x: rectX, y: rectY },
      { x: rectX + rectW, y: rectY },
      { x: rectX, y: rectY + rectH },
      { x: rectX + rectW, y: rectY + rectH },
    ];

    if (corners.some((corner) => isPointInPolygon(corner, polygon))) {
      return true;
    }

    // Additional check: if any polygon point is inside the rectangle
    return polygon.some(
      (point) =>
        point.x >= rectX &&
        point.x <= rectX + rectW &&
        point.y >= rectY &&
        point.y <= rectY + rectH,
    );
  };

  function doLineSegmentsIntersect(
    p0: Point,
    p1: Point,
    p2: Point,
    p3: Point,
  ): boolean {
    const s1_x = p1.x - p0.x;
    const s1_y = p1.y - p0.y;
    const s2_x = p3.x - p2.x;
    const s2_y = p3.y - p2.y;

    const s =
      (-s1_y * (p0.x - p2.x) + s1_x * (p0.y - p2.y)) /
      (-s2_x * s1_y + s1_x * s2_y);
    const t =
      (s2_x * (p0.y - p2.y) - s2_y * (p0.x - p2.x)) /
      (-s2_x * s1_y + s1_x * s2_y);

    return s >= 0 && s <= 1 && t >= 0 && t <= 1;
  }

  const isPolylineSelfIntersecting = (points: number[]): boolean => {
    const pts: Point[] = [];
    for (let i = 0; i < points.length; i += 2) {
      pts.push({ x: points[i], y: points[i + 1] });
    }
    for (let i = 0; i < pts.length - 1; i++) {
      for (let j = i + 2; j < pts.length - 1; j++) {
        // Skip adjacent segments and possibly the first and last segment if open
        if (i === 0 && j === pts.length - 2) continue;

        if (doLineSegmentsIntersect(pts[i], pts[i + 1], pts[j], pts[j + 1])) {
          return true;
        }
      }
    }
    return false;
  };

  const isLineClosed = (points: number[], threshold = 0.2): boolean => {
    return (
      isLineNearlyClosed(points, threshold) ||
      isPolylineSelfIntersecting(points)
    );
  };

  // Main function to get media elements under all closed lines
  const getMediaElementsUnderClosedLines = (
    lines: { id: string; points: number[] }[],
    mediaElements: MediaElementType[],
    closureThreshold = 0.2,
  ): MediaElementType[] => {
    const closedPolygons: Point[][] = lines
      .filter((line) => isLineClosed(line.points, closureThreshold)) // use updated closure check
      .map((line) => {
        const polyPoints: Point[] = [];
        for (let i = 0; i < line.points.length; i += 2) {
          polyPoints.push({ x: line.points[i], y: line.points[i + 1] });
        }
        return polyPoints;
      });

    return mediaElements.filter((element) =>
      closedPolygons.some((polygon) =>
        doesRectIntersectPolygon(
          element.position.x,
          element.position.y,
          element.width,
          element.height,
          polygon,
        ),
      ),
    );
  };

  const convertMediaElementToImage = async (
    element: MediaElementType,
  ): Promise<string | { base64_image: string }> => {
    if (element.type === 'image') {
      console.log('element.src of the image is as:', element.src);
      const response = await fetch(element.src);
      const blob = await response.blob();

      // Convert blob to base64 using FileReader
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      console.log('base64 string for the img -', base64String);
      const base64Data = base64String.split(',')[1];
      const result = { base64_image: base64Data };

      return result;
    }

    if (element.type === 'text') {
      return typeof element?.text === 'string' ? element.text : '';
    }

    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2NgYPhfDwABBAEAoNf3yQAAAABJRU5ErkJggg==';
  };

  const navigate = useNavigate();

  return (
    <> 
    <div
      ref={containerRef}
      className={`relative w-full h-screen bg-gray-50 overflow-hidden ${dragOver ? 'bg-blue-50' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd} // Add touch cancel handler
      onDrop={handleDrop}
      onMouseMove={handleSpotlightMove}
      onMouseLeave={handleSpotlightLeave}
      style={{
        touchAction: touchDragData?.active ? 'none' : 'manipulation',
        padding: 0,
        margin: 0,
        backgroundColor: backgroundImage ? undefined : backgroundColor,
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
        backgroundSize: backgroundImage ? 'cover' : undefined,
        backgroundPosition: backgroundImage ? 'center' : undefined,
        backgroundRepeat: backgroundImage ? 'no-repeat' : undefined,
      }}  
    >
      <CurtainRevealBox
        isRevealed={isCurtainOpen}
        onCurtainDirectionChange={(direction, progress) => {
          if (progress > 0.7) {
            setIsCurtainOpen(true);
          }
        }}
      >
        <div className="absolute top-2 left-2 z-50 bg-white bg-opacity-80 px-3 py-1 rounded-md shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 truncate max-w-xs">
            {whiteboardName}
          </h2>
        </div>

        <div className="p-2 flex justify-end gap-4 items-center bg-white shadow-md z-10">
          <button
            className="bg-red-600 text-white px-5 py-1 rounded-md"
            onClick={handleLeaveClick}
          >
            Leave
          </button>
        </div>

        {/* Leave Confirmation Popup */}
        {showLeaveConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Leave Whiteboard?
              </h3>
              <p className="text-gray-600 mb-6">
                Your whiteboard "{whiteboardName}" will be saved to your history
                before leaving.
              </p>
              {isSaving && (
                <div className="mb-4 flex items-center">
                  <Spinner />
                  <span className="ml-2 text-gray-600">Saving...</span>
                </div>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition"
                  onClick={handleLeaveCancel}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
                  onClick={handleLeaveConfirm}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}

        <MainToolbar
          tool={tool}
          onToolChange={setTool}
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
          onClearCanvas={clearAll}
          onImageUpload={handleFileUpload}
          onBackgroundColorChange={handleBackgroundColorChange}
          onBackgroundImageChange={handleBackgroundImageChange}
          onBackgroundLineStyleChange={setBackgroundLineStyle}
          onCreateScale={handleCreateScale}
          setSelectedScaleId={setSelectedScaleId}
          onSave={handleSave}
          setCircleData={setCircleData}
          backgroundImage={backgroundImage}
          backgroundColor={backgroundColor}
          backgroundLineStyle={backgroundLineStyle}
          isSpotlightActive={isSpotlightActive}
          onSpotlightToggle={handleToggleSpotlight}
          onModalVisibilityChange={setIsToolbarModalOpen}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onAddPage={handleAddPage}
          // Add these new props
          penColor={penColor}
          onPenColorChange={handlePenColorChange}
        />

        {/* Konva Whiteboard with touch event propagation */}
        <div
          style={{
            touchAction: touchDragData?.active ? 'none' : 'manipulation',
            position: 'relative',
            width: '100%',
            height: '100%',
          }}
        >
          <KonvaWhiteboard
            lines={lines}
            setLines={setLines}
            shapes={shapes}
            setShapes={setShapes}
            texts={texts}
            setTexts={setTexts}
            arrows={arrows}
            setArrows={setArrows}
            images={images}
            setImages={setImages}
            tool={tool}
            setTool={setTool}
            brushSize={brushSize}
            setBrushSize={setBrushSize}
            color={color}
            setColor={setColor}
            scale={scale}
            setScale={setScale}
            position={position}
            setPosition={setPosition}
            isDrawing={isDrawing}
            setIsDrawing={setIsDrawing}
            selectedShapeId={selectedShapeId}
            setSelectedShapeId={setSelectedShapeId}
            backgroundColor={backgroundColor}
            backgroundImage={backgroundImage}
            backgroundLineStyle={backgroundLineStyle}
            setBackgroundColor={setBackgroundColor}
            onClearAll={clearAll}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            onImageUpload={handleFileUpload}
            saveToHistory={saveToHistory}
            scales={scales}
            setScales={setScales}
            onCreateScale={handleCreateScale}
            selectedScaleId={selectedScaleId}
            setSelectedScaleId={setSelectedScaleId}
            mediaElements={state.mediaElements}
            setMediaElements={(elements: any) =>
              setState((prev) => ({ ...prev, mediaElements: elements }))
            }
            // Add touch event handlers for Konva whiteboard
            onTouchStart={(e: any) => {
              // Prevent touch events from interfering with media element dragging
              if (touchDragData?.active) {
                e.evt.preventDefault();
              }
            }}
            onTouchMove={(e: any) => {
              if (touchDragData?.active) {
                e.evt.preventDefault();
              }
            }}
            onTouchEnd={(e: any) => {
              // Handle touch end for whiteboard
            }}
          />
        </div>

        {state.mediaElements.map((element) => (
          <MediaElement
            key={element.id}
            element={element}
            data-media-element="true"
            data-element-id={element.id}
            onUpdate={handleMediaUpdate}
            onDelete={handleMediaDelete}
            isSelected={state.selectedElements.includes(element.id)}
            onSelect={(id, e) => handleMediaSelect(id, e)}
            onTextSelect={(text) => setSelectedText(text)}
            onDeselect={handleDeselect}
            onSummarize={handleSummarize}
            onQuiz={handleQuiz}
            onKeyConcept={handleKeyConcept}
            onLessonData={handleGenerateLesson}
            loader={handleloader}
            panelVisiblity={handlePanel}
            // Add touch event handlers to MediaElement
            onTouchStart={(e: React.TouchEvent) => {
              // Let the parent handle touch events for dragging
              e.stopPropagation();
            }}
          />
        ))}

        {loader && (
          <div
            className="absolute flex items-center justify-center rounded-full p-2 shadow-md z-10"
            style={{
              top: 30,
              left: 150,
              width: '100%',
              height: '100%',
            }}
            onMouseDown={(e) => e.stopPropagation()}
            role="status"
            aria-label="Loading"
          >
            <Spinner />
          </div>
        )}

        {visiblePanel === 'summary' && summaryData && (
          <SummaryPanel
            summaryData={summaryData}
            onClose={() => setSummaryData(null)}
          />
        )}

        {visiblePanel === 'quiz' && quizeData && (
          <QuizPanel
            quizData={quizeData}
            visibleAnswers={visibleAnswers}
            setVisibleAnswers={setVisibleAnswers}
            onClose={() => setQuizeData(null)}
          />
        )}
        {lessonData && (
          <LessonPanel
            lessonData={lessonData}
            onClose={() => setLessonData(null)}
            onTextDragStart={() => setIsDraggingFromLesson(true)}
          />
        )}

        {visiblePanel === 'keyConcept' && keyConceptData && (
          <KeyConceptPanel
            keyConceptData={keyConceptData}
            onClose={() => setVisiblePanel(null)}
          />
        )}

        {showTextInput && (
          <TextInput
             position={textInputPosition}
             onComplete={handleTextComplete}
             onCancel={handleTextCancel}
             color={color}
             fontSize={brushSize * 3}
             width={200} // Add default width or calculate dynamically
             height={40} // Add default height or calculate dynamically
             onResize={(newWidth, newHeight) => { }}
             isSelected={false} // or true based on your logic
          />
        )}

        {dragOver && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
            <div className="border-2 border-dashed border-blue-500 bg-blue-100 bg-opacity-30 rounded-lg p-2">
              <div className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm shadow-md">
                Drop files here to upload
              </div>
            </div>
          </div>
        )}

        {isSpotlightActive && spotlightPosition && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              zIndex: 200,
              background: `radial-gradient(
              circle ${spotlightRadius}px at ${spotlightPosition.x}px ${spotlightPosition.y}px,
              rgba(0,0,0,0) 0%,
              rgba(0,0,0,0.2) 45%,
              rgba(0,0,0,0.75) 75%,
              rgba(0,0,0,0.92) 100%
            )`,
              transition: 'background 0.05s linear',
            }}
          />
        )}

      <button
        className={`
        absolute top-2 right-24 z-[10000]
        py-2 px-2 bg-white/95 hover:bg-white 
        backdrop-blur-lg border-2 rounded-xl
        text-sm font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl
        ${
          isCurtainOpen
            ? 'bg-gradient-to-r from-red-50 to-pink-50 text-red-700 border-red-300 hover:from-red-100 hover:to-pink-100 hover:border-red-400 shadow-red-300'
            : 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-500 border-gray-300 hover:border-gray-400 shadow-gray-200 pointer-events-none'
        }
      `}
        onClick={() => isCurtainOpen && setIsCurtainOpen(false)}
      >
        {isCurtainOpen ? 'Open Curtain' : 'Drag Arrows to Open'}
      </button>
      </CurtainRevealBox>
    </div>
    </>
  );
};
