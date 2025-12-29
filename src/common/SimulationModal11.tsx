import { IoMdClose } from 'react-icons/io';

interface SimulationModal11Props {
  isOpen: boolean;
  onClose: () => void;
}

const SimulationModal11: React.FC<SimulationModal11Props> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-40">
      {/* Dark Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

      {/* Close Button Outside Modal */}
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
          bg-gradient-to-br from-white/80 to-gray-50/80
          rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)]
          p-6 min-w-[1200px] max-w-[1200px] h-[700px]
          flex flex-col gap-4 border border-gray-200 overflow-auto
          hover:shadow-[0_12px_40px_rgba(0,0,0,0.15)]
          transition-all duration-300 z-40
        "
      >
        <iframe
          src="https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html"
          className="w-full h-full border-0"
          title="Energy Forms and Changes Simulation"
        />
      </div>
    </div>
  );
};

export default SimulationModal11;
