import React, { useEffect, useState } from 'react';
// api services
import { toast } from 'react-toastify';
import api, { userService, groupService } from '../services/api';
import UserCard from '../components/UserCard';
import GroupCard from '../components/GroupCard';
import SearchUserCard from '../components/SearchUserCard';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', currentLocation: '', previousLocation: '', favoriteSport: '' });
  const [recs, setRecs] = useState({ users: [], groups: [] });
  const [search, setSearch] = useState('');
  const [searchUsers, setSearchUsers] = useState([]);
  const [searchGroups, setSearchGroups] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const me = await userService.getMe();
        setProfile(me);
        setForm({ name: me.name || '', currentLocation: me.currentLocation || '', previousLocation: me.previousLocation || '', favoriteSport: me.favoriteSport || '' });
      } catch (e) {}
    };
    load();
  }, []);

  useEffect(() => {
    const fetchNearby = async () => {
      try {
        if (profile?.currentLocation || profile?.favoriteSport) {
          const users = await userService.getNearby(profile.currentLocation || '', profile.favoriteSport || '');
          const groups = await groupService.getNearby(profile.currentLocation || '', profile.favoriteSport || '');
          setRecs({ users, groups });
        }
      } catch (e) {}
    };
    fetchNearby();
  }, [profile?.currentLocation, profile?.favoriteSport]);

  const runSearch = async () => {
    try {
      if (!search.trim()) { setSearchUsers([]); setSearchGroups([]); return; }
      const [u, g] = await Promise.all([
        userService.searchByQuery(search.trim()),
        groupService.searchByName(search.trim())
      ]);
      setSearchUsers(u);
      setSearchGroups(g);
    } catch {}
  };

  const sendFriendRequest = async (user) => {
    try {
      await api.post('/friends/request', { receiverId: user._id });
      toast.success('Friend request sent');
    } catch (e) {
      const msg = e?.response?.data?.error || 'Failed to send request';
      toast.error(msg);
    }
  };

  const save = async () => {
    try {
      const updated = await userService.updateMe(form);
      setProfile(updated);
      localStorage.setItem('user', JSON.stringify({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        currentLocation: updated.currentLocation,
        previousLocation: updated.previousLocation,
        favoriteSport: updated.favoriteSport
      }));
      toast.success('Profile updated');
      setEditing(false);
    } catch (e) {
      toast.error('Failed to update');
    }
  };

  if (!profile) return <div className="p-4">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded p-4 bg-white">
          <h3 className="font-semibold mb-3">Profile</h3>
          {!editing ? (
            <div className="space-y-1">
              <div><span className="text-gray-600">Name:</span> {profile.name}</div>
              <div><span className="text-gray-600">Email:</span> {profile.email}</div>
              <div><span className="text-gray-600">Current Location:</span> {profile.currentLocation || '-'}</div>
              <div><span className="text-gray-600">Previous Location:</span> {profile.previousLocation || '-'}</div>
              <div><span className="text-gray-600">Favorite Sport:</span> {profile.favoriteSport || '-'}</div>
              <button onClick={() => setEditing(true)} className="mt-3 px-4 py-2 bg-blue-600 text-white rounded">Edit</button>
            </div>
          ) : (
            <div className="space-y-3">
              <input className="w-full border rounded px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="w-full border rounded px-3 py-2" placeholder="Current City" value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} />
              <input className="w-full border rounded px-3 py-2" placeholder="Previous City" value={form.previousLocation} onChange={(e) => setForm({ ...form, previousLocation: e.target.value })} />
              <input className="w-full border rounded px-3 py-2" placeholder="Favorite Sport" value={form.favoriteSport} onChange={(e) => setForm({ ...form, favoriteSport: e.target.value })} />
              <div className="flex gap-2">
                <button onClick={save} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                <button onClick={() => setEditing(false)} className="px-4 py-2 border rounded">Cancel</button>
              </div>
            </div>
          )}
        </div>

        <div className="border rounded p-4 bg-white">
          <h3 className="font-semibold mb-3">Nearby</h3>
          <div className="text-sm text-gray-600 mb-4">Current: {profile.currentLocation || '-'} | Previous: {profile.previousLocation || '-'}</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="font-medium">Users</div>
              {recs.users.map((u) => (
                <UserCard key={u._id} user={u} onChat={(user) => navigate(`/chat?mode=personal&target=${user._id}`)} />
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-medium">Groups</div>
              {recs.groups.map((g) => (
                <GroupCard key={g._id} group={g} onJoin={async (group) => { try { await groupService.joinGroup(group._id); navigate(`/chat?mode=group&target=${group._id}`);} catch {} }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border rounded p-4 bg-white">
        <h3 className="font-semibold mb-3">Search</h3>
        <div className="flex gap-2 mb-3">
          <input className="flex-1 border rounded px-3 py-2" placeholder="Search users or groups by name" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && runSearch()} />
          <button onClick={runSearch} className="px-4 py-2 bg-blue-600 text-white rounded">Search</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="font-medium">Users</div>
            {searchUsers.map((u) => (
              <SearchUserCard
                key={u._id}
                user={u}
                onAdd={sendFriendRequest}
                onChat={(user) => navigate(`/chat?mode=personal&target=${user._id}`)}
              />
            ))}
          </div>
          <div className="space-y-2">
            <div className="font-medium">Groups</div>
            {searchGroups.map((g) => (
              <GroupCard key={g._id} group={g} onJoin={async (group) => { try { await groupService.joinGroup(group._id); navigate(`/chat?mode=group&target=${group._id}`);} catch {} }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


