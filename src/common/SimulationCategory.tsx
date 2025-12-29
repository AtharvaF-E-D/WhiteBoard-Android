// src/renderer/common/SimulationCategory.tsx
import React from 'react';

export interface Simulation {
  id: string;
  title: string;
  url: string;
  subject: 'math' | 'physics' | 'chemistry' | 'biology '| string;
  thumbnail?: string;
}

interface SimulationCategoryProps {
  simulations: Simulation[];
  onSelect: (url: string, title: string) => void;
}

const SimulationCategory: React.FC<SimulationCategoryProps> = ({ simulations, onSelect }) => {
  const [activeTab, setActiveTab] = React.useState<'all' | 'math' | 'physics' | 'chemistry' | 'biology'>('all');

  const filteredSimulations = activeTab === 'all' 
    ? simulations 
    : simulations.filter(sim => sim.subject === activeTab);

  const subjects = [
    { id: 'all', label: 'All' },
    { id: 'math', label: 'Mathematics' },
    { id: 'physics', label: 'Physics' },
    { id: 'chemistry', label: 'Chemistry' },
    { id: 'biology', label: 'Biology' },
  ];

  return (
  <div className="w-full h-full flex flex-col overflow-hidden">
      {/* Subject Tabs */}
      <div className="flex-shrink-0 px-6 pb-2">
        <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
          {subjects.map((subject) => (
            <button
              key={subject.id}
              onClick={() => setActiveTab(subject.id as any)}
              className={`
                px-4 py-2 text-sm font-medium whitespace-nowrap rounded-lg
                ${
                  activeTab === subject.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }
              `}
            >
              {subject.label}
            </button>
          ))}
        </div>
      </div>

      {/* Simulations Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredSimulations.map((simulation) => (
            <div 
              key={simulation.id}
              onClick={() => onSelect(simulation.url, simulation.title)}
              className="
                bg-white rounded-xl border border-gray-200 
                overflow-hidden shadow-sm hover:shadow-md 
                transition-all duration-200 cursor-pointer
                flex flex-col h-full
              "
            >
              {/* Rest of your simulation card JSX */}
              <div className="aspect-video bg-gray-100 flex items-center justify-center flex-shrink-0">
                {simulation.thumbnail ? (
                  <img 
                    src={simulation.thumbnail} 
                    alt={simulation.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-gray-300">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2 leading-tight mb-2">
                  {simulation.title}
                </h3>
                <div className="mt-auto">
                  <span className="
                    inline-block px-2.5 py-0.5 rounded-full 
                    text-xs font-medium 
                    bg-blue-100 text-blue-800
                  ">
                    {simulation.subject.charAt(0).toUpperCase() + simulation.subject.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SimulationCategory;