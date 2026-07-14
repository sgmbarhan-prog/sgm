import React, { useState } from 'react';
import { Book, Plus, Trash2, Search, ArrowUpRight, ArrowDownLeft, Landmark } from 'lucide-react';

interface BookItem {
  id: string;
  title: string;
  author: string;
  subject: string;
  copies: number;
  available: number;
  rackNo: string;
}

interface IssueLog {
  id: string;
  studentName: string;
  bookTitle: string;
  issueDate: string;
  dueDate: string;
  status: 'issued' | 'returned';
}

interface LibraryModuleProps {
  triggerToast: (msg: string) => void;
  currentUserRole: string;
}

export default function LibraryModule({ triggerToast, currentUserRole }: LibraryModuleProps) {
  const [books, setBooks] = useState<BookItem[]>([
    { id: 'BK-001', title: 'Elements of Coordinate Geometry', author: 'S.L. Loney', subject: 'Mathematics', copies: 8, available: 6, rackNo: 'Rack-A4' },
    { id: 'BK-002', title: 'Concepts of Physics (Vol 1)', author: 'H.C. Verma', subject: 'Physics', copies: 12, available: 9, rackNo: 'Rack-B2' },
    { id: 'BK-003', title: 'Modern Inorganic Chemistry', author: 'R.D. Madan', subject: 'Chemistry', copies: 6, available: 5, rackNo: 'Rack-C1' },
    { id: 'BK-004', title: 'History of Modern India', author: 'Bipan Chandra', subject: 'Social Studies', copies: 4, available: 1, rackNo: 'Rack-D3' }
  ]);

  const [logs, setLogs] = useState<IssueLog[]>([
    { id: 'LOG-301', studentName: 'Rahul Gupta', bookTitle: 'Concepts of Physics (Vol 1)', issueDate: '2026-07-01', dueDate: '2026-07-15', status: 'issued' },
    { id: 'LOG-302', studentName: 'Priya Sen', bookTitle: 'Modern Inorganic Chemistry', issueDate: '2026-06-20', dueDate: '2026-07-04', status: 'returned' }
  ]);

  const [activeTab, setActiveTab] = useState<'books' | 'logs'>('books');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    subject: 'Mathematics',
    copies: 5,
    rackNo: 'Rack-A1'
  });

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.title.trim() || !newBook.author.trim()) return;

    const bookItem: BookItem = {
      id: `BK-${Math.floor(100 + Math.random() * 900)}`,
      title: newBook.title,
      author: newBook.author,
      subject: newBook.subject,
      copies: Number(newBook.copies),
      available: Number(newBook.copies),
      rackNo: newBook.rackNo
    };

    setBooks([...books, bookItem]);
    setNewBook({
      title: '',
      author: '',
      subject: 'Mathematics',
      copies: 5,
      rackNo: 'Rack-A1'
    });
    setIsAdding(false);
    triggerToast(`Book "${bookItem.title}" catalogued successfully!`);
  };

  const handleDeleteBook = (id: string, title: string) => {
    setBooks(books.filter(b => b.id !== id));
    triggerToast(`Book "${title}" removed from database.`);
  };

  const handleReturnBook = (logId: string, bookTitle: string) => {
    setLogs(logs.map(l => l.id === logId ? { ...l, status: 'returned' } : l));
    setBooks(books.map(b => b.title === bookTitle ? { ...b, available: Math.min(b.copies, b.available + 1) } : b));
    triggerToast(`Book "${bookTitle}" marked as returned!`);
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isLibrarianOrAdmin = ['super_admin', 'admin', 'principal', 'librarian'].includes(currentUserRole);

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-400" />
            Library Catalog & Book Registry
          </h2>
          <p className="text-xs text-slate-500 font-medium">Manage library text books, search locations, track active book issues and returns.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-900 p-0.5 rounded-xl flex">
            <button
              onClick={() => setActiveTab('books')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'books' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
            >
              Books
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'logs' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
            >
              Issue History
            </button>
          </div>

          {isLibrarianOrAdmin && activeTab === 'books' && (
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {isAdding ? 'Cancel' : 'Catalogue Book'}
            </button>
          )}
        </div>
      </div>

      {isAdding && activeTab === 'books' && (
        <form onSubmit={handleAddBook} className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 font-medium">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Book Title</label>
            <input
              type="text"
              placeholder="e.g. Higher Algebra"
              value={newBook.title}
              onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Author Name</label>
            <input
              type="text"
              placeholder="e.g. Hall & Knight"
              value={newBook.author}
              onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subject / Category</label>
            <select
              value={newBook.subject}
              onChange={(e) => setNewBook({ ...newBook, subject: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Social Studies">Social Studies</option>
              <option value="English">English</option>
              <option value="Reference">Reference</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Copies</label>
            <input
              type="number"
              value={newBook.copies}
              onChange={(e) => setNewBook({ ...newBook, copies: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium font-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Almirah / Rack Location</label>
            <input
              type="text"
              placeholder="e.g. Rack-C3"
              value={newBook.rackNo}
              onChange={(e) => setNewBook({ ...newBook, rackNo: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium font-mono"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Catalogue Book
            </button>
          </div>
        </form>
      )}

      {/* Main Content Sections */}
      {activeTab === 'books' ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search books by title, author or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-900 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBooks.map((book) => (
              <div key={book.id} className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl flex justify-between gap-4 font-medium">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 font-bold text-[9px] rounded uppercase tracking-wide">
                      {book.subject}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">{book.rackNo}</span>
                  </div>
                  <h3 className="font-extrabold text-slate-200 text-sm truncate">{book.title}</h3>
                  <p className="text-[11px] text-slate-400">Author: <span className="text-slate-300 font-bold">{book.author}</span></p>

                  <div className="flex gap-4 pt-1.5 text-[10px] text-slate-500 font-bold">
                    <span>In Stock: <span className="text-slate-300 font-mono">{book.copies}</span></span>
                    <span>Available: <span className={book.available > 0 ? "text-emerald-400 font-mono" : "text-rose-400 font-mono"}>{book.available}</span></span>
                  </div>
                </div>

                <div className="flex flex-col justify-between items-end">
                  <span className="text-[10px] font-mono text-slate-500 font-bold">{book.id}</span>
                  {isLibrarianOrAdmin && (
                    <button
                      onClick={() => handleDeleteBook(book.id, book.title)}
                      className="p-1 hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 rounded transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Issue History Log */
        <div className="border border-slate-900 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Log ID</th>
                  <th className="p-3">Issued To</th>
                  <th className="p-3">Book Title</th>
                  <th className="p-3">Issue Date</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                  {isLibrarianOrAdmin && <th className="p-3 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/30 text-slate-300">
                    <td className="p-3 font-mono text-indigo-400 text-[10px]">{log.id}</td>
                    <td className="p-3 font-extrabold text-slate-200">{log.studentName}</td>
                    <td className="p-3 font-bold text-slate-300">{log.bookTitle}</td>
                    <td className="p-3 font-mono text-slate-400">{log.issueDate}</td>
                    <td className="p-3 font-mono text-slate-400">{log.dueDate}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                        log.status === 'issued' 
                          ? 'bg-amber-600/15 text-amber-400 border border-amber-500/10' 
                          : 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/10'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    {isLibrarianOrAdmin && (
                      <td className="p-3 text-center">
                        {log.status === 'issued' && (
                          <button
                            onClick={() => handleReturnBook(log.id, log.bookTitle)}
                            className="px-2 py-1 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded text-[10px] font-bold transition cursor-pointer"
                          >
                            Mark Returned
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
