import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldAlert
} from 'lucide-react'

export default function VoiceCenter(): JSX.Element {
  const navigate = useNavigate()

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastResult, setLastResult] = useState<string | null>(null)
  const [confirmModal, setConfirmModal] = useState<{ action: string; details: string } | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  const sampleCommands = [
    'Show SKU WH-1001.',
    'How much stock is in Reno?',
    'Open receiving.',
    'Find pending orders.',
    'Receive 20 units.'
  ]

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition API is not supported on this browser.')
      return
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true

    if (!isListening) {
      setIsListening(true)
      setTranscript('')
      recognition.start()

      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript
        setTranscript(text)
        if (event.results[0].isFinal) {
          processVoiceCommand(text)
        }
      }

      recognition.onerror = () => setIsListening(false)
      recognition.onend = () => setIsListening(false)
    } else {
      setIsListening(false)
    }
  }

  const processVoiceCommand = async (cmd: string) => {
    const lower = cmd.toLowerCase().trim()
    setIsListening(false)
    setTranscript(cmd)

    if (lower.includes('show sku') || lower.includes('wh-1001')) {
      setLastResult('Found SKU WH-1001: Wireless Barcode Scanner Pro — 248 units available in Reno.')
    } else if (lower.includes('stock') && lower.includes('reno')) {
      setLastResult('Reno Warehouse stock summary: 12,480 total units (82% capacity utilized).')
    } else if (lower.includes('open receiving') || lower.includes('receiving')) {
      setLastResult('Navigating to Receiving screen...')
      setTimeout(() => navigate('/receiving'), 1200)
    } else if (lower.includes('pending orders') || lower.includes('orders')) {
      setLastResult('Navigating to Order Control Center...')
      setTimeout(() => navigate('/orders'), 1200)
    } else if (lower.includes('receive') && (lower.includes('units') || lower.includes('20'))) {
      // Destructive action requiring confirmation
      setConfirmModal({
        action: 'Receive Inventory Transaction',
        details: 'Receive 20 units of SKU WH-1001 into Reno Warehouse'
      })
    } else {
      setLastResult(`Processed command: "${cmd}". Executing natural language warehouse lookup...`)
    }
  }

  const confirmAction = () => {
    if (!confirmModal) return
    setFeedback(`✓ Action Confirmed: ${confirmModal.details}`)
    setConfirmModal(null)
    setTimeout(() => setFeedback(null), 4000)
  }

  return (
    <div className="min-h-screen flex text-slate-100" style={{ backgroundColor: 'var(--bg-app)' }}>
      <Sidebar onOpenAI={() => setAiDrawerOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenAI={() => setAiDrawerOpen(true)}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
        />

        <main className="p-6 space-y-6 max-w-[1000px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
              <Mic size={24} className="text-cyan-400" />
              VOICE COMMAND CENTER
            </h1>
            <p className="text-xs text-slate-400">
              Hands-free warehouse voice control engine powered by Web Speech recognition.
            </p>
          </div>

          {feedback && (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-in fade-in">
              {feedback}
            </div>
          )}

          {/* Interactive Microphone Pulse Area */}
          <div className="p-8 rounded-2xl glass-panel border border-slate-800 text-center space-y-6 flex flex-col items-center justify-center">
            <button
              onClick={toggleListening}
              className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
                isListening
                  ? 'bg-rose-600 text-white border-4 border-rose-400 animate-pulse shadow-rose-600/50'
                  : 'bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white hover:scale-105 shadow-cyan-600/30'
              }`}
            >
              {isListening ? <MicOff size={40} /> : <Mic size={40} />}
            </button>

            <div>
              <span
                className={`text-xs font-bold uppercase tracking-widest ${
                  isListening ? 'text-rose-400 animate-pulse' : 'text-slate-400'
                }`}
              >
                {isListening ? '🎙 Listening... Speak Now' : 'Click Microphone to Start Voice Command'}
              </span>
              {transcript && (
                <p className="text-sm font-semibold text-cyan-300 mt-2 italic">"{transcript}"</p>
              )}
            </div>

            {lastResult && (
              <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs text-slate-200 text-left max-w-md w-full">
                <div className="flex items-center gap-2 text-cyan-400 font-bold mb-1">
                  <CheckCircle2 size={16} />
                  <span>Recognized Result</span>
                </div>
                <p>{lastResult}</p>
              </div>
            )}
          </div>

          {/* Sample Commands */}
          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-3">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">
              Try Saying These Commands
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sampleCommands.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => processVoiceCommand(cmd)}
                  className="p-3 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/30 text-xs font-semibold text-slate-300 hover:text-cyan-300 flex items-center justify-between transition-colors text-left"
                >
                  <span className="flex items-center gap-2">
                    <Volume2 size={14} className="text-cyan-400" />
                    "{cmd}"
                  </span>
                  <ArrowRight size={14} className="text-slate-500" />
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Destructive Action Safety Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-rose-500/40 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-950 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
                <ShieldAlert size={22} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">Confirm Destructive Voice Action</h3>
                <p className="text-xs text-rose-400 font-semibold">{confirmModal.action}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{confirmModal.details}</p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/20"
              >
                Confirm Transaction
              </button>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenAI={() => setAiDrawerOpen(true)}
        onOpenNotifications={() => setNotifDrawerOpen(true)}
      />
      <AIAssistantDrawer isOpen={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      <NotificationDrawer isOpen={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </div>
  )
}
