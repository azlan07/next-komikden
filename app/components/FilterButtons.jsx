import { BookOpenIcon, GlobeAltIcon, SparklesIcon, FireIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

/**
 * FilterButtons component untuk filter type dengan Dark Purple Theme
 * Redesigned untuk UX yang lebih baik
 */
const FilterButtons = ({ currentType, onTypeChange }) => {
  const { isAdmin } = useAuth();

  const filterTypes = [
    { 
      value: 'project', 
      label: 'Project', 
      description: 'Original scanlation projects',
      icon: BookOpenIcon,
      count: 'Popular',
      color: 'from-purple-500 to-purple-600'
    },
    { 
      value: 'mirror', 
      label: 'Mirror', 
      description: 'Mirrored content from other sources',
      icon: GlobeAltIcon,
      count: 'Archive',
      color: 'from-purple-600 to-purple-700'
    },
    { 
      value: 'komikcast', 
      label: 'KomikCast', 
      description: 'Content from KomikCast source',
      icon: SparklesIcon,
      count: 'New',
      color: 'from-purple-700 to-purple-800'
    }
  ];

  if (isAdmin && isAdmin()) {
    filterTypes.push({
      value: 'doujindesu',
      label: 'Doujindesu',
      description: 'Adult content source (Admin only)',
      icon: FireIcon,
      count: '18+',
      color: 'from-red-600 to-red-700'
    });
  }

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
                ? `bg-gradient-to-r ${type.color} text-white shadow-lg shadow-purple-500/25 scale-105` 
                : 'bg-purple-800/20 text-purple-200 hover:bg-purple-700/30 hover:text-white border border-purple-500/30 hover:border-purple-400/50'
              }
            `}
            onClick={() => onTypeChange(type.value)}
            title={type.description}
          >
            {/* Background Glow */}
            {isActive && (
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-purple-600/20 animate-pulse"></div>
            )}
            
            {/* Content */}
            <div className="relative flex items-center gap-2">
              <IconComponent className={`h-4 w-4 transition-colors ${
                isActive ? 'text-white' : 'text-purple-300 group-hover:text-white'
              }`} />
              
              <div className="flex flex-col items-start">
                <span className="font-semibold leading-tight">{type.label}</span>
                <span className={`text-xs leading-tight ${
                  isActive ? 'text-purple-100' : 'text-purple-300/70 group-hover:text-purple-200'
                }`}>
                  {type.count}
                </span>
              </div>
            </div>
            
            {/* Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-purple-600/0 group-hover:from-purple-500/10 group-hover:to-purple-600/10 transition-all duration-300"></div>
          </button>
        );
      })}
    </div>
  );
};

export default FilterButtons;
