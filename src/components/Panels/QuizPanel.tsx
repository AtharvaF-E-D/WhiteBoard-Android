import React, { useState, useEffect } from "react"

interface QuizPanelProps {
  quizData: any
  visibleAnswers: Record<number, boolean>
  setVisibleAnswers: React.Dispatch<React.SetStateAction<Record<number, boolean>>>
  onClose: () => void
}

const QuizPanel: React.FC<QuizPanelProps> = ({ quizData, visibleAnswers, setVisibleAnswers, onClose }) => {
  // --- Position, Size, Rotation ---
  const [pos, setPos] = useState({ x: 750, y: 70 })
  const [size, setSize] = useState({ width: 500, height: 600 })
  const [rotation, setRotation] = useState(0)

  // --- Dragging ---
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // --- Resizing ---
  const [isResizing, setIsResizing] = useState(false)
  const [resizeCorner, setResizeCorner] = useState<"top-left" | "top-right" | "bottom-left" | "bottom-right" | null>(null)

  // Unified pointer movement handler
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

  // Rotate the panel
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

  // Touch-optimized answer toggle
  const handleAnswerToggle = (idx: number) => (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setVisibleAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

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
        touchAction: isDragging || isResizing ? 'none' : 'auto',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* Header */}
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
          touchAction: "none",
        }}
      >
        <h3 style={{ margin: 0, fontWeight: "bold", fontSize: 16 }}>Quiz: {quizData.filename}</h3>
      </div>

      {/* Quiz Content */}
      <div
        className="content-area"
        style={{
          padding: "10px",
          overflowY: "auto",
          height: `calc(${size.height}px - 40px)`,
          userSelect: "text",
        }}
      >
        {(Array.isArray(quizData.mcqs) && quizData.mcqs.length > 0) ? (
          quizData.mcqs.map((mcq: any, idx: number) => {
            const isAnswerVisible = visibleAnswers[idx] || false
            return (
              <div key={idx} style={{ marginBottom: 12, borderBottom: "1px solid #ddd", paddingBottom: 8 }}>
                <p>
                  <strong>Q{idx + 1}:</strong> {mcq.question}
                </p>
                <ul>
                  {Object.entries(mcq.options).map(([key, option]) => (
                    <li key={key}>
                      {key}: {option as string}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handleAnswerToggle(idx)}
                  onTouchEnd={handleAnswerToggle(idx)}
                  style={{
                    marginTop: 8,
                    padding: "6px 16px",
                    border: "1.5px solid #3a86ff",
                    backgroundColor: isAnswerVisible ? "#3a86ff" : "transparent",
                    color: isAnswerVisible ? "white" : "#3a86ff",
                    fontWeight: "600",
                    cursor: "pointer",
                    touchAction: "manipulation",
                  }}
                >
                  {isAnswerVisible ? "Hide Answer" : "Show Answer"}
                </button>
                {isAnswerVisible && (
                  <div style={{ marginTop: 8 }}>
                    <p>
                      <strong>Answer:</strong> {mcq.answer}
                    </p>
                    <p>
                      <em>Justification:</em> {mcq.justification}
                    </p>
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <h3><p>No quiz questions available. Please Try Again Later</p></h3>
        )}
      </div>

      {/* Resize Handles with touch support */}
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

export default QuizPanel