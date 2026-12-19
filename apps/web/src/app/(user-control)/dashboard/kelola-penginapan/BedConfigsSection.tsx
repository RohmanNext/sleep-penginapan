import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { adminActionDelete, adminActionIcon } from "../adminActionStyles";
import { BedConfig } from "./types";

interface RoomConfigProps {
  bedConfigs: BedConfig[];
  onChange: (configs: BedConfig[]) => void;
}

const EMPTY_CONFIG: BedConfig = {
  maxKasur: 1,
  maxAdult: 1,
  maxChild: 0,
  maxKamar: 1,
  harga: 0,
  hargaPerChild: 0,
};

// Numeric input that properly displays "0"
function NumericInput({
  value,
  min,
  onChange,
  required,
}: {
  value: number;
  min: number;
  onChange: (val: number) => void;
  required?: boolean;
}) {
  const [raw, setRaw] = useState(String(value));

  // Sync if external value changes (e.g. when editing a stay)
  useEffect(() => {
    setRaw(String(value));
  }, [value]);

  return (
    <input
      required={required}
      type="number"
      min={min}
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        const num = Number(e.target.value);
        if (e.target.value !== "" && !isNaN(num)) {
          onChange(num);
        }
      }}
      onBlur={() => {
        const num = Number(raw);
        if (raw === "" || isNaN(num) || num < min) {
          setRaw(String(min));
          onChange(min);
        } else {
          setRaw(String(num));
          onChange(num);
        }
      }}
      className="w-full bg-white border-2 border-black p-2 font-semibold text-xs rounded-xl text-center outline-none focus:ring-4 focus:ring-[#ffcc00]/20"
    />
  );
}

export const BedConfigsSection: React.FC<RoomConfigProps> = ({ bedConfigs, onChange }) => {
  const canAdd = bedConfigs.length === 0;

  const addBedConfig = () => {
    if (!canAdd) return;
    onChange([{ ...EMPTY_CONFIG }]);
  };

  const removeBedConfig = () => {
    onChange([]);
  };

  const updateBedConfig = (updatedFields: Partial<BedConfig>) => {
    if (bedConfigs.length === 0) return;
    onChange([{ ...bedConfigs[0], ...updatedFields }]);
  };

  const config = bedConfigs[0];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center border-black pb-2">
        <div>
          <span className="block font-semibold uppercase text-[10px] tracking-wider text-black">
            Available Rooms
          </span>
          <span className="block text-[8px] font-semibold text-stone-400 uppercase mt-0.5">
            Maximum 1 room type per stay
          </span>
        </div>
        {canAdd && (
          <button
            type="button"
            onClick={addBedConfig}
            className="bg-black text-white hover:bg-[#ffcc00] hover:text-black border-2 border-black px-3 py-1 rounded-xl font-semibold text-[9px] uppercase shadow-[2.5px_2.5px_0px_0px_black] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer shrink-0"
          >
            + Add Room
          </button>
        )}
      </div>

      <div className="space-y-3">
        {!config ? (
          <div className="text-center py-4 text-[9px] font-semibold uppercase text-stone-400 italic bg-stone-50 border-2 border-dashed border-stone-200 rounded-2xl">
            No room configuration yet
          </div>
        ) : (
          <div className="bg-stone-50 border-[3px] border-black p-4 rounded-2xl relative shadow-[4px_4px_0px_0px_black] space-y-4">
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-semibold uppercase tracking-widest text-black">
                Room #1
              </span>
              <button
                type="button"
                onClick={removeBedConfig}
                title="Remove room configuration"
                aria-label="Remove room configuration"
                className={`${adminActionDelete} rounded-xl hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none`}
              >
                <FaTrash className={`${adminActionIcon} text-inherit`} />
              </button>
            </div>

            {/* Row 1: Max Beds | Max Adult | Max Child */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">Max Beds</span>
                <NumericInput
                  required
                  min={1}
                  value={config.maxKasur}
                  onChange={(val) => updateBedConfig({ maxKasur: val })}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">Max Adult</span>
                <NumericInput
                  required
                  min={1}
                  value={config.maxAdult}
                  onChange={(val) => updateBedConfig({ maxAdult: val })}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">Max Child</span>
                <NumericInput
                  required
                  min={0}
                  value={config.maxChild}
                  onChange={(val) => updateBedConfig({ maxChild: val })}
                />
              </div>
            </div>

            {/* Row 2: Max Rooms | Price */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">Max Rooms</span>
                <NumericInput
                  required
                  min={1}
                  value={config.maxKamar}
                  onChange={(val) => updateBedConfig({ maxKamar: val })}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">Price (Rp)</span>
                <NumericInput
                  required
                  min={0}
                  value={config.harga}
                  onChange={(val) => updateBedConfig({ harga: val })}
                />
              </div>
            </div>

            {/* Row 3: Price Per Child (only if maxChild > 0) */}
            {config.maxChild > 0 && (
              <div className="flex flex-col">
                <span className="text-[8px] font-semibold text-stone-400 uppercase tracking-widest mb-1.5">
                  Price Per Child (Rp)
                  <span className="ml-1 text-stone-300 normal-case font-semibold">— extra per child</span>
                </span>
                <NumericInput
                  required
                  min={0}
                  value={config.hargaPerChild}
                  onChange={(val) => updateBedConfig({ hargaPerChild: val })}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
