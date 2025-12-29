import { JSX, useState } from "react";
import { FaQuestionCircle, FaMagic } from "react-icons/fa";
import { FaBook, FaImage, FaVideo } from "react-icons/fa6";
import { IoMdClose } from "react-icons/io";
import { Clipboard, Sparkle } from "lucide-react";
import RenderLessonContent from "./RenderLesson";

interface LessonPanelProps {
  lessonData: any;
  onClose: () => void;
  onTextDragStart?: (text: string) => void; // Add this prop
}

const LessonPanel: React.FC<LessonPanelProps> = ({ lessonData, onClose, onTextDragStart }) => {
  type TabId = "lesson" | "quiz" | "image-generation" | "images" | "videos";

  const [activeTab, setActiveTab] = useState<TabId>("lesson");

  const tabIcons: Record<TabId, JSX.Element> = {
    lesson: <FaBook className="w-4 h-4" />,
    quiz: <FaQuestionCircle className="w-4 h-4" />,
    "image-generation": <FaMagic className="w-4 h-4" />,
    images: <FaImage className="w-4 h-4" />,
    videos: <FaVideo className="w-4 h-4" />,
  };

  const TABS = [
    { id: "lesson" as TabId, label: "Lesson" },
    { id: "quiz" as TabId, label: "Quiz" },
    { id: "image-generation" as TabId, label: "Image Generation" },
    { id: "images" as TabId, label: "Images" },
    { id: "videos" as TabId, label: "Videos" },
  ];

  const [selectBoard, setSelectedBoard] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedQuestionType, setSelectedQuestionType] = useState<string | null>(null);
  const [selectedButtons, setSelectedButtons] = useState<string[]>([]);
  const [selectedNumber, setSelectedNumber] = useState<number>(0);
  const [language, setLanguage] = useState<string | null>(null);

  const toggleButton = (label: string) => {
    setSelectedButtons(prev =>
      prev.includes(label) ? prev.filter(item => item !== label) : [...prev, label]
    );
  };

  const toggleDifficulty = (label: string) => {
    setSelectedDifficulty(prev => (prev === label ? null : label));
  };

  const toggleQuestionType = (label: string) => {
    setSelectedQuestionType(prev => (prev === label ? null : label));
  };

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
  };

  const handleGenerateQuiz = () => {
    // Gather all quiz info into one object
    const quizData = {
      board: selectBoard,
      topic,
      grade,
      difficulty: selectedDifficulty,
      questionType: selectedQuestionType,
      bloomTaxonomy: selectedButtons,
      numberOfQuestions: selectedNumber,
      language
    };

    // TODO: Replace this with actual API call or processing logic
    console.log("Generating quiz with data:", quizData);
  };

  // Function to handle text selection and drag start
  const handleTextDragStart = (e: React.DragEvent, text: string) => {
    e.dataTransfer.setData("text/plain", text);
    e.dataTransfer.setData("media-type", "text");
    
    // Notify parent component about text drag start if needed
    if (onTextDragStart) {
      onTextDragStart(text);
    }
  };

  // Function to make text draggable
  const DraggableText: React.FC<{ text: string }> = ({ text }) => {
    return (
      <span 
        draggable 
        onDragStart={(e) => handleTextDragStart(e, text)}
        className="draggable-text cursor-move hover:bg-blue-100 hover:text-blue-800 rounded px-1 transition-colors"
        title="Drag this text to the whiteboard"
      >
        {text}
      </span>
    );
  };

  const renderTabs = () => (
    <div className="flex border-b border-gray-600 mb-4">
      {TABS.map((tab) => (
        <button 
          key={tab.id} 
          className={`px-4 py-2 -mb-px border-b-2 flex flex-row items-center gap-2 rounded-t-md transition-colors duration-200 text-sm font-medium ${activeTab === tab.id ? "border-blue-400 text-blue-300 bg-gray-700" : "border-transparent text-gray-400 hover:bg-gray-700 hover:text-gray-200"}`} 
          onClick={() => handleTabChange(tab.id)}
        >
          {tabIcons[tab.id]}
          {tab.label}
        </button>
      ))}
    </div>
  );

  const renderLessonContent = () => (
  //  <div className="space-y-6 p-4">
  //   {/* <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">ProMark - Human Heart Academy</h1> */}

  //   {/* Transcript Preview Section */}
  //   <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
  //     <h2 className="text-xl font-semibold text-green-300 mb-4 flex items-center">
  //       {/* <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Preview</span> */}
  //       Transcript Preview
  //     </h2>
  //     <p className="text-white whitespace-pre-wrap">{lessonData.transcript_preview}</p>
  //   </div>

  //   {/* Summary Section */}
  //   <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
  //     <h2 className="text-xl font-semibold text-purple-300 mb-4 flex items-center">
  //       {/* <span className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Summary</span> */}
  //       Lesson Summary
  //     </h2>
  //     <p className="text-gray-300">{lessonData.lesson.summary}</p>
  //   </div>

  //   {/* Concepts Section */}
  //   <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
  //     <h2 className="text-xl font-semibold text-yellow-300 mb-4 flex items-center">
  //       <span className="bg-yellow-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">C</span>
  //       Key Concepts
  //     </h2>
  //     <ul className="list-disc list-inside text-white space-y-1">
  //       {lessonData.lesson.concepts.map((concept: any, idx: any) => (
  //         <li key={idx}>{concept}</li>
  //       ))}
  //     </ul>
  //   </div>

  //   {/* Quiz Section */}
  //   <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
  //     <h2 className="text-xl font-semibold text-orange-300 mb-4 flex items-center">
  //       <span className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Q</span>
  //       Quiz
  //     </h2>
  //     <div className="space-y-4">
  //       {lessonData.lesson.quiz.map((q: any, idx: any) => (
  //         <div key={idx} className="bg-gray-800 p-4 rounded border border-gray-700">
  //           <p className="text-white font-semibold">{`${idx + 1}. ${q.question}`}</p>
  //           <ul className="list-decimal list-inside ml-4 text-gray-300">
  //             {q.options.map((opt: any, i: any) => (
  //               <li key={i}>{opt}</li>
  //             ))}
  //           </ul>
  //           <p className="text-green-400 mt-2">Correct Answer: {q.answer}</p>
  //         </div>
  //       ))}
  //     </div>
  //   </div>
  // </div>
  <RenderLessonContent data={lessonData}/>
  );

  const renderQuizContent = () => (
    <div className="space-y-6 p-4">
      <h2 className="text-xl font-bold text-gray-200 mb-4">Guest Quiz</h2>

      {/* Question 1 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">Board</span>
          {/* <span className="text-xs text-gray-100">(Board)</span> */}
        </div>
        <div className="flex space-x-4">
          <button 
            className={`px-4 py-2 rounded-lg border ${selectBoard === 'General' ? 'bg-orange-500 border-blue-500 text-orange-200' : 'bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500'}`}
            onClick={() => setSelectedBoard('General')}
          >
            General
          </button>
          <button 
            className={`px-4 py-2 rounded-lg border ${selectBoard === 'CBSE' ? 'bg-orange-500 border-blue-500 text-red-200' : 'bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500'}`}
            onClick={() => setSelectedBoard('CBSE')}
          >
            CBSE
          </button>
        </div>
      </div>
      
      {/* Question 2 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">Topic</span>
        </div>
        {/* <p className="font-medium text-gray-100 mb-3">
          <DraggableText text="Photopyrobosis" /> is the process by which plants convert sunlight into energy.
        </p> */}
        <div className="flex space-x-4">
          <input 
            type="text" 
            placeholder="Enter the topic here..." 
            // value={quizAnswers[2] || ""} 
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-400 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
          />
        </div>
      </div>
      
      {/* Question 3 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">Grade</span>
        </div>
        {/* <p className="font-medium text-gray-100 mb-3">
          Transportation mainly occurs through the <DraggableText text="sternata" /> of plant leaves.
        </p> */}
        <div className="flex space-x-4">
          <input 
            type="text" 
            placeholder="Enter the grade here..." 
            // value={quizAnswers[3] || ""} 
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-400 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
          />
        </div>
      </div>

      {/* Question 4 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">(Bloom's Taxanomy)</span>
          {/* <span className="text-xs text-orange-100">(Info)</span> */}
        </div>
        <div className="flex flex-wrap gap-3">
          {["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"].map((label, index) => {
            const isSelected = selectedButtons.includes(label);
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggleButton(label)}
                className={`px-4 py-2 rounded-lg border transition-colors
                  ${isSelected ? "bg-orange-500 border-blue-500 text-white" : "bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question 5 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm" />
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">
            Difficulty
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {["Easy", "Medium", "Hard"].map((label, index) => {
            const isSelected = selectedDifficulty === label;
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggleDifficulty(label)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  isSelected
                    ? "bg-orange-500 border-blue-500 text-white"
                    : "bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question 6 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm" />
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">
            Type of Questions
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {["MCQ", "True/False", "Short Answers"].map((label, index) => {
            const isSelected = selectedQuestionType === label;
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggleQuestionType(label)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  isSelected
                    ? "bg-orange-500 border-blue-500 text-white"
                    : "bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question 7 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-200">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">Number of Questions</span>
        </div>
        <div className="flex space-x-3">
        {[1, 2, 3, 4, 5, 6, 7].map((num) => {
          const isSelected = num <= selectedNumber;
          return (
            <button
              key={num}
              type="button"
              onClick={() => setSelectedNumber(num)}
              className={`w-10 h-10 flex items-center justify-center border text-lg font-semibold transition-colors
                ${isSelected ? 'bg-orange-500 border-blue-500 text-white' : 'bg-gray-600 border-gray-500 text-gray-300 hover:bg-gray-500'}`}
            >
              {num}
            </button>
          );
        })}
      </div>
      </div>

      {/* Question 8 */}
      <div className="bg-gray-700 p-4 rounded-lg border border-gray-600">
        <div className="flex items-start mb-3">
          <Clipboard className="w-7 h-7 text-yellow-500 drop-shadow-sm"/>
          <span className="bg-blue-600 text-blue-200 text-sm font-semibold px-4 py-1 rounded mr-2">Enter Langauge</span>
        </div>
        <div className="flex space-x-4">
          <input 
            type="text" 
            placeholder="English(default)" 
            // value={quizAnswers[8] || ""} 
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-400 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={handleGenerateQuiz}
        className="w-full px-4 py-2 rounded-lg border border-gray-400 bg-orange-500 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400">
        Generate Quiz
      </button>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "lesson":
        return renderLessonContent();
      case "quiz":
        return renderQuizContent();
      case "image-generation":
        return (
          <div className="flex flex-col items-center justify-center bg-gray-700 h-full text-gray-400 p-8">
            <FaMagic className="w-12 h-12 mb-4 text-purple-400" />
            <p>Generate custom illustrations for this lesson</p>
            <button className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg border border-purple-500 hover:bg-purple-500">
              Generate Image
            </button>
          </div>
        );
      case "images":
        return (
          <div className="flex flex-col items-center justify-center bg-gray-700 h-full text-gray-400 p-8">
            <FaImage className="w-12 h-12 mb-4 text-blue-400" />
            <p>No images available for this lesson yet</p>
          </div>
        );
      case "videos":
        return (
          <div className="flex flex-col items-center justify-center bg-gray-700 h-full text-gray-400 p-8">
            <FaVideo className="w-12 h-12 mb-4 text-red-400" />
            <p>No videos available for this lesson yet</p>
          </div>
        );
      default:
        return renderLessonContent();
    }
  };

  return (
    <div className="
      absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
      bg-gray-800
      rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.4)]
      p-6 min-w-[640px] max-w-[800px] h-[600px]
      flex flex-col gap-4 border border-gray-600
      z-30
    ">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-1">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkle className="w-6 h-6 text-yellow-500 drop-shadow-sm" />
          ProMark
          <span className="font-normal text-gray-400">{lessonData?.path || ""}</span>
        </h2>

        <button className="bg-gray-700 rounded-full p-2 shadow-md text-gray-300 hover:text-white hover:bg-gray-600 hover:scale-105 transition-all border border-gray-600" onClick={onClose}>
          <IoMdClose size={20} />
        </button>
      </div>

      {/* Tabs */}
      {renderTabs()}

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-gray-700 rounded-xl">
        {renderContent()}
      </div>
    </div>
  );
};

export default LessonPanel;