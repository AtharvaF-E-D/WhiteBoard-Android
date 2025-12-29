import React, { useState, useRef, useEffect } from "react";
import { MediaElement as MediaElementType } from "../types/whiteboard";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import MediaElementActions from "./MediaElementActions";
import AudioPlayer from "./AudioPlayer";
import { summarizeApi } from "../utils/api/whiteboard-api/summarize";
import { GenerteQuizApi } from "../utils/api/whiteboard-api/quize";
import { mockSummaryData } from "./Panels/SummaryMockedData";
import { mockQuizData } from "./Panels/MockedQuizData";
import { ExtractKeypointsApi } from "../utils/api/whiteboard-api/keypoints";
import { SpeakApi } from "../utils/api/whiteboard-api/speak";
import { TranslateApi } from "../utils/api/whiteboard-api/translate";
import { lang, languageOptions } from "../common/Languages";
import TranslationDisplay from "./Panels/TranslationDisplay";
import { GenerateLesson } from "../utils/api/whiteboard-api/generate_lesson";

interface MediaElementProps {
  element: MediaElementType;
  onUpdate: (element: MediaElementType) => void;
  isSelected: boolean;
  onSelect: (id: string, e?: React.MouseEvent | React.TouchEvent) => void;
  onDelete: (id: string) => void;
  onTextSelect?: (text: string) => void;
  onDeselect?: () => void;
  onSummarize?: (data: any) => void;
  onQuiz?: (data: any) => void;
  onKeyConcept?: (data: any) => void;
  onLessonData?: (data: any) => void;
  loader?: (data: boolean) => void;
  panelVisiblity?: (data: any) => void;
   onTouchStart?: (e: React.TouchEvent) => void;
  onTouchMove?: (e: React.TouchEvent) => void;
  onTouchEnd?: (e: React.TouchEvent) => void;
  onTouchCancel?: (e: React.TouchEvent) => void;
  
  // Add other props that might be needed
  'data-media-element'?: string;
  'data-element-id'?: string;
}

export const MediaElement: React.FC<MediaElementProps> = ({
  element,
  onUpdate,
  isSelected,
  loader,
  onSelect,
  onDelete,
  onTextSelect,
  panelVisiblity,
  onSummarize,
  onQuiz,
  onKeyConcept,
  onLessonData,
  onDeselect,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [languageData, setLanguageData] = useState<string>("");
  const [showTranslation, setShowTranslation] = useState(false);

  // Updated resize handle types to include edges and corners
  const [resizeHandle, setResizeHandle] = useState<
    "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | null
  >(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Common function to get coordinates from both mouse and touch events
  const getEventCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if ('touches' in e) {
      return {
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY
      };
    } else {
      return {
        clientX: e.clientX,
        clientY: e.clientY
      };
    }
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    // Check if clicking on video controls for mouse events
    if ('nativeEvent' in e && e.type === 'mousedown') {
      const target = e.nativeEvent.target as HTMLElement;

      // More specific video control detection
      const isVideoControl =
        target.closest("video") &&
        (target.tagName === "BUTTON" ||
          target.closest("button") ||
          target.closest(".video-controls") ||
          target.closest("input") ||
          target.closest("progress") ||
          target.closest("track"));

      if (isVideoControl) {
        return; // Allow video controls to work
      }

      // Check for PDF viewer and file viewer
      const viewerElement = elementRef.current?.querySelector(".rpv-core__viewer");
      const fileViewerElement = elementRef.current?.querySelector(".file-viewer");

      if (
        (viewerElement && viewerElement.contains(target)) ||
        (fileViewerElement && fileViewerElement.contains(target))
      ) {
        return;
      }

      // For video elements, only allow dragging when clicking on the video element itself
      if (element.type === "video" && !element.youtubeId) {
        const videoElement = target.closest("video");
        if (videoElement) {
          // Check if we're clicking on video controls
          const isClickingOnControls =
            target.closest("button") ||
            target.closest("input") ||
            target.closest("progress") ||
            target.closest("track") ||
            target.tagName === "BUTTON" ||
            target.tagName === "INPUT";

          if (isClickingOnControls) {
            return; // Don't start dragging if clicking on controls
          }
        }
      }
    }

    e.preventDefault();
    e.stopPropagation();

    const { clientX, clientY } = getEventCoordinates(e);
    onSelect(element.id, e);
    setIsDragging(true);
    setDragStart({
      x: clientX - element.position.x,
      y: clientY - element.position.y,
    });
  };

  // Updated resize mouse/touch down handler for edges and corners
  const handleResizeMouseDown =
    (handle: "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-left" | "bottom-right") =>
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      setResizeHandle(handle);
    };

  const handleRotate = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onUpdate({
      ...element,
      rotation: ((element.rotation || 0) + 90) % 360,
    });
  };

  const handleDelete = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    onDelete(element.id);
  };

  // Handle actions from MediaElementActions
  const handleAction = async (action: string, elementData?: any) => {
    console.log(`Action "${action}" for element:`, element);

    if (action === "speak") {
      await handleSpeak();
    }
    if (action.includes("translate")) {
      await handleTranslate(action);
    }
    if (action === "summarize") {
      await handleSummarize();
    }
    if (action === "generate-quiz") {
      await handleQuize();
    }
    if (action === "key-concepts") {
      await handleKeyConcepts();
    }
    if (action === "generate-lessons") {
      await handleGenerateLesson();
    }
  };

  async function getFileFromBlobUrl(blobUrl: string, filename: string): Promise<File> {
    const response = await fetch(blobUrl);
    const blob = await response.blob();
    return new File([blob], filename, { type: blob.type });
  }

  // Handle summarize action
  const handleSummarize = async () => {
    try {
      onSummarize?.(null);
      loader?.(true);

      panelVisiblity?.("summary");
      if (element.type === "pdf") {
        // Fetch the PDF file from the src URL
        const response = await fetch(element.src);
        if (!response.ok) {
          throw new Error(`Failed to fetch PDF file: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();
        const filename = element.src.split("/").pop() || "document.pdf";
        const file = new File([blob], filename, { type: "application/pdf" });

        // Only append the file, nothing else
        const formData = new FormData();
        formData.append("file", file);

        // Call the API
        const apiResponse = await summarizeApi(formData);
        onSummarize?.(apiResponse);
      } else if (element.type === "image") {
        const response = await fetch(element.src);
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();

        // Convert Blob to base64 with FileReader
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = reader.result;
          console.log("base64String", base64String);
          const apiResponse = await summarizeApi({ image: base64String });
        };
        reader.onerror = () => {
          throw new Error("Failed to read image as base64");
        };
        reader.readAsDataURL(blob);
      } else if (element.type === "text") {
        const formData = new FormData();
        formData.append("text", element.text as string);
        const apiResponse = await summarizeApi(formData);
      }
    } catch (error) {
      console.log("Error -", error);
    } finally {
      loader?.(false);
    }
  };

  const handleQuize = async () => {
    try {
      onQuiz?.(null);
      loader?.(true);
      panelVisiblity?.("quiz");
      if (element.type === "pdf") {
        const response = await fetch(element.src);
        if (!response.ok) {
          throw new Error(`Failed to fetch PDF file: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();
        const filename = element.src.split("/").pop() || "document.pdf";
        const file = new File([blob], filename, { type: "application/pdf" });

        // Only append the file, nothing else
        const formData = new FormData();
        formData.append("file", file);
        formData.append("num_mcqs", String(5));
        // Call the API
        const apiResponse = await GenerteQuizApi(formData);
        onQuiz?.(apiResponse);
      }
      else if (element.type === "image") {
        const response = await fetch(element.src);
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();

        // Convert Blob to base64 with FileReader
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = reader.result;
          console.log("base64String", base64String);
          const apiResponse = await GenerteQuizApi({ image: base64String });
        };
        reader.onerror = () => {
          throw new Error("Failed to read image as base64");
        };
        reader.readAsDataURL(blob);
      }
      else if (element.type === "text") {
        const formData = new FormData();

        let textContent: string = "";

        if (typeof element.text === "string") {
          textContent = element.text;
        } else if (Array.isArray(element.text)) {
          // If it's an array of objects, join them into a single string
          textContent = element.text.map((obj) => obj ?? "").join(" ");
        }

        formData.append("text", textContent);
        formData.append("num_mcqs", String(5));

        const apiResponse = await GenerteQuizApi(formData);
        onQuiz?.(apiResponse);
      }
    } catch (error) {
      console.log("Error -", error);
    } finally {
      loader?.(false);
    }
  };

  const handleGenerateLesson = async () => {
    try {
      onLessonData?.(null)
      loader?.(true);
      // panelVisiblity?.("lesson");
      if (element.type === "video") {
      const result = await GenerateLesson(element.youtube_Url ?? "");
      // const result = await GenerateLesson("https://www.youtube.com/watch?v=Le7KOX91w7U");
      onLessonData?.(result) 
      }
      else if(element.type === "image") {
        const file = await getFileFromBlobUrl(element.src, "uploaded-image.png");
        const result = await GenerateLesson(file);
        onLessonData?.(result);

      }
    } catch (error) {
      console.log("Error while generating lesson", error);
    } finally {
      loader?.(false);
    }
  };

  const handleKeyConcepts = async () => {
    try {
      onKeyConcept?.(null);
      loader?.(true);
      panelVisiblity?.("keyConcept");
      const topPoints = 5;
      let apiResponse = "";
      if (element.type === "text"){
        apiResponse = await ExtractKeypointsApi({
          text: element.text,
          topPoints: topPoints,
        });
      }
     else if (element.type === "pdf"){
      const response = await fetch(element.src);
        if (!response.ok) {
          throw new Error(`Failed to fetch PDF file: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();
        const filename = element.src.split("/").pop() || "document.pdf";
        const file = new File([blob], filename, { type: "application/pdf" });

        // Only append the file, nothing else
        const formData = new FormData();
        formData.append("file", file);
        formData.append("topPoints", `${topPoints}`);
        apiResponse = await ExtractKeypointsApi(formData);
      }
      onKeyConcept?.(apiResponse);
    } catch (error) {
      console.log("Error -", error);
    } finally {
      loader?.(false);
    }
  };
  const handleSpeak = async () => {
    try {
      loader?.(true);
      const apiResponse = await SpeakApi({ text: element.text, lang: lang[0] });

      // Handle binary response - create blob URL and show player
      if (apiResponse instanceof Blob || apiResponse instanceof ArrayBuffer) {
        const blob = apiResponse instanceof ArrayBuffer ? new Blob([apiResponse], { type: "audio/mpeg" }) : apiResponse;

        const audioType = blob.type || "audio/mpeg";
        const finalBlob = blob.type ? blob : new Blob([blob], { type: audioType });
        const url = URL.createObjectURL(finalBlob);

        setAudioUrl((prev) => {
          if (prev && prev.startsWith("blob:")) {
            URL.revokeObjectURL(prev);
          }
          return url;
        });
        setIsPlayingAudio(false);
        return apiResponse;
      } else if (
        typeof apiResponse === "string" &&
        (apiResponse.startsWith("data:audio") || apiResponse.startsWith("http") || apiResponse.startsWith("/"))
      ) {
        setAudioUrl(apiResponse);
        setIsPlayingAudio(false);
        return apiResponse;
      } else {
        console.log("Unexpected response format:", apiResponse);
        return apiResponse;
      }
    } catch (error) {
      console.error("Error preparing audio:", error);
      throw error;
    } finally {
      loader?.(false);
    }
  };

  const handleCloseAudioPlayer = () => {
    if (audioUrl && audioUrl.startsWith("blob:")) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setIsPlayingAudio(false);
  };

  const handleTranslate = async (action: string) => {
    let langName = "";
    let isReplace = false;
    if (action.startsWith("translate&replace-")) {
      langName = action.replace("translate&replace-", "");
      isReplace = true;
    } else if (action.startsWith("translate-")) {
      langName = action.replace("translate-", "");
      isReplace = false;
    }
    const index = languageOptions.findIndex((option) => option.toLowerCase() === langName?.toLowerCase());
    if (index !== -1) {
      const langCode = lang[index];
      try {
        loader?.(true); // <-- Show loader before API call
        const apiResponse = await TranslateApi({
          text: element.text,
          lang: langCode,
        });
        if (isReplace) {
          const updatedElement = { ...element, text: apiResponse.translated_text };
          onUpdate(updatedElement);
        } else {
          setLanguageData(apiResponse);
          setShowTranslation(true);
        }
      } catch (error) {
        console.error("Translation error:", error);
        // Optionally show error to user
      } finally {
        loader?.(false); // <-- Hide loader after API call completes
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      // Only handle clicks outside if this element is selected
      if (!isSelected) return;

      const target = e.target as HTMLElement;

      // Check if the click is inside this element or its controls
      if (elementRef.current && !elementRef.current.contains(target)) {
        // Check if clicking on summary/quiz panels that belong to this element
        const summaryPanel = document.querySelector(`[data-element-id="${element.id}"][data-panel="summary"]`);
        const quizPanel = document.querySelector(`[data-element-id="${element.id}"][data-panel="quiz"]`);

        const isClickingOnThisElementPanels =
          (summaryPanel && summaryPanel.contains(target)) || (quizPanel && quizPanel.contains(target));

        // Check if clicking on another MediaElement
        const isClickingOnAnotherElement =
          target.closest("[data-media-element]") &&
          !target.closest("[data-media-element]")?.contains(elementRef.current);

        // Check if clicking on UI controls (toolbar, etc.)
        const isClickingOnUI =
          target.closest("button") ||
          target.closest(".toolbar") ||
          target.closest(".main-toolbar") ||
          target.closest('[role="toolbar"]');

        // Only deselect if:
        // 1. Not clicking on this element's panels
        // 2. Not clicking on UI controls
        // 3. Either clicking on another element (which will handle its own selection) or clicking on empty space
        if (!isClickingOnThisElementPanels && !isClickingOnUI) {
          if (isClickingOnAnotherElement) {
            // Let the other element handle its selection, this one should deselect
            onDeselect?.();
          } else {
            // Clicking on empty space, deselect
            onDeselect?.();
          }
        }
      }
    };

    // Add click listener when selected
    if (isSelected) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isSelected, onDeselect, element.id]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
      if (isDragging || isResizing) {
        const { clientX, clientY } = getEventCoordinates(e);
        
        if (isDragging) {
          const newPosition = {
            x: clientX - dragStart.x,
            y: clientY - dragStart.y,
          };
          onUpdate({ ...element, position: newPosition });
        } else if (isResizing && resizeHandle) {
          const { x: startX, y: startY } = element.position;
          const { width: currentWidth, height: currentHeight } = element;

          let newX = startX;
          let newY = startY;
          let newWidth = currentWidth;
          let newHeight = currentHeight;

          switch (resizeHandle) {
            // Edge handles - only the selected edge moves, other three stay fixed
            case "right":
              // Resize from right edge - only width changes, left/top/bottom stay fixed
              newWidth = Math.max(50, clientX - startX);
              newHeight = currentHeight; // Keep height unchanged
              newX = startX; // Keep X position unchanged
              newY = startY; // Keep Y position unchanged
              break;

            case "left":
              // Resize from left edge - only left side moves, right/top/bottom stay fixed
              const rightEdgeX = startX + currentWidth;
              newWidth = Math.max(50, rightEdgeX - clientX);
              newHeight = currentHeight; // Keep height unchanged
              newX = rightEdgeX - newWidth; // Adjust X to keep right edge fixed
              newY = startY; // Keep Y position unchanged
              break;

            case "bottom":
              // Resize from bottom edge - only height changes, left/top/right stay fixed
              newWidth = currentWidth; // Keep width unchanged
              newHeight = Math.max(50, clientY - startY);
              newX = startX; // Keep X position unchanged
              newY = startY; // Keep Y position unchanged
              break;

            case "top":
              // Resize from top edge - only top side moves, left/bottom/right stay fixed
              const bottomEdgeY = startY + currentHeight;
              newWidth = currentWidth; // Keep width unchanged
              newHeight = Math.max(50, bottomEdgeY - clientY);
              newX = startX; // Keep X position unchanged
              newY = bottomEdgeY - newHeight; // Adjust Y to keep bottom edge fixed
              break;

            // Corner handles - opposite corner stays fixed
            case "bottom-right":
              newWidth = Math.max(50, clientX - startX);
              newHeight = newWidth / element.aspectRatio;
              break;

            case "bottom-left":
              newWidth = Math.max(50, startX + currentWidth - clientX);
              newHeight = newWidth / element.aspectRatio;
              newX = clientX;
              newY = startY;
              break;

            case "top-right":
              newWidth = Math.max(50, clientX - startX);
              newHeight = newWidth / element.aspectRatio;
              newX = startX;
              newY = startY + currentHeight - newHeight;
              break;

            case "top-left":
              newWidth = Math.max(50, startX + currentWidth - clientX);
              newHeight = newWidth / element.aspectRatio;
              newX = clientX;
              newY = startY + currentHeight - newHeight;
              break;

            default:
              break;
          }

          onUpdate({
            ...element,
            position: { x: newX, y: newY },
            width: newWidth,
            height: newHeight,
          });
        }
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
      }
      if (isResizing) {
      }
      setIsDragging(false);
      setIsResizing(false);
      setResizeHandle(null);
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("touchmove", handleMouseMove, { passive: false });
      document.addEventListener("mouseup", handleMouseUp);
      document.addEventListener("touchend", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, element, onUpdate, resizeHandle]);

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      const selectedText = selection?.toString()?.trim();

      if (selectedText && elementRef.current?.contains(selection?.anchorNode as Node)) {
        onTextSelect?.(selectedText);
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);

    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [element, onTextSelect]);

  const renderContent = () => {
    switch (element.type) {
      case "image":
        return (
          <img
            src={element.src}
            alt="Uploaded"
            className="w-full h-full object-contain pointer-events-none"
            draggable={false}
          />
        );

      case "pdf":
        return (
          <div className="document-viewer w-full h-full bg-white border border-gray-200 rounded shadow-sm flex flex-col">
            <div className="flex-1 overflow-auto p-4">
              <Worker workerUrl="/pdf.worker.min.js">
                <Viewer fileUrl={element.src} />
              </Worker>
            </div>
          </div>
        );

      case "file":
        return (
          <div className="document-viewer w-full h-full bg-white border border-gray-200 rounded shadow-sm flex flex-col">
            <div className="flex-1 p-4">
              <div
                className="file-viewer w-full h-full text-gray-800"
                style={{
                  fontSize: 14,
                  lineHeight: 1.6,
                  userSelect: "text",
                }}
              >
                {typeof element.text === "string" ? element.text : ""}
              </div>
            </div>
          </div>
        );

      case "text":
        return (
          <div
            className="w-full h-full object-contain"
            style={{
              overflow: "auto",
              whiteSpace: "pre-wrap",
              padding: "12px",
              backgroundColor: "#ebeef3ff",
              fontSize: 14,
              lineHeight: 1.6,
              userSelect: "text",
            }}
          >
            {typeof element.text === "string" ? element.text : ""}
          </div>
        );

      case "video":
        if (element.youtubeId) {
          return (
            <iframe
              src={`https://www.youtube.com/embed/${element.youtubeId}?enablejsapi=1&autoplay=1&controls=1`}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          );
        } else {
          return (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 pointer-events-auto">
              {isVideoLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75 z-10">
                  <div className="text-gray-600 text-sm">Loading video...</div>
                </div>
              )}
              <video
                ref={videoRef}
                src={element.src}
                className="max-w-full max-h-full object-contain"
                controls
                muted
                preload="metadata"
                crossOrigin="anonymous"
                autoPlay
                onMouseDown={(e) => {
                  // Only prevent propagation for actual video controls
                  const target = e.target as HTMLElement;
                  const isControl =
                    target.closest("button") ||
                    target.closest("input") ||
                    target.closest("progress") ||
                    target.closest("track") ||
                    target.tagName === "BUTTON" ||
                    target.tagName === "INPUT";

                  if (isControl) {
                    e.stopPropagation();
                  }
                  // Don't stop propagation for the video element itself - let parent handle dragging
                }}
                onTouchStart={(e) => {
                  // Handle touch events for video
                  const target = e.target as HTMLElement;
                  const isControl =
                    target.closest("button") ||
                    target.closest("input") ||
                    target.closest("progress") ||
                    target.closest("track") ||
                    target.tagName === "BUTTON" ||
                    target.tagName === "INPUT";

                  if (isControl) {
                    e.stopPropagation();
                  }
                }}
                onLoadedMetadata={() => {
                  setIsVideoLoading(false);
                  // Update aspect ratio if video metadata loads after element creation
                  if (videoRef.current) {
                    const video = videoRef.current;
                    const aspectRatio = video.videoWidth / video.videoHeight;

                    if (aspectRatio && aspectRatio !== element.aspectRatio) {
                      onUpdate({
                        ...element,
                        aspectRatio,
                        height: element.width / aspectRatio,
                      });
                    }
                  }
                }}
                onError={(e) => {
                  setIsVideoLoading(false);
                  // Show error message to user
                  const videoElement = e.target as HTMLVideoElement;
                  if (videoElement) {
                    videoElement.style.display = "none";
                    const errorDiv = document.createElement("div");
                    errorDiv.className = "text-red-500 text-center p-4";
                    errorDiv.textContent = "Video could not be loaded. Please check the file format.";
                    videoElement.parentElement?.appendChild(errorDiv);
                  }
                }}
                onLoadStart={() => {
                  setIsVideoLoading(true);
                }}
                onCanPlay={() => {
                  setIsVideoLoading(false);
                }}
                onLoadedData={() => {}}
              />
            </div>
          );
        }

      default:
        return null;
    }
  };

  return (
    <>
      <div
        ref={elementRef}
        data-media-element="true"
        className={`absolute cursor-move ${isSelected ? "ring-2 ring-blue-500" : ""}`}
        style={{
          left: element.position.x,
          top: element.position.y,
          width: element.width,
          height: element.height,
          transform: `rotate(${element.rotation || 0}deg)`,
          zIndex: isSelected ? 50 : 20,
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
      >
        {renderContent()}
        {isSelected && (
          <>
            {/* Corner resize handles */}
            <div
              className="absolute -top-1 -left-1 w-2 h-2 rounded-2xl bg-blue-500 cursor-nwse-resize z-30"
              onMouseDown={handleResizeMouseDown("top-left")}
              onTouchStart={handleResizeMouseDown("top-left")}
            />
            <div
              className="absolute -top-1 -right-1 w-2 h-2 rounded-2xl bg-blue-500 cursor-nesw-resize z-30"
              onMouseDown={handleResizeMouseDown("top-right")}
              onTouchStart={handleResizeMouseDown("top-right")}
            />
            <div
              className="absolute -bottom-1 -left-1 w-2 h-2 rounded-2xl bg-blue-500 cursor-nesw-resize z-30"
              onMouseDown={handleResizeMouseDown("bottom-left")}
              onTouchStart={handleResizeMouseDown("bottom-left")}
            />
            <div
              className="absolute -bottom-1 -right-1 w-2 h-2 rounded-2xl bg-blue-500 cursor-nwse-resize z-30"
              onMouseDown={handleResizeMouseDown("bottom-right")}
              onTouchStart={handleResizeMouseDown("bottom-right")}
            />

            {/* Edge resize handles - small squares */}
            {/* Top edge */}
            <div
              className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-2xl cursor-ns-resize z-25"
              onMouseDown={handleResizeMouseDown("top")}
              onTouchStart={handleResizeMouseDown("top")}
            />
            {/* Right edge */}
            <div
              className="absolute top-1/2 -right-1 transform -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-2xl cursor-ew-resize z-25"
              onMouseDown={handleResizeMouseDown("right")}
              onTouchStart={handleResizeMouseDown("right")}
            />
            {/* Bottom edge */}
            <div
              className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-2xl cursor-ns-resize z-25"
              onMouseDown={handleResizeMouseDown("bottom")}
              onTouchStart={handleResizeMouseDown("bottom")}
            />
            {/* Left edge */}
            <div
              className="absolute top-1/2 -left-1 transform -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-2xl cursor-ew-resize z-25"
              onMouseDown={handleResizeMouseDown("left")}
              onTouchStart={handleResizeMouseDown("left")}
            />

            {/* Rotate icon */}
            <button
              className="absolute -top-4 right-6 w-6 h-6 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-blue-100 z-20"
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={handleRotate}
              onTouchEnd={handleRotate}
              title="Rotate"
            >
              {/* Simple rotate SVG */}
              <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
                <path d="M8 2v2.5a.5.5 0 0 0 .5.5H11" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M13.5 8A5.5 5.5 0 1 1 8 2" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            {/* Delete icon */}
            <button
              className="absolute -top-4 right-0 w-6 h-6 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-red-100 z-20"
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={handleDelete}
              onTouchEnd={handleDelete}
              title="Delete"
            >
              {/* Simple trash SVG */}
              <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
                <rect x="6" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
                <rect x="9" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
                <rect x="3" y="4" width="10" height="1.5" rx=".75" fill="#dc2626" />
                <rect x="5" y="2" width="6" height="1.5" rx=".75" fill="#dc2626" />
                <rect x="4" y="5" width="8" height="8" rx="2" stroke="#dc2626" strokeWidth="1.2" />
              </svg>
            </button>
          </>
        )}

        <MediaElementActions onAction={handleAction} elementData={element} isPlayingAudio={isPlayingAudio} />
      </div>
      {audioUrl && (
        <AudioPlayer src={audioUrl} onClose={handleCloseAudioPlayer} onPlayStateChange={setIsPlayingAudio} />
      )}
      {languageData !== null && languageData !== undefined && languageData !== "" && showTranslation && (
        <TranslationDisplay translatedText={languageData} onClose={() => setShowTranslation(false)} />
      )}
    </>
  );
};