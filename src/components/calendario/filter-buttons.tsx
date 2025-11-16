'use client';

interface FilterButtonsProps {
  selectedFilter: string | null;
  onFilterChange: (filter: string | null) => void;
}

export default function FilterButtons({
  selectedFilter,
  onFilterChange,
}: FilterButtonsProps) {
  const filters = [
    { id: 'electoral', label: 'Actividades electorales', color: '#bf0909' },
    { id: 'miembro_mesa', label: 'Actividades Miembro de mesa', color: '#7c8fb0' },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {/* "Ver todos" button */}
      <button
        onClick={() => onFilterChange(null)}
        className={`px-4 py-2 rounded-lg font-medium transition-all ${
          selectedFilter === null
            ? 'text-white shadow-md'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
        style={{
          backgroundColor: selectedFilter === null ? '#15376a' : undefined,
        }}
      >
        Ver todos
      </button>

      {/* Filter buttons */}
      {filters.map(filter => (
        <button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
            selectedFilter === filter.id
              ? 'text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          style={{
            backgroundColor:
              selectedFilter === filter.id ? filter.color : undefined,
          }}
        >
          <div
            className="w-3 h-3 rounded"
            style={{ backgroundColor: filter.color }}
          />
          {filter.label}
        </button>
      ))}
    </div>
  );
}
