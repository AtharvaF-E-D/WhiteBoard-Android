interface LessonResponse {
  transcript_preview: string;
  lesson: {
    summary: string;
    concepts: string[];
    quiz: {
      question: string;
      options: string[];
      answer: string;
    }[];
  };
  language: string;
}

interface RenderLessonContentProps {
  data: LessonResponse;
}

const RenderLessonContent: React.FC<RenderLessonContentProps> = ({ data }) => (
  <div className="space-y-6 p-4">
    {/* <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">ProMark - Human Heart Academy</h1> */}

    {/* Transcript Preview Section */}
    <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
      <h2 className="text-xl font-semibold text-green-300 mb-4 flex items-center">
        {/* <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Preview</span> */}
        Transcript Preview
      </h2>
      <p className="text-white whitespace-pre-wrap">{data.transcript_preview}</p>
    </div>

    {/* Summary Section */}
    <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
      <h2 className="text-xl font-semibold text-purple-300 mb-4 flex items-center">
        {/* <span className="bg-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Summary</span> */}
        Lesson Summary
      </h2>
      <p className="text-gray-300">{data.lesson.summary}</p>
    </div>

    {/* Concepts Section */}
    <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
      <h2 className="text-xl font-semibold text-yellow-300 mb-4 flex items-center">
        <span className="bg-yellow-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">C</span>
        Key Concepts
      </h2>
      <ul className="list-disc list-inside text-white space-y-1">
        {data.lesson.concepts.map((concept, idx) => (
          <li key={idx}>{concept}</li>
        ))}
      </ul>
    </div>

    {/* Quiz Section */}
    <div className="bg-gray-700 p-5 rounded-lg border border-gray-600">
      <h2 className="text-xl font-semibold text-orange-300 mb-4 flex items-center">
        <span className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">Q</span>
        Quiz
      </h2>
      <div className="space-y-4">
        {data.lesson.quiz.map((q, idx) => (
          <div key={idx} className="bg-gray-800 p-4 rounded border border-gray-700">
            <p className="text-white font-semibold">{`${idx + 1}. ${q.question}`}</p>
            <ul className="list-decimal list-inside ml-4 text-gray-300">
              {q.options.map((opt, i) => (
                <li key={i}>{opt}</li>
              ))}
            </ul>
            <p className="text-green-400 mt-2">Correct Answer: {q.answer}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default RenderLessonContent;
