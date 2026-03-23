import React, { useState, useRef, useEffect } from 'react';
import './Dashboard.css';

const WaveformBars = ({ playing, small }) => {
  const bars = small ? 18 : 32;
  return (
    <div className={`waveform ${playing ? 'playing' : ''} ${small ? 'small' : ''}`}>
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className="bar" style={{ animationDelay: `${(i * 0.05) % 0.8}s` }} />
      ))}
    </div>
  );
};

const Dashboard = () => {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [composing, setComposing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [navSection, setNavSection] = useState('inbox');
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  const handleSelect = (msg) => {
    setSelected(msg);
    setPlayingId(null);
    setProgress(0);
    setMessages(prev =>
      prev.map(m => m.id === msg.id ? { ...m, unread: false } : m)
    );
  };

  const handlePlay = (e, id) => {
    e.stopPropagation();
    if (playingId === id) {
      setPlayingId(null);
      clearInterval(progressRef.current);
    } else {
      setPlayingId(id);
      setProgress(0);
      clearInterval(progressRef.current);
      progressRef.current = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(progressRef.current);
            setPlayingId(null);
            return 0;
          }
          return p + 0.5;
        });
      }, 80);
    }
  };

  const startRecording = () => {
    setRecording(true);
    setRecordSeconds(0);
    timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
  };

  const stopRecording = () => {
    setRecording(false);
    clearInterval(timerRef.current);
  };

  const closeCompose = () => {
    setComposing(false);
    setRecording(false);
    setRecordSeconds(0);
    clearInterval(timerRef.current);
  };

  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearInterval(progressRef.current);
  }, []);

  const formatSecs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const unreadCount = messages.filter(m => m.unread).length;

  return (
    <div className="dashboard-root">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">🎙</div>
          <span className="brand-name">VoxGuard</span>
        </div>

        <button className="compose-btn" onClick={() => setComposing(true)}>
          + New Message
        </button>

        <nav className="sidebar-nav">
          {[
            { id: 'inbox',    label: 'Inbox',    icon: '📥', badge: unreadCount },
            { id: 'sent',     label: 'Sent',     icon: '📤' },
            { id: 'drafts',   label: 'Drafts',   icon: '📝' },
            { id: 'archived', label: 'Archived', icon: '🗂' },
          ].map(({ id, label, icon, badge }) => (
            <button
              key={id}
              className={`nav-item ${navSection === id ? 'active' : ''}`}
              onClick={() => setNavSection(id)}
            >
              <span className="nav-icon">{icon}</span>
              <span className="nav-label">{label}</span>
              {badge > 0 && <span className="nav-badge">{badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">—</div>
          <div className="user-info">
            <span className="user-name">Account</span>
            <span className="user-email">user@mail.com</span>
          </div>
          <button className="logout-btn" title="Logout">⏻</button>
        </div>
      </aside>

      {/* Message List */}
      <section className="message-list">
        <div className="list-header">
          <h2 className="list-title">
            {navSection.charAt(0).toUpperCase() + navSection.slice(1)}
          </h2>
          <div className="list-search">
            <span className="search-icon">🔍</span>
            <input placeholder="Search messages…" />
          </div>
        </div>

        <div className="messages">
          {messages.length === 0 ? (
            <div className="empty-list">
              <span className="empty-icon">📭</span>
              <span className="empty-text">No messages yet</span>
            </div>
          ) : (
            messages.map(msg => (
              <div
                key={msg.id}
                className={`message-row ${selected?.id === msg.id ? 'selected' : ''} ${msg.unread ? 'unread' : ''}`}
                onClick={() => handleSelect(msg)}
              >
                <div className="msg-avatar">{msg.from[0].toUpperCase()}</div>
                <div className="msg-body">
                  <div className="msg-top">
                    <span className="msg-from">{msg.from.split('@')[0]}</span>
                    <span className="msg-time">{msg.time}</span>
                  </div>
                  <div className="msg-subject">{msg.subject}</div>
                  <div className="msg-preview">
                    <WaveformBars playing={playingId === msg.id} small />
                    <span className="msg-duration">{msg.duration}</span>
                    <button
                      className={`mini-play ${playingId === msg.id ? 'active' : ''}`}
                      onClick={(e) => handlePlay(e, msg.id)}
                    >
                      {playingId === msg.id ? '⏸' : '▶'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Message Detail */}
      <main className="message-detail">
        {selected ? (
          <>
            <div className="detail-header">
              <div className="detail-avatar">{selected.from[0].toUpperCase()}</div>
              <div className="detail-meta">
                <h3 className="detail-subject">{selected.subject}</h3>
                <span className="detail-from">From: {selected.from}</span>
              </div>
              <div className="detail-actions">
                <button className="action-btn">↩ Reply</button>
                <button className="action-btn">↪ Forward</button>
                <button className="action-btn danger">🗑</button>
              </div>
            </div>

            <div className="detail-player">
              <div className="player-card">
                <div className="player-label">Voice Message · {selected.duration}</div>
                <WaveformBars playing={playingId === selected.id} />
                <div className="progress-bar-wrap">
                  <div
                    className="progress-bar-fill"
                    style={{ width: playingId === selected.id ? `${progress}%` : '0%' }}
                  />
                </div>
                <div className="player-controls">
                  <button className="play-btn" onClick={(e) => handlePlay(e, selected.id)}>
                    <span className="play-icon">{playingId === selected.id ? '⏸' : '▶'}</span>
                    <span>{playingId === selected.id ? 'Pause' : 'Play'}</span>
                  </button>
                  <span className="player-time">0:00 / {selected.duration}</span>
                </div>
              </div>
            </div>

            <div className="detail-reply">
              <div className="reply-label">Record a reply</div>
              <div className="reply-controls">
                {recording && (
                  <div className="recording-indicator">
                    <span className="rec-dot" />
                    <WaveformBars playing={true} />
                    <span className="rec-time">{formatSecs(recordSeconds)}</span>
                  </div>
                )}
                <button
                  className={`record-btn ${recording ? 'stop' : ''}`}
                  onClick={recording ? stopRecording : startRecording}
                >
                  {recording ? '⏹ Stop' : '🎙 Record'}
                </button>
                {!recording && recordSeconds > 0 && (
                  <button className="send-reply-btn">Send Reply ↗</button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="detail-empty">
            <span className="empty-detail-icon">🎙</span>
            <span>Select a message to listen</span>
          </div>
        )}
      </main>

      {/* Compose Modal */}
      {composing && (
        <div className="modal-overlay" onClick={closeCompose}>
          <div className="compose-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Voice Message</h3>
              <button className="modal-close" onClick={closeCompose}>✕</button>
            </div>
            <div className="modal-body">
              <input className="modal-input" placeholder="To: recipient@mail.com" />
              <input className="modal-input" placeholder="Subject" />
              <div className="modal-record-area">
                {recording ? (
                  <div className="recording-indicator large">
                    <span className="rec-dot" />
                    <WaveformBars playing={true} />
                    <span className="rec-time">{formatSecs(recordSeconds)}</span>
                  </div>
                ) : recordSeconds > 0 ? (
                  <div className="recorded-preview">
                    <WaveformBars playing={false} />
                    <span className="rec-time">Recorded: {formatSecs(recordSeconds)}</span>
                  </div>
                ) : (
                  <p className="record-prompt">Press record to capture your voice message</p>
                )}
                <button
                  className={`record-btn large ${recording ? 'stop' : ''}`}
                  onClick={recording ? stopRecording : startRecording}
                >
                  {recording ? '⏹ Stop Recording' : '🎙 Start Recording'}
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-cancel" onClick={closeCompose}>Cancel</button>
              <button className="modal-send" disabled={recordSeconds === 0}>
                Send Message ↗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;