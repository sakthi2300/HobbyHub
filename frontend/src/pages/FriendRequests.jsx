import React, { useEffect, useState } from 'react';
import api, { userService } from '../services/api';
import FriendList from '../components/FriendList';
import { toast } from 'react-toastify';

const FriendRequests = () => {
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [me, setMe] = useState(null);

  useEffect(() => {
    const load = async () => {
      const profile = await userService.getMe();
      setMe(profile);
      const [reqRes, listRes] = await Promise.all([
        api.get(`/friends/requests/${profile.id}`),
        api.get(`/friends/list/${profile.id}`)
      ]);
      setRequests(reqRes.data || []);
      setFriends(listRes.data || []);
    };
    load();
  }, []);

  const accept = async (senderId) => {
    try {
      await api.post('/friends/accept', { senderId });
      toast.success('Friend added');
      setRequests((r) => r.filter((u) => u._id !== senderId));
      setFriends((f) => [...f, requests.find((u) => u._id === senderId)].filter(Boolean));
    } catch (e) {
      toast.error('Failed to accept');
    }
  };

  const openChat = (friend) => {
    window.location.href = `/chat?mode=personal&target=${friend._id}`;
  };

  if (!me) return <div className="p-4">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="border rounded p-4 bg-white">
        <h3 className="font-semibold mb-3">Incoming Friend Requests</h3>
        <div className="space-y-2">
          {requests.map((u) => (
            <div key={u._id} className="p-2 border rounded flex items-center justify-between">
              <div>
                <div className="font-medium">{u.name}</div>
                <div className="text-xs text-gray-600">{u.favoriteSport} • {u.currentLocation}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => accept(u._id)} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Accept</button>
              </div>
            </div>
          ))}
          {requests.length === 0 && <div className="text-sm text-gray-600">No pending requests.</div>}
        </div>
      </div>

      <div className="border rounded p-4 bg-white">
        <h3 className="font-semibold mb-3">Your Friends</h3>
        <FriendList friends={friends} onOpenChat={openChat} />
      </div>
    </div>
  );
};

export default FriendRequests;


