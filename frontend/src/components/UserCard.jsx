import React from 'react';

const UserCard = ({ user, onChat }) => {
  return (
    <div className="p-3 border rounded bg-white flex items-center justify-between">
      <div>
        <div className="font-medium">{user.name}</div>
        <div className="text-sm text-gray-600">{user.favoriteSport} • {user.currentLocation}</div>
      </div>
      <button onClick={() => onChat(user)} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">Chat</button>
    </div>
  );
};

export default UserCard;


