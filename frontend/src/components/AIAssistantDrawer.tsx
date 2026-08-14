import React, { useState, useRef, useEffect } from 'react'
import api from '../api'
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Trash2,
  Bot,
  User,
  HelpCircle,
  Loader2
} from 'lucide-react'

interface Message {
  id: string
  sender: 'user' | 'ai'
  text: string
  timestamp: string
}

interface AIAssistantDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function AIAssistantDrawer({ isOpen, onClose }: AIAssistantDrawerProps): JSX.Element | null {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: "Hello! I am **WareSphere Intelligence**. How can I assist with your enterprise warehouse operations today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  if (!isOpen) return null

  const quickQuestions = [
    'How much stock do we have in Reno?',
    'What is low on stock?',
    'Which orders are delayed?',
    'Show damaged inventory.',
    'Which warehouse is busiest?'
  ]

  const handleSend = async (textToSend?: string) => {
    const q = textToSend || input
    if (!q.trim() || loading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMsg])
    if (!textToSend) setInput('')
    setLoading(true)

    try {
      const res = await api.post('/ai/query', { query: q })
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: res.data.answer || "Query processed successfully.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, aiMsg])
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: "I experienced a temporary connection issue. Please verify backend API status.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.')
      return
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false

    if (!isListening) {
      setIsListening(true)
      recognition.start()
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setIsListening(false)
        handleSend(transcript)
      }
      recognition.onerror = () => setIsListening(false)
      recognition.onend = () => setIsListening(false)
    } else {
      setIsListening(false)
    }
  }

  const renderMarkdownText = (text: string) => {
    // Simple light markdown converter for bold and tables
    const lines = text.split('\n')
    return (
      <div className="space-y-2 text-xs leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('|')) {
            return (
              <div key={idx} className="overflow-x-auto font-mono text-[11px] bg-slate-950/60 p-2 rounded border border-slate-800 my-1">
                {line}
              </div>
            )
          }
          return (
            <p key={idx} dangerouslySetInnerHTML={{
              __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>')
            }} />
          )
        })}
      </div>
    )
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
      {/* Drawer Header */}
      <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-100 font-display">WareSphere Intelligence</h3>
            <p className="text-[10px] text-cyan-400 font-semibold font-mono">Ask anything about your warehouse</p>
          </div>

        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMessages([])}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
            title="Clear Conversation"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Quick Question Chips */}
      <div className="p-3 border-b border-slate-800/60 bg-slate-950/40">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          <HelpCircle size={12} className="text-cyan-400" />
          <span>Quick Questions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-cyan-950/50 hover:text-cyan-300 border border-slate-700/60 transition-all text-slate-300 text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
            )}

            <div
              className={`max-w-[82%] p-3 rounded-2xl ${
                msg.sender === 'user'
                  ? 'bg-cyan-600 text-white rounded-br-none shadow-md'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-none shadow-md'
              }`}
            >
              {msg.sender === 'ai' ? renderMarkdownText(msg.text) : <p className="text-xs">{msg.text}</p>}
              <span className="text-[9px] text-slate-400 opacity-75 block text-right mt-1">
                {msg.timestamp}
              </span>
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-indigo-950 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                <User size={16} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs">
            <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-800 border border-slate-700">
              <Loader2 size={14} className="animate-spin text-cyan-400" />
              <span>Analyzing warehouse intelligence...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Active Indicator */}
      {isListening && (
        <div className="px-4 py-2 bg-rose-950/40 border-t border-rose-500/30 flex items-center gap-2 text-rose-300 text-xs animate-pulse">
          <Mic size={14} />
          <span>🎙 Listening to your command... Speak now</span>
        </div>
      )}

      {/* Input Form */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80">
        <form
          onSubmit={e => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={toggleVoice}
            className={`p-2.5 rounded-xl border transition-colors ${
              isListening
                ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Voice Command Input"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            type="text"
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            placeholder="Ask WareSphere AI..."
            value={input}
            onChange={e => setInput(e.target.value)}
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-xl bg-cyan-600 text-white font-semibold text-xs hover:bg-cyan-500 disabled:opacity-50 transition-colors shadow-md shadow-cyan-600/20"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  )
}
