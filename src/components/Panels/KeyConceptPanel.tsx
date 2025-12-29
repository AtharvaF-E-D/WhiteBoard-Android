import React, { useState, useEffect } from "react"
import { IoMdClose } from "react-icons/io"

interface KeyConceptData {
  key_terms: string[]
  key_points: string[]
}

interface KeyConceptProps {
  keyConceptData: KeyConceptData
  onClose: () => void
}

const KeyConceptPanel: React.FC<KeyConceptProps> = ({ keyConceptData, onClose }) => {
  // Position, Size, Rotation state
  const [pos, setPos] = useState({ x: 750, y: 70 })
  const [size, setSize] = useState({ width: 360, height: 400 })
  const [rotation, setRotation] = useState(0)

  // Dragging state
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // Resizing state
  const [isResizing, setIsResizing] = useState(false)
  const [resizeCorner, setResizeCorner] = useState<"top-left" | "top-right" | "bottom-left" | "bottom-right" | null>(null)

  // Unified mouse/touch move handler
  const handlePointerMove = (clientX: number, clientY: number) => {
    if (isDragging) {
      setPos({
        x: clientX - dragStart.x,
        y: clientY - dragStart.y,
      })
    } else if (isResizing && resizeCorner) {
      let { width, height } = size
      let { x, y } = pos
      const minSize = 200

      switch (resizeCorner) {
        case "bottom-right":
          width = Math.max(minSize, clientX - pos.x)
          height = Math.max(minSize, clientY - pos.y)
          break
        case "bottom-left":
          width = Math.max(minSize, width + (x - clientX))
          height = Math.max(minSize, clientY - pos.y)
          x = clientX
          break
        case "top-right":
          width = Math.max(minSize, clientX - pos.x)
          height = Math.max(minSize, height + (y - clientY))
          y = clientY
          break
        case "top-left":
          width = Math.max(minSize, width + (x - clientX))
          height = Math.max(minSize, height + (y - clientY))
          x = clientX
          y = clientY
          break
      }

      setSize({ width, height })
      setPos({ x, y })
    }
  }

  const handlePointerEnd = () => {
    setIsDragging(false)
    setIsResizing(false)
    setResizeCorner(null)
    document.body.style.userSelect = ''
    document.body.style.touchAction = ''
  }

  // Mouse event handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY)
    }

    const handleMouseUp = () => {
      handlePointerEnd()
    }

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, isResizing, dragStart, resizeCorner, pos, size])

  // Touch event handlers
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging && !isResizing) return
      e.preventDefault()
      const touch = e.touches[0]
      handlePointerMove(touch.clientX, touch.clientY)
    }

    const handleTouchEnd = () => {
      handlePointerEnd()
    }

    if (isDragging || isResizing) {
      document.addEventListener("touchmove", handleTouchMove, { passive: false })
      document.addEventListener("touchend", handleTouchEnd)
      document.addEventListener("touchcancel", handleTouchEnd)
    }
    return () => {
      document.removeEventListener("touchmove", handleTouchMove)
      document.removeEventListener("touchend", handleTouchEnd)
      document.removeEventListener("touchcancel", handleTouchEnd)
    }
  }, [isDragging, isResizing, dragStart, resizeCorner, pos, size])

  // Start drag only on header drag area
  const handlePointerStart = (clientX: number, clientY: number, target: HTMLElement) => {
    if (target.closest(".resize-handle") || target.tagName === "BUTTON" || target.closest("button") || target.closest(".content-area")) {
      return
    }
    if (target.closest(".drag-header")) {
      setIsDragging(true)
      setDragStart({ x: clientX - pos.x, y: clientY - pos.y })
      document.body.style.userSelect = 'none'
      document.body.style.touchAction = 'none'
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    handlePointerStart(e.clientX, e.clientY, e.target as HTMLElement)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation()
    const touch = e.touches[0]
    handlePointerStart(touch.clientX, touch.clientY, e.target as HTMLElement)
  }

  // Resize handlers
  const handleResizePointerStart = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (clientX: number, clientY: number) => {
    setIsResizing(true)
    setResizeCorner(corner)
    document.body.style.userSelect = 'none'
    document.body.style.touchAction = 'none'
  }

  const handleResizeMouseDown = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    handleResizePointerStart(corner)(e.clientX, e.clientY)
  }

  const handleResizeTouchStart = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (e: React.TouchEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const touch = e.touches[0]
    handleResizePointerStart(corner)(touch.clientX, touch.clientY)
  }

  // Rotate the panel 90 degrees clockwise
  const handleRotate = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setRotation((r) => (r + 90) % 360)
  }

  // Delete / Close
  const handleDelete = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onClose()
  }

  if (!keyConceptData) return null

  return (
    <div
      style={{
        position: "absolute",
        top: pos.y,
        left: pos.x,
        width: size.width,
        height: size.height,
        border: "2px solid #3a86ff",
        background: "white",
        transform: `rotate(${rotation}deg)`,
        userSelect: "text",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        touchAction: isDragging || isResizing ? 'none' : 'auto',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <div
        className="drag-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#f3f3f3",
          padding: "5px 10px",
          cursor: "move",
          userSelect: "none",
          flexShrink: 0,
          touchAction: "none",
        }}
      >
        <h3 style={{ margin: 0, fontWeight: "bold", fontSize: 16 }}>Key Concepts</h3>
      </div>
      <div
        className="content-area"
        style={{
          padding: 10,
          overflowY: "auto",
          flexGrow: 1,
          userSelect: "text",
        }}
      >
        <h4>Key Terms</h4>
        <ul className="list-disc list-inside mb-4">
          {keyConceptData.key_terms.map((term, idx) => (
            <li key={idx}>{term}</li>
          ))}
        </ul>

        <h4>Key Points</h4>
        <ul className="list-disc list-inside">
          {keyConceptData.key_points.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>
      </div>

      {/* Resize handles with touch support */}
      <div 
        className="resize-handle absolute top-0 left-0 w-6 h-6 bg-blue-500 cursor-nwse-resize z-20 touch-manipulation"
        style={{ touchAction: 'none' }}
        onMouseDown={handleResizeMouseDown("top-left")}
        onTouchStart={handleResizeTouchStart("top-left")}
      />
      <div 
        className="resize-handle absolute top-0 right-0 w-6 h-6 bg-blue-500 cursor-nesw-resize z-20 touch-manipulation"
        style={{ touchAction: 'none' }}
        onMouseDown={handleResizeMouseDown("top-right")}
        onTouchStart={handleResizeTouchStart("top-right")}
      />
      <div 
        className="resize-handle absolute bottom-0 left-0 w-6 h-6 bg-blue-500 cursor-nesw-resize z-20 touch-manipulation"
        style={{ touchAction: 'none' }}
        onMouseDown={handleResizeMouseDown("bottom-left")}
        onTouchStart={handleResizeTouchStart("bottom-left")}
      />
      <div 
        className="resize-handle absolute bottom-0 right-0 w-6 h-6 bg-blue-500 cursor-nwse-resize z-20 touch-manipulation"
        style={{ touchAction: 'none' }}
        onMouseDown={handleResizeMouseDown("bottom-right")}
        onTouchStart={handleResizeTouchStart("bottom-right")}
      />

      {/* Rotate button with touch support */}
      <button 
        className="absolute -top-4 right-6 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-blue-100 z-20 touch-manipulation"
        style={{ touchAction: 'manipulation' }}
        onMouseDown={(e) => e.stopPropagation()} 
        onTouchStart={(e) => e.stopPropagation()}
        onClick={handleRotate}
        onTouchEnd={handleRotate}
        title="Rotate"
      >
        <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
          <path d="M8 2v2.5a.5.5 0 0 0 .5.5H11" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M13.5 8A5.5 5.5 0 1 1 8 2" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      
      {/* Delete button with touch support */}
      <button 
        className="absolute -top-4 right-0 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-red-100 z-20 touch-manipulation"
        style={{ touchAction: 'manipulation' }}
        onMouseDown={(e) => e.stopPropagation()} 
        onTouchStart={(e) => e.stopPropagation()}
        onClick={handleDelete}
        onTouchEnd={handleDelete}
        title="Delete"
      >
        <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
          <rect x="6" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
          <rect x="9" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
          <rect x="3" y="4" width="10" height="1.5" rx=".75" fill="#dc2626" />
          <rect x="5" y="2" width="6" height="1.5" rx=".75" fill="#dc2626" />
          <rect x="4" y="5" width="8" height="8" rx="2" stroke="#dc2626" strokeWidth="1.2" />
        </svg>
      </button>
    </div>
  )
}

export default KeyConceptPanel