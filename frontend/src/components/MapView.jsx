import React, { useEffect, useState } from 'react';
import { GoogleMap, Marker, useJsApiLoader, InfoWindow } from '@react-google-maps/api';
import { groupService, userService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const containerStyle = {
  width: '100%',
  height: '360px'
};

const MapView = ({ favoriteSport, currentCity }) => {
  const [center, setCenter] = useState({ lat: 37.7749, lng: -122.4194 });
  const [loaded, setLoaded] = useState(false);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '';
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey
  });

  useEffect(() => {
    if (!loaded) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLoaded(true);
        }, () => setLoaded(true));
      } else {
        setLoaded(true);
      }
    }
  }, [loaded]);

  useEffect(() => {
    const fetchNearby = async () => {
      try {
        if (currentCity || favoriteSport) {
          const rec = await userService.getRecommendations(currentCity || '', favoriteSport || '');
          setUsers(rec.users || []);
          const groupsData = await groupService.getGroups(currentCity || '', favoriteSport || '');
          setGroups(groupsData || []);
        }
      } catch (e) {
        // ignore
      }
    };
    fetchNearby();
  }, [currentCity, favoriteSport]);

  const approximatePosition = (offsetIndex = 0) => {
    const offset = (offsetIndex % 10) * 0.0008;
    return { lat: center.lat + offset, lng: center.lng - offset };
  };

  return (
    <div className="w-full">
      {!apiKey && (
        <div className="p-4 border rounded bg-yellow-50 text-yellow-800 text-sm mb-3">
          Google Maps key not configured. Add REACT_APP_GOOGLE_MAPS_API_KEY in frontend/.env.
        </div>
      )}
      {isLoaded && apiKey && (
        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
          <Marker position={center} label="You" />

          {users.map((u, idx) => (
            <Marker key={`u-${idx}`} position={approximatePosition(idx)} onClick={() => setSelected({ type: 'user', data: u, pos: approximatePosition(idx) })} />
          ))}
          {groups.map((g, idx) => (
            <Marker key={`g-${idx}`} position={approximatePosition(idx + users.length)} onClick={() => setSelected({ type: 'group', data: g, pos: approximatePosition(idx + users.length) })} />
          ))}

          {selected && (
            <InfoWindow position={selected.pos} onCloseClick={() => setSelected(null)}>
              <div className="text-sm">
                {selected.type === 'user' ? (
                  <>
                    <div className="font-semibold">{selected.data.name}</div>
                    <div className="text-gray-600">Sport: {selected.data.favoriteSport || 'N/A'}</div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => navigate(`/chat?mode=personal&target=${selected.data._id}`)} className="px-2 py-1 bg-blue-600 text-white rounded text-xs">Chat</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-semibold">{selected.data.groupName}</div>
                    <div className="text-gray-600">Sport: {selected.data.activity}</div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={async () => { try { await groupService.joinGroup(selected.data._id); navigate(`/chat?mode=group&target=${selected.data._id}`); } catch {} }} className="px-2 py-1 bg-blue-600 text-white rounded text-xs">Join Group</button>
                    </div>
                  </>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      )}
    </div>
  );
};

export default React.memo(MapView);


