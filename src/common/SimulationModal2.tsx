import { IoMdClose } from 'react-icons/io';
import { useState } from 'react';
import SimulationCategory from './SimulationCategory';

interface SimulationModal2Props {
  isOpen: boolean;
  onClose: () => void;
}

const SimulationModal2: React.FC<SimulationModal2Props> = ({
  isOpen,
  onClose,
}) => {
  const [selectedSimulation, setSelectedSimulation] = useState<{
    url: string;
    title: string;
  } | null>(null);

  // Sample simulations data - replace with your actual simulations
  const simulations = [
    // Math Simulations
    {
      id: 'mean-share-balance',
      title: 'Mean Share and Balance',
      url: 'https://phet.colorado.edu/sims/html/mean-share-and-balance/latest/mean-share-and-balance_en.html',
      subject: 'math',
    },
    {
      id: 'fractions-equality',
      title: 'Fractions: Equality',
      url: 'https://phet.colorado.edu/sims/html/fractions-equality/latest/fractions-equality_en.html',
      subject: 'math',
    },
    {
      id: 'fraction-matcher',
      title: 'Fraction Matcher',
      url: 'https://phet.colorado.edu/sims/html/fraction-matcher/latest/fraction-matcher_en.html',
      subject: 'math',
    },
    {
      id: 'arithmetic',
      title: 'Arithmetic',
      url: 'https://phet.colorado.edu/sims/html/arithmetic/latest/arithmetic_en.html',
      subject: 'math',
    },

    // Physics Simulations
    {
      id: 'balancing-act',
      title: 'Balancing Act',
      url: 'https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_en.html',
      subject: 'physics',
    },
    {
      id: 'ohms-law',
      title: "Ohm's Law",
      url: 'https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html',
      subject: 'physics',
    },
    {
      id: 'projectile-motion',
      title: 'Projectile Motion',
      url: 'https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html',
      subject: 'physics',
    },
    {
      id: 'forces-and-motion',
      title: 'Forces and Motion',
      url: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_en.html',
      subject: 'physics',
    },

    // Chemistry Simulations
    {
      id: 'reactants-products',
      title: 'Reactants, Products and Leftovers',
      url: 'https://phet.colorado.edu/sims/html/reactants-products-and-leftovers/latest/reactants-products-and-leftovers_en.html',
      subject: 'chemistry',
    },
    {
      id: 'molarity',
      title: 'Molarity',
      url: 'https://phet.colorado.edu/sims/html/molarity/latest/molarity_en.html',
      subject: 'chemistry',
    },
    {
      id: 'build-an-atom',
      title: 'Build an Atom',
      url: 'https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_en.html',
      subject: 'chemistry',
    },
    {
      id: 'molecules-and-light',
      title: 'Molecules and Light',
      url: 'https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html',
      subject: 'chemistry',
    },

    // Biology Simulations
    {
      id: 'natural-selection',
      title: 'Natural Selection',
      url: 'https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html',
      subject: 'biology',
    },
    {
      id: 'neuron',
      title: 'Neuron',
      url: 'https://phet.colorado.edu/sims/html/neuron/latest/neuron_en.html',
      subject: 'biology',
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Dark Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Close Button */}
      <button
        className="
          absolute top-6 right-6
          bg-white rounded-full p-2 
          shadow-md text-gray-400 
          hover:text-gray-700 hover:scale-105 
          transition-all z-50
        "
        onClick={onClose}
      >
        <IoMdClose size={20} />
      </button>

      {/* Modal Content */}
      <div
        className="
    relative
    bg-gradient-to-br from-white to-gray-50
    rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)]
    p-6 w-[95%] max-w-[1400px] h-[90vh] max-h-[900px]
    flex flex-col border border-gray-200
    transition-all duration-300 z-40
  "
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {selectedSimulation
            ? selectedSimulation.title
            : 'Interactive Simulations'}
        </h2>

        {selectedSimulation ? (
          <div className="flex-1 flex flex-col">
            <button
              onClick={() => setSelectedSimulation(null)}
              className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-1"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
              Back to Simulations
            </button>
            <div className="flex-1 border rounded-lg overflow-hidden">
              <iframe
                src={selectedSimulation.url}
                className="w-full h-full border-0"
                title={selectedSimulation.title}
                allowFullScreen
              />
            </div>
          </div>
        ) : (
          <SimulationCategory
            simulations={simulations}
            onSelect={(url, title) => setSelectedSimulation({ url, title })}
          />
        )}
      </div>
    </div>
  );
};

export default SimulationModal2;
