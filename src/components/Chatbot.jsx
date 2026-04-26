import { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, X, Bot, Sparkles } from 'lucide-react'

const parseBoldText = (text) => {
    if (!text) return ''
    
    // Replace <b>tags</b> with **markdown**
    let processedText = text.replace(/<b>(.*?)<\/b>/g, '**$1**')
    
    const regex = /(\*\*|__)(.*?)\1/g
    const parts = []
    let lastIndex = 0
    let match

    while ((match = regex.exec(processedText)) !== null) {
        if (match.index > lastIndex) {
            parts.push(processedText.substring(lastIndex, match.index))
        }
        parts.push(<strong key={match.index} className="font-extrabold">{match[2]}</strong>)
        lastIndex = regex.lastIndex
    }

    if (lastIndex < processedText.length) {
        parts.push(processedText.substring(lastIndex))
    }

    return parts.length > 0 ? parts : processedText
}

export function Chatbot() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hello! I am your KL Virtual Med Assistant. How can I help you today? Please note I only answer health-related queries.' }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const GEMINI_API_KEY = "AIzaSyBkYdjiePkJcS8C3Kq3WWJBJ-EhpZp-k6A"
    const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages])

    const callGeminiWithRetry = async (prompt, retries = 3) => {
        try {
            const response = await fetch(GEMINI_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                }),
            })

            if (!response.ok) {
                if ((response.status === 503 || response.status === 429) && retries > 0) {
                    // Wait 1 second and retry
                    await new Promise(resolve => setTimeout(resolve, 1000))
                    return callGeminiWithRetry(prompt, retries - 1)
                }
                throw new Error(`API error (Status: ${response.status})`)
            }

            const data = await response.json()
            return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'I could not generate a response. Please try again.'
        } catch (error) {
            if (retries > 0) {
                await new Promise(resolve => setTimeout(resolve, 1000))
                return callGeminiWithRetry(prompt, retries - 1)
            }
            throw error
        }
    }

    const handleSend = async (e) => {
        e.preventDefault()
        if (!input.trim()) return

        const userMsg = input.trim()
        setMessages(prev => [...prev, { role: 'user', text: userMsg }])
        setInput('')
        setLoading(true)

        try {
            const prompt = `You are a helpful healthcare chatbot for KL Virtual Med. 
IMPORTANT RULE: You MUST ONLY answer health-related and medical queries. 
If the user asks about anything unrelated to health, medicine, doctors, or wellness, politely decline and state that you are only programmed to answer health inquiries.
User Query: ${userMsg}`

            const botReply = await callGeminiWithRetry(prompt)
            setMessages(prev => [...prev, { role: 'bot', text: botReply }])

        } catch (error) {
            console.error('Gemini API Error:', error)
            setMessages(prev => [...prev, { role: 'bot', text: 'Error: Failed to connect to AI assistant.' }])
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="p-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-full shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center border border-emerald-400/30"
                >
                    <MessageSquare className="w-6 h-6" />
                </button>
            )}

            {/* Chat Box */}
            {isOpen && (
                <div className="w-80 sm:w-96 h-[500px] bg-slate-900 dark:bg-slate-900 bg-white border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideIn">
                    {/* Header */}
                    <div className="p-4 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <Bot className="w-5 h-5" />
                            <span className="font-semibold text-slate-800 dark:text-white">Health Chatbot</span>
                            <Sparkles className="w-4 h-4 animate-pulse text-teal-500" />
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-950/40">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'}`}>
                                    {parseBoldText(msg.text)}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-200 dark:bg-slate-800 p-3 rounded-2xl flex items-center gap-2">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSend} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask a health query..."
                            className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl disabled:opacity-50 transition"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}
        </div>
    )
}
