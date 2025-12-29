import React, { useState, useEffect, useRef } from "react"
import toast from "react-hot-toast"

interface SharePanelProps {
  onClose: () => void
}

const SharePanel: React.FC<SharePanelProps> = ({ onClose }) => {
  const [shareLinkEnabled, setShareLinkEnabled] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  const dragStartPos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node) && !isDragging) {
        onClose()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("touchstart", handleClickOutside)
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("touchstart", handleClickOutside)
    }
  }, [onClose, isDragging])

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    }
    e.preventDefault()
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return
    setPosition({
      x: e.clientX - dragStartPos.current.x,
      y: e.clientY - dragStartPos.current.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Touch drag handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    setIsDragging(true)
    dragStartPos.current = {
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    }
    e.stopPropagation()
  }

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return
    const touch = e.touches[0]
    setPosition({
      x: touch.clientX - dragStartPos.current.x,
      y: touch.clientY - dragStartPos.current.y
    })
    e.preventDefault()
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.addEventListener('touchmove', handleTouchMove, { passive: false })
      document.addEventListener('touchend', handleTouchEnd)
    } else {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
    }
  }, [isDragging])

  const copyLink = () => {
    const link = "https://example.com/yourwhiteboard"
    navigator.clipboard.writeText(link).then(() => {
      toast.success("Copied!!!")
    })
    onClose()
  }

  return (
    <div
      ref={panelRef}
      className="absolute bg-white shadow-lg rounded-lg w-72 p-4 z-30 cursor-move select-none"
      style={{ 
        minWidth: "288px",
        transform: `translate(${position.x}px, ${position.y}px)`,
        touchAction: isDragging ? 'none' : 'auto'
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* Draggable header area */}
      <div 
        className="flex justify-between items-center mb-2 cursor-move"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <h3 className="text-lg font-semibold select-none">Share</h3>
        <button
          onClick={onClose}
          onTouchEnd={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onClose()
          }}
          aria-label="Close share panel"
          className="text-gray-400 hover:text-gray-700 text-2xl leading-none p-1 touch-manipulation"
          style={{ touchAction: "manipulation" }}
        >
          ×
        </button>
      </div>

      <p className="text-sm mb-4">Create a link to this Whiteboard</p>
      <p className="text-sm mb-4">
        Turn on share link to create a link to this Whiteboard which can be shared via personal or organisation accounts.
      </p>

      <label className="flex items-center space-x-2 mb-4">
        <input
          type="checkbox"
          checked={shareLinkEnabled}
          onChange={() => setShareLinkEnabled(!shareLinkEnabled)}
          onTouchEnd={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setShareLinkEnabled(!shareLinkEnabled)
          }}
          className="rounded cursor-pointer touch-manipulation"
          style={{ touchAction: "manipulation" }}
        />
        <span className="text-sm">Share link</span>
      </label>

      {shareLinkEnabled && (
        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded touch-manipulation"
          onClick={copyLink}
          onTouchEnd={(e) => {
            e.preventDefault()
            e.stopPropagation()
            copyLink()
          }}
          disabled={!shareLinkEnabled}
          style={{ touchAction: "manipulation" }}
        >
          Copy link
        </button>
      )}
    </div>
  )
}

export default SharePanel