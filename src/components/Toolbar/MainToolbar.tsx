import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';

import {
  Trash2,
  Undo,
  Redo,
  Flashlight,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import type { BackgroundLineStyle, ScaleObject, Tool } from '../../types/types';

// Import modals
import RecordModal from '../../common/RecordModal';
import ContentModal from '../../common/ContentModal';
import MagicPenModal from '../../common/MagicPenModal';
import SimulationModal from '../../common/SimulationModal';
import SimulationModal2 from '../../common/SimulationModal2';
import SimulationModal3 from '../../common/SimulationModal3';
import SimulationModal4 from '../../common/SimulationModal4';
import SimulationModal5 from '../../common/SimulationModal5';
import ScalesModal from '../../common/ScalesModal';
import BioDigitalModal from '../../common/BioDigitalModal';

// Import assets
import RecordImg from '../../assets/images/Record.png';
import ShapesImg from '../../assets/images/Shapes.png';
import TextBox from '../../assets/images/TextBox.png';
import Pencil from '../../assets/images/Pencil.png';
import Eraser from '../../assets/images/eraser.png';
import Content from '../../assets/images/content.png';
import vector3d from '../../assets/images/vector-3d.png';
import BioAnatomy from '../../assets/images/Anotomy.svg';
import RulersImg from '../../assets/images/Ruler.svg';
import MagicPenImg from '../../assets/images/magic-pen.png';
import AddImg from '../../assets/images/Add-Image.png';
import bgColorImg from '../../assets/images/bgChange.png';
import highlighter from '../../assets/images/highlighter.jpeg';
import bgImg from '../../assets/images/gallary-image.png';
import SimulationModal6 from '../../common/SimulationModal6';
import SimulationModal7 from '../../common/SimulationModal7';
import SimulationModal8 from '../../common/SimulationModal8';
import SimulationModal9 from '../../common/SimulationModal9';
import SimulationModal10 from '../../common/SimulationModal10';
import SimulationModal11 from '../../common/SimulationModal11';
import SimulationModal12 from '../../common/SimulationModal12';
import SimulationCategory from '../../common/SimulationCategory';
import { simulations } from '../../common/simulations';

// Types
// In MainToolbar component, update the MainToolbarProps interface:
interface MainToolbarProps {
  tool: Tool;
  onToolChange: (tool: Tool) => void;
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onClearCanvas: () => void;
  onImageUpload: (files: FileList) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onBackgroundColorChange: (color: string) => void;
  onBackgroundImageChange: (imageData: string | null) => void;
  onCreateScale: (scaleId: string) => void;
  setSelectedScaleId: React.Dispatch<React.SetStateAction<string | null>>;
  onSave: () => void;
  setCircleData: React.Dispatch<React.SetStateAction<boolean>>;
  backgroundImage?: string | null;
  backgroundColor?: string;
  backgroundLineStyle: BackgroundLineStyle;
  onBackgroundLineStyleChange: (style: BackgroundLineStyle) => void;
  isSpotlightActive: boolean;
  onSpotlightToggle: () => void;
  onModalVisibilityChange?: (isOpen: boolean) => void;
  // Pagination props
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onAddPage?: () => void;
  // Add these new props for pen color
  penColor?: string;
  onPenColorChange?: (color: string) => void;
}

interface PenOptions {
  color: string;
  thickness: number;
}


// Constants
const MODALS = {
  RECORD: 'record',
  CONTENT: 'content',
  SHAPE: 'shape',
  MAGIC_PEN: 'magic_pen',
  SCALES: 'scales',
  SIMULATION: 'simulation',
  SIMULATION_SELECT: 'simulation_select',
  ANATOMY: 'anatomy',
} as const;

const SHAPES: Tool[] = [
  'rectangle',
  'circle',
  'triangle',
  'star',
  'hexagon',
  'pentagon',
  'trapezium',
  'semicircle',
  'round_rectangle',
  'parallelogram',
  'cylinder',
  'cube',
  'cone',
  'sphere',
  'prism',
];

const PEN_THICKNESS_OPTIONS = [1, 2, 4, 8, 16];
const PEN_COLOR_OPTIONS = [
  '#000000', // Black
  '#FF0000', // Red
  '#00FF00', // Green
  '#0000FF', // Blue
  '#FFFF00', // Yellow
  '#FF00FF', // Magenta
  '#00FFFF', // Cyan
  '#FFA500', // Orange
  '#800080', // Purple
  '#A52A2A', // Brown
];


const LINE_OPTIONS: { id: BackgroundLineStyle; label: string }[] = [
  { id: 'none', label: 'Remove Lines' },
  { id: 'horizontal', label: 'Horizontal Only' },
  { id: 'vertical', label: 'Vertical Only' },
  { id: 'both', label: 'Horizontal & Vertical' },
];

const SIMULATIONS = [{ id: 'simulation2', label: 'Simulations' }];

const TOOLS = [
  { id: 'pen' as Tool, icon: Pencil, label: 'Pen' },
  { id: 'text' as Tool, icon: TextBox, label: 'Text' },
  { id: 'highlighter' as Tool, icon: highlighter, label: 'Highlighter' },
  { id: 'eraser' as Tool, icon: Eraser, label: 'Eraser' },
];

// Toolbar Button Component
const ToolbarButton = React.memo(
  ({
    onClick,
    title,
    children,
    isActive = false,
    className = '',
    disabled = false,
    ...props
  }: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
    isActive?: boolean;
    className?: string;
    disabled?: boolean;
  } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button
      onClick={onClick}
      className={`toolbar-btn cursor-pointer ${isActive ? 'bg-blue-100 text-blue-600' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      title={title}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  ),
);

ToolbarButton.displayName = 'ToolbarButton';

// Main Component
const MainToolbar: React.FC<MainToolbarProps> = (props) => {
  const {
    tool,
    onToolChange,
    brushSize,
    onBrushSizeChange,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    onClearCanvas,
    onImageUpload,
    onBackgroundColorChange,
    onBackgroundImageChange,
    onCreateScale,
    setSelectedScaleId,
    onSave,
    setCircleData,
    backgroundImage,
    backgroundColor = '#ffffff',
    backgroundLineStyle,
    onBackgroundLineStyleChange,
    isSpotlightActive,
    onSpotlightToggle,
    onModalVisibilityChange,
    currentPage = 1,
    totalPages = 1,
    onPageChange,
    onAddPage,
    // Add these
    penColor: externalPenColor,
    onPenColorChange,
  } = props;

  // State
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [bgColor, setBgColor] = useState(backgroundColor);
  const [bgImagePreview, setBgImagePreview] = useState<string | null>(
    backgroundImage ?? null,
  );
  const [isUploadDragOver, setIsUploadDragOver] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedSimulation, setSelectedSimulation] = useState<string | null>(
    null,
  );
  const [showLineOptions, setShowLineOptions] = useState(false);
  const [showPenOptions, setShowPenOptions] = useState(false);
   const [penColor, setPenColor] = useState(externalPenColor || '#000000');
  const [penThickness, setPenThickness] = useState(4);

  // Refs
  const bgImageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getBrushSizeRange = useCallback((currentTool: Tool) => {
    switch (currentTool) {
      case 'eraser':
        return { min: 10, max: 200, step: 5 };
      case 'pen':
        return { min: 1, max: 50, step: 1 };
      case 'highlighter':
        return { min: 10, max: 80, step: 2 };
      default:
        return { min: 1, max: 100, step: 1 };
    }
  }, []);

  const currentBrushRange = useMemo(
    () => getBrushSizeRange(tool),
    [tool, getBrushSizeRange],
  );

  useEffect(() => {
    if (tool === 'pen') {
      setPenThickness(brushSize);
    }
  }, [brushSize, tool]);
  
 const handlePenColorChange = useCallback((color: string) => {
    setPenColor(color);
    // Call the parent callback if provided
    onPenColorChange?.(color);
  }, [onPenColorChange]);

   useEffect(() => {
    if (externalPenColor && externalPenColor !== penColor) {
      setPenColor(externalPenColor);
    }
  }, [externalPenColor]);


   const handlePenThicknessChange = useCallback((thickness: number) => {
    setPenThickness(thickness);
    if (tool === 'pen') {
      onBrushSizeChange(thickness);
    }
  }, [tool, onBrushSizeChange]);

  const handleToolChange = useCallback(
    (newTool: Tool) => {
      const newRange = getBrushSizeRange(newTool);

      if (newTool === 'eraser' && brushSize < newRange.min) {
        onBrushSizeChange(newRange.min);
      } else if (tool === 'eraser' && brushSize > newRange.max) {
        onBrushSizeChange(newRange.max);
      }

      onToolChange(newTool);
    },
    [tool, brushSize, onToolChange, onBrushSizeChange, getBrushSizeRange],
  );

  const handleBrushSizeChange = useCallback(
    (newSize: number) => {
      const { min, max } = currentBrushRange;
      const clampedSize = Math.max(min, Math.min(max, newSize));
      onBrushSizeChange(clampedSize);
    },
    [onBrushSizeChange, currentBrushRange],
  );

  // Effects
  useEffect(() => {
    setBgImagePreview(backgroundImage ?? null);
  }, [backgroundImage]);

  useEffect(() => {
    setBgColor(backgroundColor);
  }, [backgroundColor]);

  // Event handlers
  const toggleModal = useCallback(
    (modalName: string | null) => {
      setActiveModal((prev) => {
        const newModal = prev === modalName ? null : modalName;
        onModalVisibilityChange?.(!!newModal);
        return newModal;
      });
    },
    [onModalVisibilityChange],
  );

  const handleLineOptionSelect = useCallback(
    (style: BackgroundLineStyle) => {
      onBackgroundLineStyleChange(style);
      setShowLineOptions(false);
    },
    [onBackgroundLineStyleChange],
  );

  const handleBackgroundColorChange = useCallback(
    (color: string) => {
      setBgColor(color);
      setShowBgColorPicker(false);
      onBackgroundColorChange(color);
      setBgImagePreview(null);
      onBackgroundImageChange(null);
    },
    [onBackgroundColorChange, onBackgroundImageChange],
  );

  const handleBackgroundImageFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setBgImagePreview(result);
        onBackgroundImageChange(result);
      };
      reader.readAsDataURL(file);
    },
    [onBackgroundImageChange],
  );

  const handleBackgroundImageSelection = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) handleBackgroundImageFile(file);
      event.target.value = '';
    },
    [handleBackgroundImageFile],
  );

  const triggerBackgroundImagePicker = useCallback(() => {
    bgImageInputRef.current?.click();
  }, []);

  const handleBackgroundImageClear = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setBgImagePreview(null);
      onBackgroundImageChange(null);
    },
    [onBackgroundImageChange],
  );

  const handleFileUpload = useCallback(
    (files: FileList | null) => {
      if (files && files.length > 0) {
        onImageUpload(files);
      }
    },
    [onImageUpload],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsUploadDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsUploadDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsUploadDragOver(false);
      handleFileUpload(e.dataTransfer.files);
    },
    [handleFileUpload],
  );

  const handleSimulationSelect = useCallback(
    (simulationId: string) => {
      setSelectedSimulation(simulationId);
      toggleModal(MODALS.SIMULATION);
    },
    [toggleModal],
  );

  const handleShapeSelect = useCallback(
    (shape: Tool) => {
      onToolChange(shape);
      toggleModal(null);
    },
    [onToolChange, toggleModal],
  );

  // Render helpers
  const renderShapeIcon = useCallback((shape: Tool) => {
    const shapeIcons: Record<string, React.ReactNode> = {
      rectangle: <span className="block w-4 h-3 border-2 border-gray-600" />,
      circle: (
        <span className="block w-4 h-4 border-2 border-gray-600 rounded-full" />
      ),
      triangle: (
        <span
          style={{
            display: 'inline-block',
            width: 0,
            height: 0,
            borderLeft: '8px solid transparent',
            borderRight: '8px solid transparent',
            borderBottom: '16px solid #4B5563',
          }}
        />
      ),
      star: <span title="Star">★</span>,
      hexagon: <span title="Hex">⬡</span>,
      pentagon: <span title="Pent">⬟</span>,
      trapezium: <span title="Trap">▱</span>,
      semicircle: <span title="Semi">◖</span>,
      round_rectangle: <span title="RoundRect">▭</span>,
      parallelogram: <span title="Para">▰</span>,
      cylinder: <span title="Cyl">🛢️</span>,
      cube: <span title="Cube">▣</span>,
      cone: <span title="Cone">▲</span>,
      sphere: <span title="Sphere">⚪</span>,
      prism: <span title="Prism">⬛</span>,
    };

    return shapeIcons[shape] || <span>{shape}</span>;
  }, []);

  const renderLineStyleIndicator = useCallback(() => {
    const indicators: Record<BackgroundLineStyle, string> = {
      none: '0',
      both: 'HV',
      horizontal: 'H',
      vertical: 'V',
    };
    return indicators[backgroundLineStyle];
  }, [backgroundLineStyle]);

  // Pagination handlers
  const handlePreviousPage = useCallback(() => {
    if (currentPage > 1 && onPageChange) {
      onPageChange(currentPage - 1);
    }
  }, [currentPage, onPageChange]);

  const handleNextPage = useCallback(() => {
    if (currentPage < totalPages && onPageChange) {
      onPageChange(currentPage + 1);
    }
  }, [currentPage, totalPages, onPageChange]);

  const handleAddPage = useCallback(() => {
    if (onAddPage) {
      onAddPage();
    }
  }, [onAddPage]);

  return (
    <>
      <div className="fixed w-full bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex items-center justify-between px-3">
        <div className="flex items-center w-full justify-center space-x-1">
          {/* Pagination Controls */}
          <div className="bg-white border border-gray-300 rounded-lg shadow-xl flex items-center">
            {/* Previous Page Button */}
            <ToolbarButton
              onClick={handlePreviousPage}
              title="Previous Page"
              disabled={currentPage <= 1 || !onPageChange}
              className=""
            >
              <ChevronLeft className="w-5 h-5 cursor-pointer" />
            </ToolbarButton>

            {/* Page Indicator */}
            <div className="px-3 py-2 text-sm font-medium text-gray-700 cursor-default min-w-[80px] text-center">
              {currentPage} / {totalPages}
            </div>

            {/* Next Page Button */}
            <ToolbarButton
              onClick={handleNextPage}
              title="Next Page"
              disabled={currentPage >= totalPages || !onPageChange}
              className=""
            >
              <ChevronRight className="w-5 h-5 cursor-pointer" />
            </ToolbarButton>

            {/* Add Page Button */}
            <ToolbarButton
              onClick={handleAddPage}
              title="Add New Page"
              disabled={!onAddPage}
              className="ml-1 border-l border-gray-300"
            >
              <Plus className="w-5 h-5 cursor-pointer text-green-600" />
            </ToolbarButton>
          </div>

          <div className="bg-white border border-gray-300 rounded-lg shadow-xl">
            {/* Record Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.RECORD)}
              title="Screen Recording & Notes"
            >
              <img
                src={RecordImg}
                alt="recording-logo"
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>
          </div>
          <div className="bg-white border w-28 flex items-center justify-center border-gray-300 rounded-lg shadow-xl">
            {/* Content Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.CONTENT)}
              title="Content"
              className=""
            >
              <img
                src={Content}
                alt="content-logo"
                draggable={false}
                className="w-7 h-7 mx-auto mr-1 cursor-pointer"
              />
              <span className="text-md font-bold cursor-pointer">Content</span>
            </ToolbarButton>
          </div>

          <div className="bg-white border border-gray-300 rounded-lg shadow-xl">
            {/* Undo Button Container */}
            {onUndo && (
              <ToolbarButton
                onClick={onUndo}
                title="Undo"
                disabled={!canUndo}
                className=""
              >
                <Undo className="w-7 h-7 mx-auto cursor-pointer" />
              </ToolbarButton>
            )}
          </div>

          <div className="bg-white border border-gray-300 rounded-lg shadow-xl">
            {/* Redo Button Container */}
            {onRedo && (
              <ToolbarButton onClick={onRedo} title="Redo" disabled={!canRedo}>
                <Redo className="w-7 h-7 mx-auto cursor-pointer" />
              </ToolbarButton>
            )}
          </div>

          <div className="flex bg-white border border-gray-300 rounded-lg shadow-xl">
             <ToolbarButton
      key="pen"
      onClick={() => {
        handleToolChange('pen');
        setShowPenOptions(!showPenOptions);
      }}
      title="Pen"
      isActive={tool === 'pen'}
    >
      <img
        src={Pencil}
        alt={'pen'}
        draggable={false}
        className="w-7 h-7 mx-auto cursor-pointer"
      />
    </ToolbarButton>

    {showPenOptions && tool === 'pen' && (
      <div className="absolute bottom-full mb-2 left-50 bg-white rounded-lg shadow-xl p-4 w-64 border z-30 cursor-default">
        <div className="flex flex-col space-y-4">
          {/* Color Selection Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2 cursor-default">Color</h3>
            <div className="grid grid-cols-5 gap-2">
              {PEN_COLOR_OPTIONS.map((color) => (
                <button
                  key={color}
                  onClick={() => handlePenColorChange(color)}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                    penColor === color ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={`Color: ${color}`}
                />
              ))}
            </div>
            {/* Custom Color Picker */}
            <div className="mt-2 flex items-center space-x-2">
              <input
                type="color"
                value={penColor}
                onChange={(e) => handlePenColorChange(e.target.value)}
                className="w-8 h-8 p-0 border rounded cursor-pointer"
                title="Custom Color"
              />
              <span className="text-xs text-gray-600 cursor-default">Custom</span>
            </div>
          </div>

          {/* Preview Section */}
          <div className="pt-2 border-t">
            <h3 className="text-sm font-semibold text-gray-700 mb-2 cursor-default">Preview</h3>
            <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-col items-center space-y-2">
                <div className="text-xs text-gray-500 cursor-default">
                  <div className="flex justify-between w-full mb-1">
                    <span>Color: <span style={{ color: penColor }}>███</span></span>
                    <span>Thickness: {penThickness}px</span>
                  </div>
                </div>
                <div 
                  className="w-full border-t"
                  style={{
                    borderTopWidth: penThickness,
                    borderTopColor: penColor,
                    borderTopStyle: 'solid'
                  }}
                />
                <div className="text-xs text-gray-400 cursor-default">
                  Preview of your pen stroke
                </div>
              </div>
            </div>
          </div>

          {/* Brush Size Slider (Alternative) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700 cursor-default">Brush Size</span>
              <span className="text-xs font-bold text-blue-600 cursor-default">{penThickness}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={penThickness}
              onChange={(e) => handlePenThicknessChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>
      </div>
    )}

            {/* Magic Pen Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.MAGIC_PEN)}
              title="Magic Pen (AI Tools)"
              className="text-purple-700 hover:bg-purple-100"
            >
              <img
                src={MagicPenImg}
                alt="magic-pen-logo"
                draggable={false}
                height={30}
                width={30}
                className="cursor-pointer"
              />
            </ToolbarButton>

            <ToolbarButton
              key="highlighter"
              onClick={() => handleToolChange('highlighter')}
              title="highlighter"
              isActive={tool === 'highlighter'}
            >
              <img
                src={highlighter}
                alt={'highlighter'}
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            {/* Scales Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.SCALES)}
              title="Geometry-Box"
            >
              <img
                src={RulersImg}
                alt="scales-logo"
                draggable={false}
                height={30}
                width={30}
                className="cursor-pointer"
              />
            </ToolbarButton>

            <ToolbarButton
              key="text"
              onClick={() => handleToolChange('text')}
              title="text"
              isActive={tool === 'text'}
            >
              <img
                src={TextBox}
                alt={'text'}
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            <ToolbarButton
              key="eraser"
              onClick={() => handleToolChange('eraser')}
              title="eraser"
              isActive={tool === 'eraser'}
            >
              <img
                src={Eraser}
                alt={'eraser'}
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            {/* Shape Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.SHAPE)}
              title="Shapes"
              isActive={SHAPES.includes(tool)}
            >
              <img
                src={ShapesImg}
                alt="shapes-logo"
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            {/* Shape Modal */}
            {activeModal === MODALS.SHAPE && (
              <div className="absolute bottom-full mb-2 left-30 bg-white rounded-lg shadow-lg p-2 flex gap-2 flex-wrap max-w-xs cursor-default">
                {SHAPES.map((shape) => (
                  <button
                    key={shape}
                    onClick={() => handleShapeSelect(shape)}
                    className={`p-2 rounded-md hover:bg-gray-100 cursor-pointer ${tool === shape ? 'bg-blue-100 text-blue-600' : ''}`}
                    title={shape.charAt(0).toUpperCase() + shape.slice(1)}
                  >
                    {renderShapeIcon(shape)}
                  </button>
                ))}
              </div>
            )}

            {/* Upload */}
            <label
              className={`toolbar-btn cursor-pointer mr-2 ${isUploadDragOver ? 'ring-2 ring-blue-400 bg-blue-50' : ''}`}
              title="Upload Image"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <img
                src={AddImg}
                alt="upload-gallery-logo"
                draggable={false}
                height={30}
                width={30}
                className="cursor-pointer"
              />
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,.mp4,.webm,.ogg,.avi,.mov,.wmv,.quicktime"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
            </label>

            {/* Brush size slider */}
            <div className="flex items-center">
              <div className="flex items-center space-x-2 w-24">
                <span className="text-xs text-gray-600 font-medium min-w-2 text-center cursor-default">
                  {brushSize}
                </span>
                <input
                  type="range"
                  min={currentBrushRange.min}
                  max={currentBrushRange.max}
                  step={currentBrushRange.step}
                  value={brushSize}
                  onChange={(e) =>
                    handleBrushSizeChange(parseInt(e.target.value))
                  }
                  className="w-16 h-1.5 accent-blue-500 flex-1 cursor-pointer"
                  title={`${tool.charAt(0).toUpperCase() + tool.slice(1)} Size: ${brushSize} (${currentBrushRange.min}-${currentBrushRange.max})`}
                />
              </div>
            </div>

            {/* Background Color Picker */}
            <div className="relative ml-2">
              <ToolbarButton
                onClick={() => setShowBgColorPicker((v) => !v)}
                title="Change Background Color"
              >
                <img
                  src={bgColorImg}
                  alt="background-color-logo"
                  draggable={false}
                  height={30}
                  width={30}
                  className="cursor-pointer"
                />
                <span
                  className="absolute top-1 right-1 w-4 h-4 rounded-full border border-gray-300 shadow cursor-pointer"
                  style={{ backgroundColor: bgColor }}
                  title="Current Background Color"
                />
              </ToolbarButton>
              {showBgColorPicker && (
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  className="absolute right-0 bottom-10 w-8 h-8 border rounded shadow z-30 cursor-pointer"
                />
              )}
            </div>

            {/* Background Lines */}
            <div className="relative ml-2">
              <ToolbarButton
                onClick={() => setShowLineOptions((v) => !v)}
                title="Background Lines"
              >
                <div className="w-7 h-7 flex flex-col justify-center items-center space-y-1 cursor-pointer">
                  <span className="block w-6 h-0.5 bg-gray-600" />
                  <span className="block w-6 h-0.5 bg-gray-600" />
                  <span className="block w-6 h-0.5 bg-gray-600" />
                </div>
                <span className="absolute top-1 right-1 text-[10px] font-semibold text-gray-500 cursor-pointer">
                  {renderLineStyleIndicator()}
                </span>
              </ToolbarButton>
              {showLineOptions && (
                <div className="absolute bottom-full mb-2 right-0 bg-white rounded-lg shadow-lg p-2 w-48 border z-30 cursor-default">
                  {LINE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleLineOptionSelect(option.id)}
                      className={`w-full text-left px-3 py-2 rounded-md hover:bg-blue-50 transition-colors cursor-pointer ${
                        backgroundLineStyle === option.id
                          ? 'bg-blue-100 text-blue-600'
                          : ''
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Background Image */}
            <div className="relative ml-2">
              <ToolbarButton
                onClick={triggerBackgroundImagePicker}
                title="Change Background Image"
              >
                <img
                  src={bgImg}
                  alt="background-image-logo"
                  draggable={false}
                  height={30}
                  width={30}
                  className="cursor-pointer"
                />
                <span
                  className="absolute top-1 right-1 w-4 h-4 rounded-full border border-gray-300 shadow overflow-hidden cursor-pointer"
                  style={
                    bgImagePreview
                      ? {
                          backgroundImage: `url(${bgImagePreview})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : { backgroundColor: '#f3f4f6' }
                  }
                  title={
                    bgImagePreview
                      ? 'Current Background Image'
                      : 'No Background Image Selected'
                  }
                />
              </ToolbarButton>
              {bgImagePreview && (
                <button
                  type="button"
                  onClick={handleBackgroundImageClear}
                  className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-xs bg-white border border-gray-300 rounded-full text-gray-600 hover:bg-gray-100 cursor-pointer"
                  title="Remove Background Image"
                >
                  ×
                </button>
              )}
              <input
                ref={bgImageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBackgroundImageSelection}
              />
            </div>

            {/* Spotlight Button */}
            <ToolbarButton
              onClick={onSpotlightToggle}
              title="Spotlight"
              isActive={isSpotlightActive}
            >
              <Flashlight className="w-6 h-6 mx-auto cursor-pointer" />
            </ToolbarButton>

            {/* Anatomy Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.ANATOMY)}
              title="Human Anatomy Viewer"
            >
              <img
                src={BioAnatomy}
                alt="anatomy-logo"
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            {/* Simulation Button */}
            <ToolbarButton
              onClick={() => toggleModal(MODALS.SIMULATION)}
              title="Simulations"
            >
              <img
                src={vector3d}
                alt="Simulation-logo"
                draggable={false}
                className="w-7 h-7 mx-auto cursor-pointer"
              />
            </ToolbarButton>

            {activeModal === MODALS.SIMULATION && (
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <div
                  className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                  onClick={() => toggleModal(null)}
                ></div>
                <div className="relative bg-white rounded-2xl shadow-xl w-[95%] max-w-[1400px] h-[90vh] max-h-[900px] flex flex-col z-50">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Interactive Simulations
                    </h2>
                  </div>
                  <SimulationCategory
                    simulations={simulations}
                    onSelect={(url, title) => {
                      window.open(url, '_blank');
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex bg-white border border-gray-300 rounded-lg shadow-xl">
          <ToolbarButton
            onClick={onClearCanvas}
            title="Clear Canvas"
            className="text-red-600 hover:bg-gray-100"
          >
            <Trash2
              fill="#31bbee"
              className="w-7 h-7 mx-auto text-[#1f7ea1] cursor-pointer"
            />
          </ToolbarButton>
        </div>
      </div>

      {/* Modals */}
     {/* // In your MainToolbar component, update the RecordModal usage: */}

<RecordModal
  isModalOpen={activeModal === MODALS.RECORD}
  handleNewNote={() => {}} // This can be removed or kept for compatibility
  handleOldNote={() => {}} // This can be removed or kept for compatibility
  onSaveVideo={() => {}}
  onClose={() => toggleModal(null)}
  onSaveNote={(note) => {
    // Handle saving the note - you can implement this based on your needs
    console.log('Note saved:', note);
    // You might want to store notes in state or send them to a backend
  }}
/>
      <ContentModal
        isOpen={activeModal === MODALS.CONTENT}
        onClose={() => toggleModal(null)}
      />
      <MagicPenModal
        isOpen={activeModal === MODALS.MAGIC_PEN}
        onClose={() => toggleModal(null)}
        setCircleData={setCircleData}
      />
      <ScalesModal
        isOpen={activeModal === MODALS.SCALES}
        onClose={() => toggleModal(null)}
        setSelectedScaleId={setSelectedScaleId}
        onSelectScale={onCreateScale}
      />

      <SimulationModal2
        isOpen={activeModal === MODALS.SIMULATION}
        onClose={() => toggleModal(null)}
      />

      <BioDigitalModal
        isOpen={activeModal === MODALS.ANATOMY}
        onClose={() => toggleModal(null)}
      />
    </>
  );
};

export default MainToolbar;
