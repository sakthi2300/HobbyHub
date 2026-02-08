import React from 'react';

const GroupCard = ({ group, onJoin }) => {
  return (
    <div className="p-3 border rounded bg-white flex items-center justify-between">
      <div>
        <div className="font-medium">{group.groupName}</div>
        <div className="text-sm text-gray-600">{group.activity} • {group.location}</div>
      </div>
      <button onClick={() => onJoin(group)} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">Join Group</button>
    </div>
  );
};

export default GroupCard;


