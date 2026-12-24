import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/apiService';

interface LeaderboardProps {
  onBack: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ onBack }) => {
  const [ranks, setRanks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await ApiService.getLeaderboard();
        // Final display filtering
        const filtered = (res.leaderboard || []).slice(0, 20);
        setRanks(filtered);
      } catch (e) { console.error('Elite database offline.'); } finally { setLoading(false); }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="animate-[fadeIn_0.5s_ease-out] max-w-4xl mx-auto py-8 space-y-8 px-4">
      <div className="comic-box bg-comic-teal text-white p-8 text-center relative overflow-hidden">
        <h2 className="text-6xl font-head text-comic-yellow uppercase mb-2">HALL OF FAME 🏆</h2>
        <p className="text-xl font-bold uppercase tracking-widest italic opacity-80 text-sm">Top 20 Approved Elite Heroes</p>
      </div>

      <div className="comic-box bg-white overflow-hidden shadow-comic rounded-2xl">
        <div className="grid grid-cols-12 bg-comic-ink text-white p-4 font-head text-xl uppercase border-b-4 border-black">
          <div className="col-span-2">Rank</div>
          <div className="col-span-7">Hero Identity</div>
          <div className="col-span-3 text-right">ATS Match</div>
        </div>
        
        {loading ? <div className="p-20 text-center font-head text-2xl animate-pulse">📡 SCANNING ORBIT...</div> : (
          <div className="divide-y-4 divide-black">
            {ranks.map((s, i) => (
              <div key={i} className={`grid grid-cols-12 p-5 items-center ${i < 3 ? 'bg-comic-yellow/5' : ''}`}>
                <div className="col-span-2">
                  <div className={`w-12 h-12 rounded-full border-4 border-black flex items-center justify-center font-head text-3xl ${i === 0 ? 'bg-comic-yellow scale-110 shadow-comic' : i === 1 ? 'bg-gray-200' : i === 2 ? 'bg-orange-300' : 'bg-white'}`}>
                    {i + 1}
                  </div>
                </div>
                <div className="col-span-7">
                  <div className="font-head text-2xl uppercase leading-none text-comic-ink">{s.heroName || 'Anonymous Hero'}</div>
                  <div className="text-[10px] font-bold text-gray-400 italic uppercase">{s.program || 'Politeknik Excellence'}</div>
                </div>
                <div className="col-span-3 text-right">
                  <div className="text-4xl font-head text-comic-blue">{s.atsScore}%</div>
                </div>
              </div>
            ))}
            {ranks.length === 0 && <div className="p-24 text-center text-gray-400 font-head text-xl uppercase">No heroes approved yet.</div>}
          </div>
        )}
      </div>
      
      <div className="text-center space-y-4">
         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest italic">Note: Only lecturer-approved heroes with a valid mission score appear here.</p>
         <button onClick={onBack} className="comic-btn bg-comic-ink text-white px-12 py-3 rounded text-xl shadow-comic-hover">Return to HQ</button>
      </div>
    </div>
  );
};

export default Leaderboard;
