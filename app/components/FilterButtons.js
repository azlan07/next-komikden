/**
 * FilterButtons component untuk filter type (project/mirror)
 * Redesigned untuk UX yang lebih baik
 */
const FilterButtons = ({ currentType, onTypeChange }) => {
  const filterTypes = [
    { 
      value: 'project', 
      label: 'Project', 
      description: 'Original scanlation projects',
      icon: '📖',
      count: 'Popular'
    },
    { 
      value: 'mirror', 
      label: 'Mirror', 
      description: 'Mirrored content from other sources',
      icon: '🪞',
      count: 'Archive'
    }
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {filterTypes.map((type) => (
        <button
          key={type.value}
          className={`btn btn-sm gap-2 transition-all duration-200 ${
            currentType === type.value 
              ? 'btn-primary shadow-lg' 
              : 'btn-outline hover:btn-primary hover:shadow-md'
          }`}
          onClick={() => onTypeChange(type.value)}
          title={type.description}
        >
          <span className="text-lg">{type.icon}</span>
          <div className="flex flex-col">
            <span className="font-medium">{type.label}</span>
            <span className="text-xs opacity-70">{type.count}</span>
          </div>
        </button>
      ))}
    </div>
  );
};

export default FilterButtons;
