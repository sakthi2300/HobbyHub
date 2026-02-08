import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';
import { motion } from 'framer-motion';

const ChatBox = ({ roomId, mode, counterpartId, currentUserId }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const socket = io('http://localhost:5000', { auth: { token } });
    socketRef.current = socket;
    socket.emit('join_room', roomId);

    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    const fetchHistory = async () => {
      try {
        if (mode === 'group') {
          const res = await api.get(`/chat/group/${counterpartId}`);
          setMessages(res.data || []);
        } else {
          const res = await api.get(`/chat/personal/${counterpartId}`);
          setMessages(res.data || []);
        }
      } catch (e) {}
    };
    fetchHistory();

    return () => {
      socket.disconnect();
    };
  }, [roomId, mode, counterpartId]);

  const sendMessage = () => {
    if (!text.trim()) return;
    const payload = {
      roomId,
      text,
      senderId: currentUserId,
      receiverId: mode === 'personal' ? counterpartId : undefined,
      groupId: mode === 'group' ? counterpartId : undefined
    };
    socketRef.current.emit('send_message', payload);
    setText('');
  };

  return (
    <div className="flex flex-col h-96 border rounded-xl bg-[#0b1220] text-white">
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m) => (
          <motion.div key={m._id || Math.random()} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`max-w-[75%] px-4 py-2 rounded-2xl ${m.senderId === currentUserId ? 'bg-gradient-to-r from-glow-teal to-glow-violet text-white self-end ml-auto' : 'bg-white/10 backdrop-blur border border-white/10'}`}>
            {m.text}
          </motion.div>
        ))}
      </div>
      <div className="p-3 flex gap-2 bg-[#0f172a] border-t border-white/10 rounded-b-xl">
        <input className="flex-1 rounded-xl px-4 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" onKeyDown={(e) => e.key === 'Enter' && sendMessage()} />
        <button onClick={sendMessage} className="px-5 py-2 rounded-xl bg-gradient-to-r from-glow-teal to-glow-violet text-white hover:shadow-glow transition">Send</button>
      </div>
    </div>
  );
};

export default ChatBox;


