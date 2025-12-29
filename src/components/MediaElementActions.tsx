import React, { useState, useRef, useEffect } from "react"
import { languageOptions } from "../common/Languages"
import MoreImg from '../assets/images/more.png'
import SoundImg from '../assets/images/sound.png'
import SparklesImg from '../assets/images/Sparkles.png'

interface MediaElementActionsProps {
  onAction?: (action: string, elementData?: any) => void
  elementData?: any
  isPlayingAudio?: boolean
}

const MediaElementActions: React.FC<MediaElementActionsProps> = ({ onAction, elementData, isPlayingAudio }) => {
  const [openDropdown, setOpenDropdown] = useState<null | number>(null)
  const [translateMenuOpen, setTranslateMenuOpen] = useState<null | "translate" | "translate-replace">(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleIconClick = (iconIndex: number, actionName: string) => {
    setOpenDropdown((prev) => (prev === iconIndex ? null : iconIndex))
    onAction?.(actionName, elementData)
  }

  const handleActionClick = (action: string) => {
    setOpenDropdown(null)
    onAction?.(action.toLowerCase().replace(" ", "-"), elementData)
  }

  const isMediaTypeRestricted =elementData?.type === 'image' || elementData?.type === 'video';
  const shareOptions = ['Summarize', 'Generate Quiz','Key Concepts', 'Generate Lessons',];

  const filteredOptions = isMediaTypeRestricted
    ? shareOptions.filter(
        (option) =>
          !['Summarize', 'Generate Quiz', 'Key Concepts'].includes(option),
      )
    : shareOptions;

  return (
    <div ref={containerRef} className="fixed top-0 -right-[3.2rem] flex flex-col gap-2 z-30 select-none p-2 bg-gray-100 border border-gray-300" style={{ userSelect: "none" }}>
      {!isMediaTypeRestricted && (
      <div className="relative">
        <button type="button" title="More options" onClick={() => handleIconClick(1, "")} className="w-8 h-8 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-gray-100">
          <img src={MoreImg} alt="recording-logo" height={20} width={20} />
        </button>
        {openDropdown === 1 && (
          <div className="absolute left-full top-0 bg-white shadow-lg rounded p-3 mt-1 min-w-[160px] z-40">
            <ul className="space-y-1">
              <li className="relative">
                <button type="button" className="text-purple-600  hover:underline w-full text-left flex justify-between items-center" onClick={() => setTranslateMenuOpen((prev) =>prev === "translate" ? null : "translate")}>
                  Translate
                </button>
                {/* Nested dropdown for languages */}
                {translateMenuOpen === "translate" && (
                  <div className="absolute top-0 left-full bg-white shadow-lg rounded p-3 min-w-[140px] z-50">
                    <ul className="space-y-1">
                      {languageOptions.map((option) => (
                        <li key={option}>
                          <button type="button" className="text-purple-600  hover:underline" onClick={() => handleActionClick(`translate-${option}`)}>
                            {option}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
              <li className="relative">
                <button type="button" className="text-purple-600  hover:underline w-full text-left flex justify-between items-center" onClick={() => setTranslateMenuOpen((prev) => prev === "translate-replace" ? null : "translate-replace")}>
                  Translate & Replace
                </button>
                {/* Nested dropdown for languages */}
                {translateMenuOpen === "translate-replace" && (
                  <div className="absolute top-0 left-full bg-white shadow-lg rounded p-3 min-w-[140px] z-50">
                    <ul className="space-y-1">
                      {languageOptions.map((option) => (
                        <li key={option}>
                          <button type="button" className="text-purple-600  hover:underline" onClick={() => handleActionClick(`translate&replace-${option}`)}>
                            {option}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            </ul>
          </div>
        )}
      </div>
      )}

      {!isMediaTypeRestricted && (
      <div className="relative">
        <button type="button" title="Speak" onClick={() => onAction?.("speak", elementData)} className={`w-8 h-8 rounded-full shadow flex items-center justify-center border transition-colors ${isPlayingAudio ? "bg-blue-100 border-blue-400 animate-pulse" : "bg-white border-gray-300 hover:bg-gray-100"}`}>
          <img src={SoundImg} alt="recording-logo" height={20} width={20} className={isPlayingAudio ? "animate-bounce" : ""} />
        </button>
      </div>
      )}

      <div className="relative">
        <button type="button" title="Share" onClick={() => handleIconClick(3, "")} className="w-8 h-8 bg-white rounded-full shadow flex items-center justify-center border border-gray-300 hover:bg-gray-100">
          <img src={SparklesImg} alt="recording-logo" height={20} width={20} />
        </button>
        {openDropdown === 3 && (
          <div className="absolute left-full top-0 bg-white shadow-lg rounded p-3 mt-1 min-w-[150px] max-w-xs z-40">
            <ul className="space-y-1">
              {filteredOptions.map((option) => (
                <li key={option}>
                  <button type="button" className="text-purple-600 hover:underline" onClick={() => handleActionClick(option)}>
                    {option}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default MediaElementActions
