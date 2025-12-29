import { useState, useCallback } from 'react';
import {
    Tool,
    Position,
    DrawingLine,
    TextObject,
    ShapeObject,
    ArrowObject,
    ImageObject,
    HistoryState,
    ScaleObject
} from '../types/types';

export const useWhiteboardState = () => {
    // Tool and drawing state
    const [tool, setTool] = useState<Tool>('pen');
    const [brushSize, setBrushSize] = useState<number>(5);
    const [color, setColor] = useState<string>('#000000');

    // Canvas elements
    const [lines, setLines] = useState<DrawingLine[]>([]);
    const [texts, setTexts] = useState<TextObject[]>([]);
    const [shapes, setShapes] = useState<ShapeObject[]>([]);
    const [arrows, setArrows] = useState<ArrowObject[]>([]);
    const [images, setImages] = useState<ImageObject[]>([]);

    // Drawing state
    const [isDrawing, setIsDrawing] = useState<boolean>(false);
    const [currentPath, setCurrentPath] = useState<number[]>([]);

    // Zoom and pan
    const [scale, setScale] = useState<number>(1);
    const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [scales, setScales] = useState<ScaleObject[]>([]);
    const [selectedScaleId, setSelectedScaleId] = useState<string | null>(null);
    // Removed unused mediaElements state as images already serve this purpose

    // History for undo/redo
    const [history, setHistory] = useState<HistoryState[]>([{
        lines: [],
        texts: [],
        shapes: [],
        arrows: [],
        images: [],
        TextsData: [],
        scales: []
    }]);
    const [historyIndex, setHistoryIndex] = useState<number>(0);

    // Text editing
    const [isEditingText, setIsEditingText] = useState<boolean>(false);
    const [editingTextId, setEditingTextId] = useState<string>('');
    const [tempTextValue, setTempTextValue] = useState<string>('');

    // Save state to history
    const saveToHistory = useCallback(() => {
        const newState: HistoryState = {
            lines: [...lines],
            texts: [...texts],
            shapes: [...shapes],
            arrows: [...arrows],
            images: [...images],
            TextsData: [],
            scales: [...scales]
        };

        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(newState);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }, [lines, texts, shapes, arrows, images, history, historyIndex, scales]);

    // Zoom functions
    const zoomIn = useCallback(() => {
        const newScale = Math.min(scale * 1.2, 5);
        setScale(newScale);
    }, [scale]);

    const zoomOut = useCallback(() => {
        const newScale = Math.max(scale * 0.8, 0.1);
        setScale(newScale);
    }, [scale]);

    const resetView = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, []);

    // Canvas functions
    const clearCanvas = useCallback(() => {
        setLines([]);
        setTexts([]);
        setShapes([]);
        setArrows([]);
        setImages([]);
        setScales([]);
        setSelectedScaleId(null);
        saveToHistory();
    }, [saveToHistory]);

    const undo = useCallback(() => {
        if (historyIndex > 0) {
            const prevState = history[historyIndex - 1];
            setLines(prevState.lines);
            setTexts(prevState.texts);
            setShapes(prevState.shapes);
            setArrows(prevState.arrows);
            setImages(prevState.images);
            setScales(prevState.scales ?? []);
            setHistoryIndex(historyIndex - 1);
            setSelectedScaleId(null);
        }
    }, [history, historyIndex]);

    const redo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            const nextState = history[historyIndex + 1];
            setLines(nextState.lines);
            setTexts(nextState.texts);
            setShapes(nextState.shapes);
            setArrows(nextState.arrows);
            setImages(nextState.images);
            setScales(nextState.scales ?? []);
            setHistoryIndex(historyIndex + 1);
            setSelectedScaleId(null);
        }
    }, [history, historyIndex]);

    // Image upload handler
    const handleImageUpload = useCallback((files: FileList) => {
        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const img = new Image();
                img.onload = () => {
                    const newImage: ImageObject = {
                        id: Date.now().toString(),
                        x: 100,
                        y: 100,
                        src: URL.createObjectURL(file),
                        width: img.width,
                        height: img.height
                    };
                    setImages(prev => [...prev, newImage]);
                    saveToHistory();
                };
                img.src = URL.createObjectURL(file);
            }
        });
    }, [saveToHistory]);

    // Text editing handlers
    const handleTextDblClick = useCallback((textId: string) => {
        const textObj = texts.find(t => t.id === textId);
        if (textObj) {
            setIsEditingText(true);
            setEditingTextId(textId);
            setTempTextValue(textObj.text);
        }
    }, [texts]);

    const handleTextSubmit = useCallback(() => {
        if (editingTextId) {
            setTexts(prev => prev.map(t =>
                t.id === editingTextId ? { ...t, text: tempTextValue } : t
            ));
            setIsEditingText(false);
            setEditingTextId('');
            setTempTextValue('');
            saveToHistory();
        }
    }, [editingTextId, tempTextValue, saveToHistory]);

    const handleTextCancel = useCallback(() => {
        setIsEditingText(false);
        setEditingTextId('');
        setTempTextValue('');
    }, []);

    return {
        // State
        tool,
        brushSize,
        color,
        lines,
        texts,
        shapes,
        arrows,
        images,
        isDrawing,
        currentPath,
        scale,
        position,
        isDragging,
        history,
        historyIndex,
        isEditingText,
        editingTextId,
        tempTextValue,
        scales,
        selectedScaleId,
        // New state
        mediaElements: images, // Add this line to expose images as mediaElements

        // Setters
        setTool,
        setBrushSize,
        setColor,
        setLines,
        setTexts,
        setShapes,
        setArrows,
        setImages,
        setIsDrawing,
        setCurrentPath,
        setScale,
        setPosition,
        setIsDragging,
        setTempTextValue,
        setScales,
        setSelectedScaleId,
        setMediaElements: setImages, // Add this line to expose setImages as setMediaElements

        // Functions
        saveToHistory,
        zoomIn,
        zoomOut,
        resetView,
        clearCanvas,
        undo,
        redo,
        handleImageUpload,
        handleTextDblClick,
        handleTextSubmit,
        handleTextCancel,

        // Computed values
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
    };
};