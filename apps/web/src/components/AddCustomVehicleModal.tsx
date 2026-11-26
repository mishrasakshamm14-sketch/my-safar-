import React, { useState } from 'react';
import { Car, Fuel, Plus, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { api } from '../lib/api';

interface AddCustomVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVehicleAdded: (vehicle: any) => void;
}

export const AddCustomVehicleModal: React.FC<AddCustomVehicleModalProps> = ({
  isOpen,
  onClose,
  onVehicleAdded
}) => {
  const [make, setMake] = useState('Royal Enfield');
  const [model, setModel] = useState('Scram 411');
  const [category, setCategory] = useState('Motorcycle');
  const [fuelType, setFuelType] = useState('Petrol');
  const [mileage, setMileage] = useState(28.5);
  const [tankCapacity, setTankCapacity] = useState(15.0);
  const [regNo, setRegNo] = useState('MH-27-BZ-7700');
  const [year, setYear] = useState(2023);
  const [odometer, setOdometer] = useState(9400);
  const [nickname, setNickname] = useState('Highway Scrambler');
  const [notes, setNotes] = useState('Equipped with luggage panniers and dual-sport all-terrain tyres.');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.addVehicle({
        make,
        model,
        category,
        fuel_type: fuelType,
        custom_mileage_kmpl: mileage,
        tank_capacity: tankCapacity,
        registration_number: regNo,
        year,
        odometer,
        nickname: nickname || `${make} ${model}`,
        notes
      });
      onVehicleAdded({
        nickname: nickname || `${make} ${model}`,
        make,
        model,
        category,
        fuel_type: fuelType,
        mileage_kmpl: mileage,
        tank_capacity: tankCapacity,
        registration_number: regNo
      });
      onClose();
    } catch (err: any) {
      setErrorMsg('Failed to save vehicle: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-ivory-50 border border-sandstone-400 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 adventure-shadow relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-800 font-bold text-lg p-1"
        >
          ✕
        </button>

        <div className="flex items-center space-x-3 pb-4 border-b border-sandstone-300">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-terracotta-400 flex items-center justify-center">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-600 block">
              SAFAR PERSONAL GARAGE
            </span>
            <h2 className="font-display font-extrabold text-2xl text-forest-900 tracking-tight">
              Add My Own Vehicle
            </h2>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-emergency-500/40 rounded-xl text-xs font-bold text-rose-900">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-forest-900 mb-1">Manufacturer (Make)</label>
              <input
                type="text"
                required
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="e.g. Royal Enfield, KTM, Mahindra"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-forest-900 mb-1">Model Name</label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Scram 411, Thar, Xpulse 200"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-forest-900 mb-1">Vehicle Type</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              >
                <option value="Motorcycle">Motorcycle</option>
                <option value="Scooter">Scooter</option>
                <option value="Car">Car</option>
                <option value="SUV">SUV</option>
                <option value="EV">Electric Vehicle (EV)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-forest-900 mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-forest-900 mb-1">
                Real-World Mileage ({fuelType === 'Electric' ? 'km/kWh' : 'kmpl'})
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={mileage}
                onChange={(e) => setMileage(parseFloat(e.target.value))}
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-forest-900 mb-1">
                Tank / Battery Capacity ({fuelType === 'Electric' ? 'kWh' : 'Litres'})
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={tankCapacity}
                onChange={(e) => setTankCapacity(parseFloat(e.target.value))}
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-forest-900 mb-1">Model Year</label>
              <input
                type="number"
                min="1990"
                max="2030"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-forest-900 mb-1">Nickname (Optional)</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Mountain Beast"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-forest-900 mb-1">Registration Number</label>
              <input
                type="text"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                placeholder="MH-27-XX-0000"
                className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-forest-900 mb-1">Notes / Custom Modifications</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Luggage racks, touring visor, barkbusters"
              className="w-full bg-white border border-sandstone-400 rounded-xl px-3 py-2 font-medium"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider shadow transition-all disabled:opacity-50"
            >
              {loading ? 'Adding Vehicle...' : '✓ Add Vehicle & Use for Route Calculations'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
