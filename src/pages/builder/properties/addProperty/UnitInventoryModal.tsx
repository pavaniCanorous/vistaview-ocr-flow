import React, { useState, useRef, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface UnitInventoryItem {
  id: string;
  tower: string;
  floorNo: string;
  unitNo: string;
  exactPrice: string;
  status: 'Available' | 'Reserved' | 'Sold';
  selected?: boolean;
}

interface UnitInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitType: string;
  totalUnits: number;
  onSave: (inventory: UnitInventoryItem[]) => void;
  initialInventory?: UnitInventoryItem[];
}

const UnitInventoryModal: React.FC<UnitInventoryModalProps> = ({
  isOpen,
  onClose,
  unitType,
  totalUnits,
  onSave,
  initialInventory = [],
}) => {
  const [inventory, setInventory] = useState<UnitInventoryItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showTowerDropdown, setShowTowerDropdown] = useState<{ [key: string]: boolean }>({});
  const [showStatusDropdown, setShowStatusDropdown] = useState<{ [key: string]: boolean }>({});
  const itemsPerPage = 10;

  const towerDropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const statusDropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const towerOptions = ['Tower 1', 'Tower 2', 'Tower 3', 'Tower 4', 'Tower 5'];
  const statusOptions: ('Available' | 'Reserved' | 'Sold')[] = ['Available', 'Reserved', 'Sold'];

  // Initialize inventory data
  useEffect(() => {
    if (isOpen) {
      if (initialInventory.length > 0) {
        setInventory(initialInventory);
      } else {
        // Generate default inventory items
        const defaultInventory: UnitInventoryItem[] = Array.from({ length: totalUnits }, (_, i) => ({
          id: `unit-${i + 1}`,
          tower: 'Tower 1',
          floorNo: String(Math.floor(i / 10) + 1),
          unitNo: `SKY${String(i + 1).padStart(3, '0')}`,
          exactPrice: '3,96,00,00',
          status: i % 3 === 0 ? 'Available' : i % 3 === 1 ? 'Reserved' : 'Sold',
          selected: false,
        }));
        setInventory(defaultInventory);
      }
      setCurrentPage(1);
    }
  }, [isOpen, totalUnits, initialInventory]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      
      Object.keys(showTowerDropdown).forEach((key) => {
        if (showTowerDropdown[key] && towerDropdownRefs.current[key] && !towerDropdownRefs.current[key]?.contains(target)) {
          setShowTowerDropdown((prev) => ({ ...prev, [key]: false }));
        }
      });

      Object.keys(showStatusDropdown).forEach((key) => {
        if (showStatusDropdown[key] && statusDropdownRefs.current[key] && !statusDropdownRefs.current[key]?.contains(target)) {
          setShowStatusDropdown((prev) => ({ ...prev, [key]: false }));
        }
      });
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, showTowerDropdown, showStatusDropdown]);

  if (!isOpen) return null;

  const totalPages = Math.ceil(inventory.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = inventory.slice(startIndex, endIndex);

  const handleInputChange = (id: string, field: keyof UnitInventoryItem, value: string) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleCheckboxChange = (id: string) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const handleSelectAll = () => {
    const allSelected = currentItems.every((item) => item.selected);
    setInventory((prev) =>
      prev.map((item) => {
        if (currentItems.some((ci) => ci.id === item.id)) {
          return { ...item, selected: !allSelected };
        }
        return item;
      })
    );
  };

  const handleReset = () => {
    const defaultInventory: UnitInventoryItem[] = Array.from({ length: totalUnits }, (_, i) => ({
      id: `unit-${i + 1}`,
      tower: 'Tower 1',
      floorNo: String(Math.floor(i / 10) + 1),
      unitNo: `SKY${String(i + 1).padStart(3, '0')}`,
      exactPrice: '3,96,00,00',
      status: 'Available',
      selected: false,
    }));
    setInventory(defaultInventory);
  };

  const handleSave = () => {
    onSave(inventory);
    onClose();
  };

  const getStatusColor = (status: string) => {
    // Apply colored background to the button to show current status
    switch (status) {
      case 'Available':
        return 'bg-green-500 text-white';
      case 'Reserved':
        return 'bg-yellow-500 text-white';
      case 'Sold':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg w-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#004236] text-white px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div className="text-lg font-semibold">Unit Inventory</div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-900">{unitType}</h3>
            {/* Pagination - Top Right */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, inventory.length)} of {inventory.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`min-w-[32px] px-2 py-1 border border-gray-300 rounded text-sm transition-colors ${
                        currentPage === pageNum
                          ? 'bg-[#004236] text-white border-[#004236]'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <>
                    <span className="px-1 text-gray-400">...</span>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      className="min-w-[32px] px-2 py-1 border border-gray-300 rounded text-sm bg-white hover:bg-gray-50 transition-colors"
                    >
                      {totalPages}
                    </button>
                  </>
                )}
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 w-16">#</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">TOWER</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 w-32">FLOOR NO</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">UNIT NO.</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700 w-40">EXACT PRICE</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50 border-b border-gray-100 transition-colors">
                    <td className="px-4 py-3 text-gray-700">{startIndex + index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowTowerDropdown((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className="w-full text-left border border-gray-300 rounded px-3 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#16634a]"
                        >
                          {item.tower}
                          <span className="float-right">▼</span>
                        </button>
                        {showTowerDropdown[item.id] && (
                          <div
                            ref={(el) => (towerDropdownRefs.current[item.id] = el)}
                            className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto"
                          >
                            {towerOptions.map((tower) => (
                              <button
                                key={tower}
                                type="button"
                                onClick={() => {
                                  handleInputChange(item.id, 'tower', tower);
                                  setShowTowerDropdown((prev) => ({ ...prev, [item.id]: false }));
                                }}
                                className="w-full text-left px-3 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                              >
                                {tower}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 w-32">
                      <input
                        type="text"
                        value={item.floorNo}
                        onChange={(e) => handleInputChange(item.id, 'floorNo', e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16634a] focus:border-transparent"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.unitNo}
                        onChange={(e) => handleInputChange(item.id, 'unitNo', e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16634a] focus:border-transparent"
                      />
                    </td>
                    <td className="px-4 py-3 w-40">
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={item.exactPrice}
                          onChange={(e) => handleInputChange(item.id, 'exactPrice', e.target.value)}
                          className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#16634a] focus:border-transparent"
                        />
                        <div className="w-12 border border-gray-300 rounded px-2 py-1.5 text-xs text-gray-500 bg-gray-100 flex items-center justify-center">
                          Rs
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowStatusDropdown((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className={`w-full text-left border border-gray-300 rounded-lg px-3 py-1.5 text-sm flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#16634a] ${getStatusColor(item.status)}`}
                        >
                          <span>{item.status || 'Select Status'}</span>
                          <span className="ml-2 text-white text-xs opacity-80">▼</span>
                        </button>
                        {showStatusDropdown[item.id] && (
                          <div
                            ref={(el) => (statusDropdownRefs.current[item.id] = el)}
                            className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto"
                          >
                            {statusOptions.map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => {
                                  handleInputChange(item.id, 'status', status);
                                  setShowStatusDropdown((prev) => ({ ...prev, [item.id]: false }));
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-800 hover:bg-[#f3fdfa]"
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4 flex justify-end gap-4 bg-white">
          <button
            onClick={handleReset}
            className="px-6 py-2 border border-[#16634a] text-[#16634a] rounded-lg font-semibold hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-[#004236] text-white rounded-lg font-semibold hover:opacity-90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnitInventoryModal;

