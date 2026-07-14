import React, { useState } from 'react';
import { Truck, Home, Package, Plus, Trash2, Shield, Eye, ShieldCheck, HelpCircle } from 'lucide-react';

interface TransportItem {
  id: string;
  routeName: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  charges: number;
}

interface HostelRoom {
  id: string;
  building: string;
  roomNo: string;
  roomType: string;
  wardenName: string;
  occupancy: string;
}

interface InventoryItem {
  id: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

interface FacilityManagementModuleProps {
  triggerToast: (msg: string) => void;
  currentUserRole: string;
}

export default function FacilityManagementModule({ triggerToast, currentUserRole }: FacilityManagementModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'transport' | 'hostel' | 'inventory'>('transport');

  // Transport State
  const [routes, setRoutes] = useState<TransportItem[]>([
    { id: 'TR-1', routeName: 'Route 1 (Indira Nagar / Gomti Nagar)', vehicleNo: 'UP 32 AT 8812', driverName: 'Gopal Yadav', driverPhone: '94500 88823', charges: 1200 },
    { id: 'TR-2', routeName: 'Route 2 (Hazratganj / Charbagh)', vehicleNo: 'UP 32 BT 4421', driverName: 'Sohan Chaurasia', driverPhone: '94500 44212', charges: 1500 },
    { id: 'TR-3', routeName: 'Route 3 (Alambagh / Krishna Nagar)', vehicleNo: 'UP 32 CT 3302', driverName: 'Baldev Singh', driverPhone: '94500 33012', charges: 1800 }
  ]);

  // Hostel State
  const [hostelRooms, setHostelRooms] = useState<HostelRoom[]>([
    { id: 'RM-101', building: 'Boys Block A', roomNo: '101', roomType: '3 Seater', wardenName: 'Shambhu Dutt', occupancy: '2 / 3 Occupied' },
    { id: 'RM-102', building: 'Boys Block A', roomNo: '102', roomType: '2 Seater', wardenName: 'Shambhu Dutt', occupancy: '2 / 2 Full' },
    { id: 'RM-201', building: 'Girls Block B', roomNo: '201', roomType: '3 Seater', wardenName: 'Sudha Jha', occupancy: '1 / 3 Occupied' },
    { id: 'RM-202', building: 'Girls Block B', roomNo: '202', roomType: 'Single Seater', wardenName: 'Sudha Jha', occupancy: '0 / 1 Empty' }
  ]);

  // Inventory State
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 'INV-01', itemName: 'Whiteboard Markers (Blue/Black)', category: 'Stationery', quantity: 120, unit: 'Boxes', status: 'In Stock' },
    { id: 'INV-02', itemName: 'Floor Cleaner (Phenyl)', category: 'Housekeeping', quantity: 4, unit: 'Liters', status: 'Low Stock' },
    { id: 'INV-03', itemName: 'A4 Printing Sheets', category: 'Stationery', quantity: 25, unit: 'Reams', status: 'In Stock' },
    { id: 'INV-04', itemName: 'First-Aid Bandages / Antiseptic', category: 'Medical', quantity: 0, unit: 'Kits', status: 'Out of Stock' }
  ]);

  // Addition states
  const [isAdding, setIsAdding] = useState(false);
  const [newRoute, setNewRoute] = useState({ routeName: '', vehicleNo: '', driverName: '', driverPhone: '', charges: 1000 });
  const [newRoom, setNewRoom] = useState({ building: 'Boys Block A', roomNo: '', roomType: '3 Seater', wardenName: '', occupancy: '0 / 3 Empty' });
  const [newInv, setNewInv] = useState({ itemName: '', category: 'Stationery', quantity: 10, unit: 'Units' });

  const isEditable = ['super_admin', 'admin', 'principal'].includes(currentUserRole);

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoute.routeName.trim() || !newRoute.vehicleNo.trim()) return;

    const routeItem: TransportItem = {
      id: `TR-${routes.length + 1}`,
      routeName: newRoute.routeName,
      vehicleNo: newRoute.vehicleNo,
      driverName: newRoute.driverName || 'Not Assigned',
      driverPhone: newRoute.driverPhone || 'Not Configured',
      charges: Number(newRoute.charges) || 1000
    };

    setRoutes([...routes, routeItem]);
    setNewRoute({ routeName: '', vehicleNo: '', driverName: '', driverPhone: '', charges: 1000 });
    setIsAdding(false);
    triggerToast(`Transport route catalogued successfully!`);
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoom.roomNo.trim() || !newRoom.wardenName.trim()) return;

    const roomItem: HostelRoom = {
      id: `RM-${newRoom.roomNo}`,
      building: newRoom.building,
      roomNo: newRoom.roomNo,
      roomType: newRoom.roomType,
      wardenName: newRoom.wardenName,
      occupancy: newRoom.occupancy
    };

    setHostelRooms([...hostelRooms, roomItem]);
    setNewRoom({ building: 'Boys Block A', roomNo: '', roomType: '3 Seater', wardenName: '', occupancy: '0 / 3 Empty' });
    setIsAdding(false);
    triggerToast(`Hostel Room ${roomItem.roomNo} registered successfully!`);
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInv.itemName.trim()) return;

    const qty = Number(newInv.quantity) || 0;
    const invItem: InventoryItem = {
      id: `INV-${Math.floor(10 + Math.random() * 90)}`,
      itemName: newInv.itemName,
      category: newInv.category,
      quantity: qty,
      unit: newInv.unit,
      status: qty === 0 ? 'Out of Stock' : qty < 5 ? 'Low Stock' : 'In Stock'
    };

    setInventory([...inventory, invItem]);
    setNewInv({ itemName: '', category: 'Stationery', quantity: 10, unit: 'Units' });
    setIsAdding(false);
    triggerToast(`Inventory item "${invItem.itemName}" updated successfully!`);
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      {/* Tab Selectors */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl">
            {activeSubTab === 'transport' && <Truck className="w-5 h-5 text-indigo-400" />}
            {activeSubTab === 'hostel' && <Home className="w-5 h-5 text-indigo-400" />}
            {activeSubTab === 'inventory' && <Package className="w-5 h-5 text-indigo-400" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 capitalize">
              School Facility & Amenities ({activeSubTab})
            </h2>
            <p className="text-xs text-slate-500 font-medium">Configure buses, student hostels, and store room inventories.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setActiveSubTab('transport'); setIsAdding(false); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'transport' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Truck className="w-3.5 h-3.5" /> Transport
          </button>
          <button
            onClick={() => { setActiveSubTab('hostel'); setIsAdding(false); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'hostel' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" /> Hostel Lodges
          </button>
          <button
            onClick={() => { setActiveSubTab('inventory'); setIsAdding(false); }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'inventory' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" /> Store Room
          </button>
        </div>
      </div>

      {/* Primary Action Button */}
      {isEditable && !isAdding && (
        <div className="flex justify-end">
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add New {activeSubTab} Record
          </button>
        </div>
      )}

      {/* Forms Selection */}
      {isAdding && (
        <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl space-y-4 font-medium">
          <div className="flex items-center justify-between border-b border-slate-900 pb-2">
            <span className="text-xs font-bold text-slate-300">Catalogue New {activeSubTab} Data</span>
            <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-slate-300 text-xs font-bold">Cancel</button>
          </div>

          {activeSubTab === 'transport' && (
            <form onSubmit={handleAddRoute} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Route description</label>
                <input
                  type="text"
                  placeholder="e.g. Route 4 (Hazratganj)"
                  value={newRoute.routeName}
                  onChange={(e) => setNewRoute({ ...newRoute, routeName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bus / Van Number</label>
                <input
                  type="text"
                  placeholder="e.g. UP 32 XX XXXX"
                  value={newRoute.vehicleNo}
                  onChange={(e) => setNewRoute({ ...newRoute, vehicleNo: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Driver Name</label>
                <input
                  type="text"
                  placeholder="e.g. S. Yadav"
                  value={newRoute.driverName}
                  onChange={(e) => setNewRoute({ ...newRoute, driverName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Driver Phone</label>
                <input
                  type="text"
                  placeholder="e.g. 94500 XXXXX"
                  value={newRoute.driverPhone}
                  onChange={(e) => setNewRoute({ ...newRoute, driverPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Monthly Charges (₹)</label>
                <input
                  type="number"
                  value={newRoute.charges}
                  onChange={(e) => setNewRoute({ ...newRoute, charges: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="lg:col-span-3 flex justify-end">
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer">
                  Save Route Details
                </button>
              </div>
            </form>
          )}

          {activeSubTab === 'hostel' && (
            <form onSubmit={handleAddRoom} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Building Hostel Block</label>
                <select
                  value={newRoom.building}
                  onChange={(e) => setNewRoom({ ...newRoom, building: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="Boys Block A">Boys Block A</option>
                  <option value="Girls Block B">Girls Block B</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Room Number</label>
                <input
                  type="text"
                  placeholder="e.g. 104"
                  value={newRoom.roomNo}
                  onChange={(e) => setNewRoom({ ...newRoom, roomNo: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Room Type</label>
                <select
                  value={newRoom.roomType}
                  onChange={(e) => setNewRoom({ ...newRoom, roomType: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="Single Seater">Single Seater</option>
                  <option value="2 Seater">2 Seater</option>
                  <option value="3 Seater">3 Seater</option>
                  <option value="Dormitory">Dormitory</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Head Warden Name</label>
                <input
                  type="text"
                  placeholder="e.g. Shambhu Dutt"
                  value={newRoom.wardenName}
                  onChange={(e) => setNewRoom({ ...newRoom, wardenName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div className="lg:col-span-3 flex justify-end">
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer">
                  Save Room Allocation
                </button>
              </div>
            </form>
          )}

          {activeSubTab === 'inventory' && (
            <form onSubmit={handleAddInventory} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-medium">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Item / Consumable Name</label>
                <input
                  type="text"
                  placeholder="e.g. Printing Paper"
                  value={newInv.itemName}
                  onChange={(e) => setNewInv({ ...newInv, itemName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Inventory Category</label>
                <select
                  value={newInv.category}
                  onChange={(e) => setNewInv({ ...newInv, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                >
                  <option value="Stationery">Stationery</option>
                  <option value="Housekeeping">Housekeeping</option>
                  <option value="Medical">Medical</option>
                  <option value="Sports">Sports Equipment</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Starting Stock Qty</label>
                <input
                  type="number"
                  value={newInv.quantity}
                  onChange={(e) => setNewInv({ ...newInv, quantity: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Measurement Unit</label>
                <input
                  type="text"
                  placeholder="e.g. Boxes, Reams, Liters"
                  value={newInv.unit}
                  onChange={(e) => setNewInv({ ...newInv, unit: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="lg:col-span-3 flex justify-end">
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer">
                  Update Store stock
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Main Tables */}
      <div className="border border-slate-900 rounded-xl overflow-hidden bg-slate-900/10">
        <div className="overflow-x-auto">
          {activeSubTab === 'transport' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Route ID</th>
                  <th className="p-3">Coverage & Stop Details</th>
                  <th className="p-3">Vehicle Number</th>
                  <th className="p-3">Driver Details</th>
                  <th className="p-3">Fee Charges (₹/Mo)</th>
                  {isEditable && <th className="p-3 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {routes.map((rt) => (
                  <tr key={rt.id} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-indigo-400 font-bold">{rt.id}</td>
                    <td className="p-3 font-extrabold text-slate-100">{rt.routeName}</td>
                    <td className="p-3 font-mono text-slate-200 uppercase">{rt.vehicleNo}</td>
                    <td className="p-3">
                      <p className="font-bold text-slate-200">{rt.driverName}</p>
                      <p className="text-[10px] text-slate-500 font-semibold font-mono">Ph: {rt.driverPhone}</p>
                    </td>
                    <td className="p-3 font-mono text-slate-200 font-bold">₹{rt.charges}</td>
                    {isEditable && (
                      <td className="p-3 text-center">
                        <button
                          onClick={() => { setRoutes(routes.filter(r => r.id !== rt.id)); triggerToast('Route removed'); }}
                          className="p-1 hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeSubTab === 'hostel' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Room ID</th>
                  <th className="p-3">Hostel Block</th>
                  <th className="p-3">Room Number</th>
                  <th className="p-3">Room Type</th>
                  <th className="p-3">Hostel Warden</th>
                  <th className="p-3">Occupancy Status</th>
                  {isEditable && <th className="p-3 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {hostelRooms.map((rm) => (
                  <tr key={rm.id} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-indigo-400 font-bold">{rm.id}</td>
                    <td className="p-3 font-extrabold text-slate-100">{rm.building}</td>
                    <td className="p-3 font-mono text-slate-200">{rm.roomNo}</td>
                    <td className="p-3">{rm.roomType}</td>
                    <td className="p-3 text-slate-400">{rm.wardenName}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        rm.occupancy.includes('Full') 
                          ? 'bg-rose-600/15 text-rose-400 border border-rose-500/10' 
                          : 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/10'
                      }`}>
                        {rm.occupancy}
                      </span>
                    </td>
                    {isEditable && (
                      <td className="p-3 text-center">
                        <button
                          onClick={() => { setHostelRooms(hostelRooms.filter(r => r.id !== rm.id)); triggerToast('Room un-allocated'); }}
                          className="p-1 hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeSubTab === 'inventory' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Item ID</th>
                  <th className="p-3">Item Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Quantity In-Stock</th>
                  <th className="p-3">Unit</th>
                  <th className="p-3">Supply Health</th>
                  {isEditable && <th className="p-3 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {inventory.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-indigo-400 font-bold">{inv.id}</td>
                    <td className="p-3 font-extrabold text-slate-100">{inv.itemName}</td>
                    <td className="p-3">{inv.category}</td>
                    <td className="p-3 font-mono text-slate-200">{inv.quantity}</td>
                    <td className="p-3 text-slate-400 font-semibold">{inv.unit}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        inv.status === 'In Stock' 
                          ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/10'
                          : inv.status === 'Low Stock'
                          ? 'bg-amber-600/15 text-amber-400 border border-amber-500/10'
                          : 'bg-rose-600/15 text-rose-400 border border-rose-500/10'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    {isEditable && (
                      <td className="p-3 text-center">
                        <button
                          onClick={() => { setInventory(inventory.filter(i => i.id !== inv.id)); triggerToast('Item deleted'); }}
                          className="p-1 hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
