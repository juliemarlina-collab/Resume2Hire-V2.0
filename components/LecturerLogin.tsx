import React, { useState } from 'react';
import { ApiService } from '../services/apiService';

interface LecturerLoginProps {
  onSuccess: (key: string) => void;
  onBack: () => void;
}

const LecturerLogin: React.FC<LecturerLoginProps> = ({ onSuccess, onBack }) => {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await ApiService.lecturerLogin(key);
      onSuccess(result.token);
    } catch (err) {
      setError("Hero Key Denied! 🛑 Access unauthorized.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 animate-[pop_0.4s_ease-out]">
      <div className="comic-box p-10 bg-white relative">
        <div className="absolute -top-6 -right-6 bg-comic-ink text-white p-3 font-head text-2xl rotate-12 border-4 border-black">
          STAFF ONLY
        </div>
        
        <h2 className="text-4xl font-head mb-6 text-center uppercase text-comic-blue">Lecturer HQ</h2>
        
        {error && (
          <div className="bg-red-50 border-4 border-comic-red p-4 mb-6 rounded text-comic-red font-bold text-sm animate-bounce">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-head text-lg mb-2 uppercase tracking-tight">Identity Token</label>
            <input 
              type="password" 
              value={key}
              onChange={(e) => setKey(e.target.value)}
              disabled={loading}
              className="comic-input w-full p-4 rounded-xl text-center text-2xl tracking-[4px] md:tracking-[8px]" 
              placeholder="••••••••"
              required
            />
            <p className="text-[10px] font-bold text-gray-400 mt-2 text-center uppercase tracking-widest">Case-sensitive secure key</p>
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !key.trim()}
            className="comic-btn bg-comic-yellow w-full py-4 text-2xl rounded-xl shadow-comic disabled:opacity-50"
          >
            {loading ? 'VALIDATING...' : 'ACCESS PORTAL →'}
          </button>
          
          <button 
            type="button" 
            onClick={onBack} 
            className="w-full text-center text-xs font-black uppercase text-gray-400 hover:text-comic-ink transition-colors"
          >
            Return to Landing
          </button>
        </form>
      </div>
    </div>
  );
};

export default LecturerLogin;