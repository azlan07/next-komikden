import { BookOpenIcon, GlobeAltIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { isLocalhost } from '../utils/isLocalhost';

/**
 * FilterButtons component untuk filter type dengan Dark Purple Theme
 * Redesigned untuk UX yang lebih baik
 */
const FilterButtons = ({ currentType, onTypeChange }) => {
  const filterTypes = [
    { 
      value: 'project', 
      label: 'Project', 
      description: 'Original scanlation projects',
      icon: BookOpenIcon,
      count: 'Popular',
      color: 'from-brutal-lime to-brutal-cyan'
    },
    { 
      value: 'mirror', 
      label: 'Mirror', 
      description: 'Mirrored content from other sources',
      icon: GlobeAltIcon,
      count: 'Archive',
      color: 'from-brutal-lime to-brutal-cyan'
    },
    ...(isLocalhost() ? [{
      value: 'komikcast', 
      label: 'KomikCast', 
      description: 'Content from KomikCast source (local only)',
      icon: SparklesIcon,
      count: 'Local',
      color: 'from-brutal-lime to-brutal-cyan'
    }] : [])
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {filterTypes.map((type) => {
        const IconComponent = type.icon;
        const isActive = currentType === type.value;
        
        return (
          <button
            key={type.value}
            className={`
              group relative overflow-hidden
              flex items-center gap-3 px-4 py-2.5
              rounded-xl font-medium text-sm
              transition-all duration-300 transform
              ${isActive 
                ? `bg-gradient-to-r ${type.color} text-white shadow-lg shadow-brutal-dark scale-105` 
                : 'bg-brutal-bg text-brutal-dark hover:bg-brutal-bg hover:text-white border border-brutal-dark hover:border-brutal-dark'
              }
            `}
            onClick={() => onTypeChange(type.value)}
            title={type.description}
          >
            {/* Background Glow */}
            {isActive && (
              <div className="absolute inset-0 bg-brutal-lime border-2 border-brutal-dark shadow-brutal-sm animate-pulse"></div>
            )}
            
            {/* Content */}
            <div className="relative flex items-center gap-2">
              <IconComponent className={`h-4 w-4 transition-colors ${
                isActive ? 'text-white' : 'text-brutal-dark group-hover:text-white'
              }`} />
              
              <div className="flex flex-col items-start">
                <span className="font-semibold leading-tight">{type.label}</span>
                <span className={`text-xs leading-tight ${
                  isActive ? 'text-brutal-dark' : 'text-brutal-dark group-hover:text-brutal-dark'
                }`}>
                  {type.count}
                </span>
              </div>
            </div>
            
            {/* Hover Effect */}
            <div className="absolute inset-0 bg-brutal-lime border-2 border-brutal-dark shadow-brutal-sm group-hover:from-brutal-lime group-hover:to-brutal-cyan transition-all duration-300"></div>
          </button>
        );
      })}
    </div>
  );
};

export default FilterButtons;
