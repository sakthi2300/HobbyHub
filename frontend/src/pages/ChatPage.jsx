import React, { useEffect, useMemo, useState } from 'react';
import ChatBox from '../components/ChatBox';
import { useSearchParams } from 'react-router-dom';
import api, { userService } from '../services/api';

const ChatPage = () => {
  const user = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
  }, []);
  const [mode, setMode] = useState('group'); // 'group' or 'personal'
  const [targetId, setTargetId] = useState('');
  const [searchParams] = useSearchParams();
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    const m = searchParams.get('mode');
    const t = searchParams.get('target');
    if (m === 'group' || m === 'personal') setMode(m);
    if (t) setTargetId(t);
  }, [searchParams]);

  useEffect(() => {
    const loadFriends = async () => {
      try {
        const me = await userService.getMe();
        const res = await api.get(`/friends/list/${me.id}`);
        setFriends(res.data || []);
      } catch {}
    };
    loadFriends();
  }, []);

  const roomId = mode === 'group' ? `group_${targetId}` : [user?.id, targetId].sort().join('_');

  return (
    <div className="max-w-5xl mx-auto p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="md:col-span-1 border rounded p-3 bg-white h-[28rem] overflow-auto">
        <div className="font-semibold mb-2">Friends</div>
        {friends.length === 0 ? (
          <div className="text-sm text-gray-600">
            No friends yet. Send or accept requests in the Friends page.
            <div className="mt-2">
              <a href="/friend-requests" className="text-blue-600 underline">Go to Friends</a>
            </div>
          </div>
        ) : (
          <ul className="space-y-1">
            {friends.map(f => (
              <li key={f._id}>
                <button className={`w-full text-left px-2 py-2 rounded ${targetId===f._id && mode==='personal' ? 'bg-blue-50' : 'hover:bg-gray-50'}`} onClick={() => { setMode('personal'); setTargetId(f._id); }}>
                  <div className="font-medium text-sm">{f.name}</div>
                  <div className="text-xs text-gray-600">{f.favoriteSport} • {f.currentLocation}</div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="md:col-span-2">
        <h2 className="text-xl font-semibold mb-3">Chat</h2>
        <div className="mb-3 flex gap-3 items-end">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Chat Type</label>
            <select className="border rounded px-3 py-2" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="group">Group Chat</option>
              <option value="personal">Personal Chat</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-600 mb-1">{mode === 'group' ? 'Group ID' : 'User ID'}</label>
            <input className="w-full border rounded px-3 py-2" value={targetId} onChange={(e) => setTargetId(e.target.value)} placeholder={mode === 'group' ? 'Enter group Mongo ID' : 'Enter user Mongo ID'} />
          </div>
        </div>
        {targetId && user?.id && (
          <ChatBox roomId={roomId} mode={mode} counterpartId={targetId} currentUserId={user.id} />
        )}
      </div>
    </div>
  );
};

export default ChatPage;


