import React from 'react';

const SearchUserCard = ({ user, onAdd, onChat }) => {
  return (
    <div className="p-3 border rounded bg-white flex items-center justify-between">
      <div>
        <div className="font-medium">{user.name}</div>
        <div className="text-sm text-gray-600">{user.favoriteSport} • {user.currentLocation}</div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAdd(user)} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Send Request</button>
        {onChat && <button onClick={() => onChat(user)} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">Chat</button>}
      </div>
    </div>
  );
};

export default SearchUserCard;


