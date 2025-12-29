import React from "react"
import { IoMdClose } from "react-icons/io"
import { ScaleObject } from "../types/types"

interface ScalesModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectScale: (scaleId: string) => void
  setSelectedScaleId: (id: string | null) => void
  // setScales: (id: string | null) => void;
}

const scales = [
  { id: "ruler", label: "📏 Ruler Scale" },
  { id: "protractor", label: "📐 Protractor Scale" },
  { id: "compass", label: "🧭 Compass Scale" },
  { id: "45 Set square", label: " 📐 45° Set Square" },
  { id: "60 Set square", label: " 📐60° Set Square" },
]

const ScalesModal: React.FC<ScalesModalProps> = ({
  isOpen,
  onClose,
  onSelectScale,
  setSelectedScaleId,
  // setScales,
}) => {
  if (!isOpen) return null

  return (
    <div className="absolute bottom-20 left-1/3 -translate-x-1/2 bg-gray-800 rounded-lg shadow-xl p-4 min-w-[240px] flex flex-col gap-2 border border-gray-700 z-30 animate-fade-in">
      {/* Close button */}
      <button
        className="absolute -top-5 -right-5 bg-gray-700 rounded-full p-1 shadow-md text-gray-300 hover:text-white border border-gray-600"
        onClick={onClose}
      >
        <IoMdClose size={18} />
      </button>

      <div className="flex justify-between items-center mb-2 pr-6">
        <h3 className="text-lg font-semibold text-gray-100">Select Scale Type</h3>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {scales.map((scale) => (
          <button
            key={scale.id}
            className="flex items-center px-2 py-2 rounded bg-gray-700 border border-gray-600 hover:bg-gray-600 text-gray-100 text-left transition-colors duration-200"
            onClick={() => {
              onSelectScale(scale.id)
              setSelectedScaleId(scale.id)
              // setScales(scale.id)
              onClose()
            }}
          >
            <span className="ml-2">{scale.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ScalesModal
