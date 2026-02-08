import React from 'react';

const FriendList = ({ friends, onOpenChat }) => {
  return (
    <div className="space-y-2">
      {friends.map((f) => (
        <div key={f._id} className="p-2 border rounded flex items-center justify-between bg-white">
          <div>
            <div className="font-medium">{f.name}</div>
            <div className="text-xs text-gray-600">{f.favoriteSport} • {f.currentLocation}</div>
          </div>
          <button onClick={() => onOpenChat(f)} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">Open Chat</button>
        </div>
      ))}
    </div>
  );
};

export default FriendList;


