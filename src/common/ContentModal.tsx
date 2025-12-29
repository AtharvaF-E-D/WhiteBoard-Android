import React, { useState, useEffect, JSX } from "react"
import { IoMdClose } from "react-icons/io"
import { searchTextWithGemini } from "./gemini"
import { searchImages } from "./googleSearch"
import { searchVideos } from "./youtube"
import { useDraggedFile } from "./DraggedFileProvider"
import { RESOURCES_STRUCTURE } from "./resourcesStructure"
import { FaImage, FaVideo } from "react-icons/fa6"
import { FaHome, FaRegFileAlt, FaSearch } from "react-icons/fa"

interface ContentModalProps {
  isOpen: boolean
  onClose: () => void
}

interface ImageResult {
  link: string
  title: string
}

interface VideoResult {
  id: { videoId: string }
  snippet: {
    title: string
    thumbnails: { default: { url: string } }
  }
}

interface TouchDragState {
  active: boolean;
  elementType: string;
  data: any;
  startX: number;
  startY: number;
}

interface TextResult {
  title: string
  content: string
}

type TabId = "all" | "cloud" | "book" | "curriculum"
type SubmenuId = "image" | "video" | "text"

const TABS = [
  { id: "all" as TabId, label: "All" },
  { id: "cloud" as TabId, label: "Cloud Search" },
  { id: "book" as TabId, label: "Book Search" },
  { id: "curriculum" as TabId, label: "Curriculum" },
]

const SUBMENU = [
  { id: "image" as SubmenuId, label: "Image" },
  { id: "video" as SubmenuId, label: "Video" },
  { id: "text" as SubmenuId, label: "Text" },
]

const subMenuIcons: Record<SubmenuId, JSX.Element> = {
  image: <FaImage className="w-4 h-4" />,
  video: <FaVideo className="w-4 h-4" />,
  text: <FaRegFileAlt className="w-4 h-4" />,
}

const DUMMY_IMAGES: ImageResult[] = [
  {
    link: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    title: "Forest",
  },
  {
    link: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca",
    title: "Mountains",
  },
  {
    link: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308",
    title: "River",
  },
  {
    link: "https://images.unsplash.com/photo-1502082553048-f009c37129b9",
    title: "Desert",
  },
]

const DUMMY_VIDEOS: VideoResult[] = [
  {
    id: { videoId: "dQw4w9WgXcQ" },
    snippet: {
      title: "Never Gonna Give You Up",
      thumbnails: {
        default: { url: "https://img.youtube.com/vi/dQw4w9WgXcQ/default.jpg" },
      },
    },
  },
  {
    id: { videoId: "3JZ_D3ELwOQ" },
    snippet: {
      title: "Mark Ronson - Uptown Funk",
      thumbnails: {
        default: { url: "https://img.youtube.com/vi/3JZ_D3ELwOQ/default.jpg" },
      },
    },
  },
  {
    id: { videoId: "OWFBqiUgspg" },
    snippet: {
      title: "Bruno Mars - 24K Magic",
      thumbnails: {
        default: { url: "https://img.youtube.com/vi/OWFBqiUgspg/default.jpg" },
      },
    },
  },
]

const DUMMY_TEXTS: TextResult[] = [
  {
    title: "Collaborate Efficiently",
    content: "This interactive whiteboard allows you to seamlessly collaborate with your team by drawing, adding notes, and inserting media. Use the toolbar to access various tools and start creating rich, visual content together.",
  },
]

const ContentModal: React.FC<ContentModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>("all")
  const [search, setSearch] = useState("")
  const [activeSubmenu, setActiveSubmenu] = useState<SubmenuId>("image")

  // Gemini search state
  const [geminiResult, setGeminiResult] = useState<string>("")
  const [geminiLoading, setGeminiLoading] = useState(false)
  const [geminiError, setGeminiError] = useState<string | null>(null)

  // Image search state
  const [imageResults, setImageResults] = useState<ImageResult[]>([])
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)

  // Video search state
  const [videoResults, setVideoResults] = useState<VideoResult[]>([])
  const [videoLoading, setVideoLoading] = useState(false)
  const [videoError, setVideoError] = useState<string | null>(null)

  // Resources navigation state
  const [currentPath, setCurrentPath] = useState<string>("/resources")
  const [navigationHistory, setNavigationHistory] = useState<string[]>(["/resources"])

  const { setDraggedFile } = useDraggedFile()

  const [touchDragState, setTouchDragState] = useState<TouchDragState | null>(null);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);

  // Text search effect
  useEffect(() => {
    if (activeSubmenu === "text" && search.trim() && isOpen) {
      setGeminiLoading(true)
      setGeminiError(null)
      setGeminiResult("")

      searchTextWithGemini(search)
        .then(setGeminiResult)
        .catch(() => setGeminiError("Error fetching from Gemini API"))
        .finally(() => setGeminiLoading(false))
    } else {
      setGeminiResult("")
      setGeminiError(null)
      setGeminiLoading(false)
    }
  }, [search, activeSubmenu, isOpen])

  // Image search effect
  useEffect(() => {
    if (activeSubmenu === "image" && search.trim() && isOpen) {
      setImageLoading(true)
      setImageError(null)
      setImageResults([])

      searchImages(search)
        .then(setImageResults)
        .catch(() => setImageError("Error fetching images"))
        .finally(() => setImageLoading(false))
    } else {
      setImageResults([])
      setImageError(null)
      setImageLoading(false)
    }
  }, [search, activeSubmenu, isOpen])

  // Video search effect
  useEffect(() => {
    if (activeSubmenu === "video" && search.trim() && isOpen) {
      setVideoLoading(true)
      setVideoError(null)
      setVideoResults([])

      searchVideos(search)
        .then(setVideoResults)
        .catch(() => setVideoError("Error fetching videos"))
        .finally(() => setVideoLoading(false))
    } else {
      setVideoResults([])
      setVideoError(null)
      setVideoLoading(false)
    }
  }, [search, activeSubmenu, isOpen])

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId)
    if (tabId === "book") {
      setActiveSubmenu("image")
    }
  }

  useEffect(() => {
  return () => {
    // Clean up any pending timers when component unmounts
    if (longPressTimer) {
      clearTimeout(longPressTimer);
    }
  };
}, [longPressTimer]);

  const getCurrentFolderContents = () => {
    if (currentPath === "/resources") {
      return RESOURCES_STRUCTURE.children || []
    }

    // Find the folder based on current path
    const pathParts = currentPath.split("/").filter((part) => part)
    let currentFolder = RESOURCES_STRUCTURE

    for (const part of pathParts) {
      if (part === "resources") continue
      const found = currentFolder.children?.find((child) => child.name === part)
      if (found) {
        currentFolder = found
      }
    }
    return currentFolder.children || []
  }

  const handleFolderClick = (folderName: string) => {
    const newPath = currentPath === "/resources" ? `/resources/${folderName}` : `${currentPath}/${folderName}`
    setCurrentPath(newPath)
    setNavigationHistory((prev) => [...prev, newPath])
  }

  const handleBackClick = () => {
    if (navigationHistory.length > 1) {
      const newHistory = navigationHistory.slice(0, -1)
      const newPath = newHistory[newHistory.length - 1]
      setCurrentPath(newPath)
      setNavigationHistory(newHistory)
    }
  }

  const handleHomeClick = () => {
    setCurrentPath("/resources")
    setNavigationHistory(["/resources"])
  }

  const handleTouchStart = (e: React.TouchEvent, item: any, type: 'image' | 'video' | 'text' | 'pdf') => {
  e.stopPropagation();
  
  // Start long press timer
  const timer = setTimeout(() => {
    const touch = e.touches[0];
    setTouchDragState({
      active: true,
      elementType: type,
      data: item,
      startX: touch.clientX,
      startY: touch.clientY
    });
    
    // Add null check
    const target = e.currentTarget as HTMLElement;
    if (target) {
      target.style.transform = 'scale(0.95)';
      target.style.opacity = '0.8';
    }
    
  }, 500);
  
  setLongPressTimer(timer);
};

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchDragState) return;
    e.preventDefault();
    
    // Update drag position if needed for visual feedback
    // You could show a custom drag image here
  };

 const handleTouchEnd = (e: React.TouchEvent) => {
  // Clear long press timer if it hasn't fired yet
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    setLongPressTimer(null);
  }
  
  if (!touchDragState) return;
  
  const touch = e.changedTouches[0];
  const dropX = touch.clientX;
  const dropY = touch.clientY;
  
  // Dispatch a custom drop event
  const dropEvent = new CustomEvent('content-drop', {
    detail: {
      type: touchDragState.elementType,
      data: touchDragState.data,
      x: dropX,
      y: dropY
    }
  });
  
  window.dispatchEvent(dropEvent);
  
  // Add null check
  const target = e.currentTarget as HTMLElement;
  if (target) {
    target.style.transform = '';
    target.style.opacity = '';
  }
  
  setTouchDragState(null);
};

  const handleTouchCancel = (e: React.TouchEvent) => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    setLongPressTimer(null);
  }
  
  if (touchDragState) {
    // Add null check
    const target = e.currentTarget as HTMLElement;
    if (target) {
      target.style.transform = '';
      target.style.opacity = '';
    }
    setTouchDragState(null);
  }
};

  const getBreadcrumbPath = () => {
    return navigationHistory.map((path, index) => {
      let name = path.split("/").pop() || "Home"
      return { name, path, isLast: index === navigationHistory.length - 1 }
    })
  }

  const currentContents = getCurrentFolderContents()

  const renderImageGrid = (images: ImageResult[]) => (
    <ul className="grid grid-cols-2 gap-2">
      {images.map((item) => (
        <li
          key={item.link}
          className="mb-1 p-1 border rounded hover:bg-orange-700 flex flex-col items-center cursor-grab touch-pan-x touch-pan-y"
          draggable={true}
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", item.link)
            e.dataTransfer.setData("media-type", "image")
            e.dataTransfer.effectAllowed = "copy"
          }}
          onTouchStart={(e) => handleTouchStart(e, item, 'image')}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          style={{ transition: 'all 0.2s ease' }}
        >
          <img src={item.link} alt={item.title} className="w-30 h-30 object-contain rounded mb-1 pointer-events-none" />
          <span className="font-semibold text-xs text-center truncate w-full pointer-events-none">{item.title}</span>
          {touchDragState?.active && touchDragState.data.link === item.link && (
            <div className="absolute inset-0 border-2 border-blue-500 rounded bg-blue-500 bg-opacity-20 pointer-events-none" />
          )}
        </li>
      ))}
    </ul>
  );

  const renderVideoGrid = (videos: VideoResult[]) => (
    <ul className="grid grid-cols-2 gap-2">
      {videos.map((item) => (
        <li
          key={item.id.videoId}
          className="mb-1 p-1 border rounded hover:bg-orange-700 cursor-grab flex flex-col items-center touch-pan-x touch-pan-y"
          draggable={true}
          onDragStart={(e) => {
            const youtubeUrl = `https://www.youtube.com/watch?v=${item.id.videoId}`
            e.dataTransfer.setData("text/plain", youtubeUrl)
            e.dataTransfer.setData("media-type", "youtube")
            e.dataTransfer.setData("youtube-id", item.id.videoId)
            e.dataTransfer.setData("video-title", item.snippet.title)
            e.dataTransfer.effectAllowed = "copy"
          }}
          onTouchStart={(e) => handleTouchStart(e, item, 'video')}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          style={{ transition: 'all 0.2s ease' }}
        >
          <img src={item.snippet.thumbnails.default.url} alt={item.snippet.title} className="w-full h-20 object-cover rounded mb-2 pointer-events-none" draggable={false} />
          <span className="font-semibold text-xs text-center truncate w-full pointer-events-none">{item.snippet.title}</span>
          {touchDragState?.active && touchDragState.data.id.videoId === item.id.videoId && (
            <div className="absolute inset-0 border-2 border-blue-500 rounded bg-blue-500 bg-opacity-20 pointer-events-none" />
          )}
        </li>
      ))}
    </ul>
  );

  const renderTextList = (texts: TextResult[]) => (
  <ul>
    {texts.map((item, idx) => (
      <li 
        key={idx} 
        className="mb-1 p-2 border rounded hover:bg-orange-700 cursor-grab touch-pan-x touch-pan-y relative"
        draggable={true}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", item.content)
          e.dataTransfer.setData("media-type", "text")
          e.dataTransfer.setData("text-title", item.title)
          e.dataTransfer.effectAllowed = "copy"
        }}
        onTouchStart={(e) => handleTouchStart(e, item, 'text')}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        style={{ transition: 'all 0.2s ease' }}
      >
        <div className="font-semibold text-sm">{item.title}</div>
        <div className="text-xs text-gray-400 truncate">{item.content}</div>
        {touchDragState?.active && 
         touchDragState.elementType === 'text' && 
         touchDragState.data.content === item.content && (
          <div className="absolute inset-0 border-2 border-blue-500 rounded bg-blue-500 bg-opacity-20 pointer-events-none" />
        )}
      </li>
    ))}
  </ul>
)

  const renderImageSection = () => (
    <div>
      <div className="mb-1 text-xs text-white font-medium">Google Image Search:</div>
      {imageError && <div className="text-xs text-red-500">{imageError}</div>}
      {!imageLoading && !imageError && search.trim() === "" && renderImageGrid(DUMMY_IMAGES)}
      {!imageLoading && !imageError && search.trim() !== "" && imageResults.length > 0 && renderImageGrid(imageResults)}
      {!imageLoading && !imageError && search.trim() !== "" && imageResults.length === 0 && <div className="text-gray-400 text-center py-2 text-xs">No images found.</div>}
    </div>
  )

  const renderVideoSection = () => (
    <div>
      <div className="mb-1 text-xs text-white font-medium">YouTube Video Search:</div>
      {videoLoading && <div className="text-xs text-blue-500">Searching videos...</div>}
      {videoError && <div className="text-xs text-red-500">{videoError}</div>}
      {!videoLoading && !videoError && search.trim() === "" && renderVideoGrid(DUMMY_VIDEOS)}
      {!videoLoading && !videoError && search.trim() !== "" && videoResults.length > 0 && renderVideoGrid(videoResults)}
      {!videoLoading && !videoError && search.trim() !== "" && videoResults.length === 0 && <div className="text-gray-400 text-center py-2 text-xs">No videos found.</div>}
    </div>
  )

const renderTextSection = () => (
  <div>
    <div className="mb-1 text-xs text-white font-medium">Gemini Text Search:</div>
    {geminiError && <div className="text-xs text-red-500">{geminiError}</div>}
    {!geminiLoading && !geminiError && search.trim() === "" && (
      <div className="space-y-2">
        {DUMMY_TEXTS.map((item, idx) => (
          <div
            key={idx}
            className="text-base text-gray-700 whitespace-pre-line border rounded p-2 bg-gray-300 cursor-grab touch-pan-x touch-pan-y relative"
            draggable={true}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", item.content)
              e.dataTransfer.setData("media-type", "text")
              e.dataTransfer.setData("text-title", item.title)
              e.dataTransfer.effectAllowed = "copy"
            }}
            onTouchStart={(e) => handleTouchStart(e, item, 'text')}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            style={{ transition: 'all 0.2s ease' }}
          >
            <div className="font-semibold text-sm mb-1">{item.title}</div>
            <div className="text-xs">{item.content}</div>
            {touchDragState?.active && 
             touchDragState.elementType === 'text' && 
             touchDragState.data.content === item.content && (
              <div className="absolute inset-0 border-2 border-blue-500 rounded bg-blue-500 bg-opacity-20 pointer-events-none" />
            )}
          </div>
        ))}
      </div>
    )}
    {!geminiLoading && !geminiError && search.trim() !== "" && geminiResult && (
      <div
        className="text-xs text-gray-700 whitespace-pre-line border rounded p-2 bg-gray-50 mt-1 cursor-grab touch-pan-x touch-pan-y relative"
        draggable={true}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", geminiResult)
          e.dataTransfer.setData("media-type", "text")
          e.dataTransfer.setData("text-title", "Gemini Search Result")
          e.dataTransfer.effectAllowed = "copy"
        }}
        onTouchStart={(e) => handleTouchStart(e, { content: geminiResult, title: "Gemini Search Result" }, 'text')}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        style={{ transition: 'all 0.2s ease' }}
      >
        {geminiResult}
        {touchDragState?.active && 
         touchDragState.elementType === 'text' && 
         touchDragState.data.content === geminiResult && (
          <div className="absolute inset-0 border-2 border-blue-500 rounded bg-blue-500 bg-opacity-20 pointer-events-none" />
        )}
      </div>
    )}
    {!geminiLoading && !geminiError && search.trim() !== "" && !geminiResult && (
      <div className="text-gray-400 text-center py-2 text-xs">No text found.</div>
    )}
  </div>
)

  const renderResourcesSection = () => (
    <div>
      {/* Path display at the top */}
      <div className="mb-3 p-2 bg-gray-700 rounded text-sm text-gray-700">
        {/* Breadcrumb navigation */}
        <div className="flex items-center text-sm border-b-2 pb-2 mb-3">
          <FaHome className="mr-3 w-4 h-4 text-white cursor-pointer" onClick={handleHomeClick} />
          {getBreadcrumbPath().map((item, index) => (
            <div key={index} className="flex items-center">
              <button
                onClick={() => {
                  const newHistory = navigationHistory.slice(0, index + 1)
                  setCurrentPath(item.path)
                  setNavigationHistory(newHistory)
                }}
                className={`px-2 py-1 rounded bg-blue-600 transition-colors ${item.isLast ? "text-white font-medium bg-blue-50" : "text-white hover:text-white"} mr-3`}>
                {item.name}
              </button>
              {!item.isLast && (
                <button
                  onClick={() => {
                    const newHistory = navigationHistory.slice(0, index + 1)
                    setCurrentPath(item.path)
                    setNavigationHistory(newHistory)
                  }}
                  className="ml-1 mr-1 text-white hover:text-red-500 text-sm font-bold"
                  title="Remove from path">
                  {">"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Back button if not in root */}
      {navigationHistory.length > 1 && (
        <button onClick={handleBackClick} className="mb-2 px-3 py-1 text-sm bg-gray-700 hover:bg-gray-500 rounded flex items-center">
          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20" className="mr-1">
            <path d="M15 8a1 1 0 0 0-1-1H6.414l2.293-2.293a1 1 0 1 0-1.414-1.414l-4 4a1 1 0 0 0 0 1.414l4 4a1 1 0 1 0 1.414-1.414L6.414 9H14a1 1 0 0 0 1-1z" />
          </svg>
          Back
        </button>
      )}

      {/* Render folders from resources structure */}
      {currentContents.length > 0 ? (
        <div className="grid grid-cols-4 gap-3 p-2">
          {currentContents.map((item, index) => (
            <div
              key={index}
              className="flex flex-col items-center cursor-pointer p-2 rounded-lg hover:bg-orange-700 border border-gray-200"
              onClick={() => handleFolderClick(item.name)}
            >
              {/* Folder icon */}
              <div className="w-16 h-16 mb-2 flex items-center justify-center bg-yellow-500 rounded">
                <span className="text-white font-bold text-xs">FD</span>
              </div>
              <span className="text-sm text-center font-medium truncate w-full">{item.name}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400">
          No content available in this folder
        </div>
      )}
    </div>
  )

  const renderSubmenuContent = () => {
    switch (activeSubmenu) {
      case "image":
        return renderImageSection()
      case "video":
        return renderVideoSection()
      case "text":
        return renderTextSection()
      default:
        return null
    }
  }

  const renderTabs = () => (
    <div className="flex mb-2">
      {TABS.map((tab) => (
        <button key={tab.id} className={`px-2 py-1 -mb-px border-b-2 transition-colors duration-150 text-base ${activeTab === tab.id ? "border-orange-700 text-orange-700 font-semibold" : "border-transparent text-gray-300"}`} onClick={() => handleTabChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  )

  const renderSubmenu = () => (
    <div className="flex flex-col w-28 border-r pr-2 mr-2">
      {SUBMENU.map((item) => (
        <button
          key={item.id}
          className={`flex items-center gap-2 whitespace-nowrap w-full py-1 px-2 mb-1 rounded text-sm text-left transition-colors duration-150
            ${activeSubmenu === item.id ? "bg-orange-700 text-white font-semibold" : "text-gray-300 hover:bg-gray-700 hover:text-white"}`}
          onClick={() => setActiveSubmenu(item.id)}>
          <span className="flex-shrink-0">{subMenuIcons[item.id]}</span>
          <span className="truncate">{item.label}</span>
        </button>
      ))}
    </div>
  )

  if (!isOpen) return null

  return (
    <div className="absolute bottom-20 left-1/3 -translate-x-1/2 bg-gray-800 rounded-lg shadow-xl p-4 min-w-[520px] max-w-[420px] flex flex-col gap-2 border border-gray-200 z-30 animate-fade-in h-96 text-white">
      {/* Close button */}
      <button className="absolute -top-5 -right-5 bg-white rounded-full p-1 shadow-md text-gray-400 hover:text-gray-700" onClick={onClose}>
        <IoMdClose size={18} />
      </button>

      {/* Tabs */}
      {renderTabs()}

      {activeTab !== "book" && (
        <div className="relative w-full">
          <FaSearch className="absolute left-3 top-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
          {/* Search bar */}
          <input type="text" placeholder="Search for content" className="w-full bg-gray-700 border rounded pl-10 pr-2 py-1 mb-2 focus:outline-none text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === "book" ? (
          renderResourcesSection()
        ) : (
          <div className="flex min-h-0 h-full">
            {/* Submenu */}
            {renderSubmenu()}

            {/* Submenu content */}
            <div className="flex-1 pl-2 overflow-y-auto h-full">{renderSubmenuContent()}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ContentModal