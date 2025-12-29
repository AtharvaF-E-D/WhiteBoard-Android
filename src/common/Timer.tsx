import React, { useState, useEffect, useRef } from "react"

interface TimerProps {
  initialDuration?: number
}

const Timer: React.FC<TimerProps> = ({ initialDuration = 300 }) => {
  const [duration, setDuration] = useState(initialDuration)
  const [secondsRemaining, setSecondsRemaining] = useState(initialDuration)
  const [isRunning, setIsRunning] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [inputValue, setInputValue] = useState(formatTime(initialDuration))
  const inputRef = useRef<HTMLInputElement>(null)

  const radius = 80
  const strokeWidth = 10
  const normalizedRadius = radius - strokeWidth * 2
  const circumference = normalizedRadius * 2 * Math.PI

  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning && secondsRemaining > 0) {
      timerRef.current = window.setInterval(() => {
        setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    if (secondsRemaining === 0) {
      setIsRunning(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isRunning, secondsRemaining])

  // Sync input string when timer changes, unless editing
  useEffect(() => {
    if (!isEditing) {
      setInputValue(formatTime(secondsRemaining))
    }
  }, [secondsRemaining, isEditing])

  // Helper to parse MM:SS string to seconds
  function parseTime(timeStr: string) {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})$/)
    if (match) {
      const m = parseInt(match[1], 10)
      const s = parseInt(match[2], 10)
      if (s < 60) {
        return m * 60 + s
      }
    }
    return NaN
  }

  // Calculate progress
  const elapsedRatio = 1 - secondsRemaining / duration
  const strokeDashoffset = circumference * elapsedRatio

  // Color based on remaining time
  const remainingRatio = secondsRemaining / duration
  let strokeColor = "#2193f08a"
  if (remainingRatio <= 0.1) strokeColor = "#DC2626"
  else if (remainingRatio <= 0.4) strokeColor = "#F97316"

  // Format seconds to MM:SS string
  function formatTime(sec: number) {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0")
    const s = (sec % 60).toString().padStart(2, "0")
    return `${m}:${s}`
  }

  // Handle input blur and parse time
  const onInputBlur = () => {
    const secs = parseTime(inputValue)
    if (!isNaN(secs) && secs > 0) {
      setDuration(secs)
      setSecondsRemaining(secs)
    } else {
      setInputValue(formatTime(secondsRemaining))
    }
    setIsEditing(false)
  }

  // Focus input when editing enabled
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  return (
    <div className="relative select-none bg-white shadow-lg rounded-xl p-4 w-56 flex flex-col items-center">
      <svg height={radius * 2} width={radius * 2} className="mb-2">
        {/* Background circle */}
        <circle
          stroke="#E5E7EB"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress circle */}
        <circle
          stroke={strokeColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${radius} ${radius})`}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s linear" }}
        />
      </svg>

      {/* Editable timer text overlaid */}
      <div
        onClick={() => setIsEditing(true)}
        className="absolute left-1/2 cursor-pointer transform -translate-x-1/2"
        style={{ top: "28%" }}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={onInputBlur}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                inputRef.current?.blur()
              } else if (e.key === "Escape") {
                setIsEditing(false)
                setInputValue(formatTime(secondsRemaining))
              }
            }}
            className="w-24 text-center font-mono text-4xl border-b border-gray-700 outline-none bg-transparent"
            maxLength={5}
            spellCheck={false}
          />
        ) : (
          <span className="font-mono text-4xl">{formatTime(secondsRemaining)}</span>
        )}
      </div>

      <div className="w-full border-t-4 border-gray-300 h-0.5"></div>

      <div className="flex justify-between w-full space-x-1 mt-4">
        <button
          title="Stop & Reset"
          onClick={() => {
            setIsRunning(false)
            setSecondsRemaining(duration)
          }}
          className="w-12 h-12 border rounded-md font-bold text-gray-700 hover:bg-red-100 transition"
        >
          ■
        </button>
        <button
          title="Subtract 1 Minute"
          onClick={() => {
            setDuration((prev) => Math.max(prev - 60, 60))
            setSecondsRemaining((prev) => Math.max(prev - 60, 0))
          }}
          className="w-12 h-12 border rounded-md font-bold text-gray-700 text-2xl hover:bg-blue-100 transition"
        >
          -
        </button>
        <button
          title="Add 1 Minute"
          onClick={() => {
            setDuration((prev) => prev + 60)
            setSecondsRemaining((prev) => prev + 60)
          }}
          className="w-12 h-12 border rounded-md font-bold text-gray-700 text-2xl hover:bg-blue-100 transition"
        >
          +
        </button>
        <button
          title={isRunning ? "Pause" : "Start"}
          onClick={() => setIsRunning((run) => !run)}
          className={`w-12 h-12 rounded-md font-bold text-white transition ${
            isRunning ? "bg-red-400 hover:bg-red-500" : "bg-blue-400 hover:bg-blue-400"
          }`}
        >
         {isRunning ? "❚❚" : "▶"}
        </button>
      </div>
    </div>
  )
}

export default Timer