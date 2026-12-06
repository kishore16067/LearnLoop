import { useState, useRef, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  MessageSquare,
  Send,
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  AlertCircle
} from 'lucide-react'

export default function Messages() {
  const {
    students,
    currentStudent,
    studentConversations,
    sendMessage,
    startOrOpenConversation,
  } = useApp()

  const [searchParams, setSearchParams] = useSearchParams()
  const convParam = searchParams.get('conv')

  const [selectedConvId, setSelectedConvId] = useState(null)
  const [mobileListOpen, setMobileListOpen] = useState(false)
  const [messageText, setMessageText] = useState('')
  const [messageError, setMessageError] = useState('')
  const messagesEndRef = useRef(null)

  const activeConvId = useMemo(() => {
    if (convParam && studentConversations.some((c) => c.id === convParam)) {
      return convParam
    }
    if (selectedConvId && studentConversations.some((c) => c.id === selectedConvId)) {
      return selectedConvId
    }
    return studentConversations[0]?.id || null
  }, [convParam, selectedConvId, studentConversations])

  // Keep active conversation updated
  const activeConversation = useMemo(() => {
    if (!activeConvId) return studentConversations[0] || null
    return (
      studentConversations.find((c) => c.id === activeConvId) ||
      studentConversations[0] ||
      null
    )
  }, [studentConversations, activeConvId])

  // Get partner student for the active conversation
  const partnerStudent = useMemo(() => {
    if (!activeConversation || !currentStudent) return null
    const partnerId = (activeConversation.participantIds || []).find(
      (id) => id !== currentStudent.id
    )
    return students.find((s) => s.id === partnerId) || null
  }, [activeConversation, currentStudent, students])

  // Peers that current student hasn't started a thread with yet
  const peersWithoutConversation = useMemo(() => {
    if (!currentStudent) return []
    const existingPartnerIds = new Set(
      studentConversations.flatMap((c) =>
        (c.participantIds || []).filter((id) => id !== currentStudent.id)
      )
    )
    return students.filter(
      (s) => s.id !== currentStudent.id && !existingPartnerIds.has(s.id)
    )
  }, [students, currentStudent, studentConversations])

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages?.length])

  // Send message handler with validation
  const handleSend = (e) => {
    e.preventDefault()
    if (!activeConversation) return

    if (!messageText.trim()) {
      setMessageError('Please enter a message before sending.')
      return
    }

    const res = sendMessage(activeConversation.id, messageText)
    if (res.success) {
      setMessageText('')
      setMessageError('')
    } else {
      setMessageError(res.message || 'Unable to send message.')
    }
  }

  const handleStartChat = (peerId) => {
    const res = startOrOpenConversation(peerId)
    if (res.success && res.conversation) {
      setSelectedConvId(res.conversation.id)
      setMobileListOpen(false)
      setMessageError('')
      if (convParam) setSearchParams({}, { replace: true })
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800 shrink-0">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 text-xs font-semibold mb-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
            <span>Simulated Peer Messaging</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Peer Conversations
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Local Demo Storage • Instant Sync</span>
        </div>
      </div>

      {/* Main Messaging Container */}
      <div className="flex-1 min-h-0 rounded-3xl bg-slate-900/60 border border-slate-800/80 overflow-hidden flex flex-col md:flex-row backdrop-blur-md shadow-2xl">
        {/* Left: Conversations Sidebar List */}
        <div
          className={`w-full md:w-80 border-r border-slate-800/80 flex flex-col bg-slate-950/40 shrink-0 ${
            activeConversation && !mobileListOpen ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-slate-800/60 font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Conversations ({studentConversations.length})</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40 p-2 space-y-1">
            {studentConversations.length > 0 ? (
              studentConversations.map((conv) => {
                const partnerId = (conv.participantIds || []).find(
                  (id) => id !== currentStudent?.id
                )
                const partner = students.find((s) => s.id === partnerId)
                if (!partner) return null
                const isSelected = activeConversation?.id === conv.id

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      setSelectedConvId(conv.id)
                      setMobileListOpen(false)
                      setMessageError('')
                      if (convParam) setSearchParams({}, { replace: true })
                    }}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 text-left transition-all ${
                      isSelected
                        ? 'bg-violet-600/20 border border-violet-500/40 shadow-sm'
                        : 'hover:bg-slate-800/50 border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={partner.avatar}
                        alt={partner.name}
                        className="w-11 h-11 rounded-xl object-cover ring-1 ring-slate-700"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5 gap-2">
                        <h4 className="text-xs font-bold text-white truncate">
                          {partner.name}
                        </h4>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {conv.lastTimestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {conv.lastMessage}
                      </p>
                    </div>
                  </button>
                )
              })
            ) : (
              <div className="py-8 px-4 text-center text-xs text-slate-500">
                No conversations yet. Start chatting with a peer below.
              </div>
            )}
          </div>

          {/* Start Chat with Remaining Peers */}
          {peersWithoutConversation.length > 0 && (
            <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                Message Another Peer
              </span>
              <div className="flex flex-wrap gap-1.5">
                {peersWithoutConversation.map((peer) => (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => handleStartChat(peer.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    <UserPlus className="w-3 h-3 text-violet-400" />
                    <span>{peer.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Active Chat Area */}
        <div
          className={`flex-1 flex flex-col min-h-0 bg-slate-900/30 ${
            (!activeConversation || mobileListOpen) ? 'hidden md:flex' : 'flex'
          }`}
        >
          {partnerStudent && activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-3.5 sm:p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileListOpen(true)
                      if (convParam) setSearchParams({}, { replace: true })
                    }}
                    className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <img
                    src={partnerStudent.avatar}
                    alt={partnerStudent.name}
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-violet-500/40"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white leading-snug">
                      {partnerStudent.name}
                    </h3>
                    <p className="text-[11px] text-violet-400 font-medium">
                      {partnerStudent.year} • Teaches: {partnerStudent.canTeach?.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
                  <span>★ {partnerStudent.rating} Rating</span>
                </div>
              </div>

              {/* Messages Bubble History */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {activeConversation.messages.length > 0 ? (
                  activeConversation.messages.map((msg) => {
                    const isMe = msg.senderId === currentStudent?.id
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2.5 ${
                          isMe ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {!isMe && (
                          <img
                            src={partnerStudent.avatar}
                            alt={partnerStudent.name}
                            className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-700 shrink-0 mb-1"
                          />
                        )}

                        <div
                          className={`max-w-md sm:max-w-lg rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-md ${
                            isMe
                              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-xs'
                              : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-xs'
                          }`}
                        >
                          <p className="break-words">{msg.text}</p>
                          <span
                            className={`text-[9px] mt-1 block text-right ${
                              isMe ? 'text-violet-200' : 'text-slate-400'
                            }`}
                          >
                            {msg.timestamp}
                          </span>
                        </div>

                        {isMe && currentStudent && (
                          <img
                            src={currentStudent.avatar}
                            alt={currentStudent.name}
                            className="w-7 h-7 rounded-lg object-cover ring-1 ring-violet-500 shrink-0 mb-1"
                          />
                        )}
                      </div>
                    )
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs py-10">
                    <MessageSquare className="w-8 h-8 mb-2 text-slate-600" />
                    <p className="font-semibold text-slate-300">
                      Start a conversation with {partnerStudent.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Ask about session availability, topics, or study circle prep.
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Form */}
              <div className="border-t border-slate-800/80 bg-slate-950/60 p-3 sm:p-4">
                {messageError && (
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] text-rose-400">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{messageError}</span>
                  </div>
                )}
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value)
                      if (messageError) setMessageError('')
                    }}
                    maxLength={500}
                    placeholder={`Message ${partnerStudent.name}...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-md shadow-violet-500/20"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 text-xs">
              <MessageSquare className="w-10 h-10 mb-2 text-slate-600" />
              <p>Select a conversation from the left to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
