import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { Send, User as UserIcon, Users, MessageSquare, Bot, Loader2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import GlassCard from '../../components/GlassCard';

interface Message {
    id: number;
    sender_id: number;
    sender_name: string;
    content: string;
    timestamp: string;
    is_me: boolean;
}

interface ChatContact {
    id: number; // Group ID or User ID
    name: string;
    type: 'GROUP' | 'DM' | 'BOT';
}

const ChatInterface: React.FC = () => {
    const { user } = useAuth();
    const [contacts, setContacts] = useState<ChatContact[]>([]);
    const [activeChat, setActiveChat] = useState<ChatContact | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoadingMsgs, setIsLoadingMsgs] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchContacts();
    }, []);

    useEffect(() => {
        if (activeChat) {
            setIsLoadingMsgs(true);
            fetchMessages().finally(() => setIsLoadingMsgs(false));
            const interval = setInterval(fetchMessages, 3000); // Poll every 3s
            return () => clearInterval(interval);
        }
    }, [activeChat]);

    // Auto-scroll disabled per user request
    /*
    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    */

    /*
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    */

    const fetchContacts = async () => {
        try {
            // Add AI Assistant Static Contact
            const aiContact: ChatContact = {
                id: 0,
                name: "AI Assistant",
                type: 'BOT'
            };

            let groupsData = [];
            if (user?.role === 'TEACHER') {
                const res = await api.get('/teacher/groups');
                groupsData = res.data;
            } else if (user?.role === 'STUDENT') {
                const res = await api.get('/student/subjects'); // Returns groups
                groupsData = res.data; // [{id, group_name, ...}]
            }

            const formatted: ChatContact[] = groupsData.map((g: any) => ({
                id: g.id,
                name: g.name || g.group_name,
                type: 'GROUP'
            }));

            setContacts([aiContact, ...formatted]);
            if (!activeChat) setActiveChat(aiContact);
        } catch (err) {
            console.error("Failed to fetch contacts", err);
        }
    };

    const fetchMessages = async () => {
        if (!activeChat) return;

        try {
            const params: any = {};
            if (activeChat.type === 'GROUP') params.group_id = activeChat.id;
            else params.user_id = activeChat.id;

            const res = await api.get('/chat', { params });
            setMessages(res.data);
        } catch (err) {
            console.error("Failed to fetch messages", err);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !activeChat) return;

        // Optimistic UI update
        const userMsg: Message = {
            id: Date.now(),
            sender_id: user?.id || 0,
            sender_name: "Me",
            content: input,
            timestamp: new Date().toISOString(),
            is_me: true
        };
        setMessages(prev => [...prev, userMsg]);
        const currentInput = input;
        setInput('');

        try {
            if (activeChat.type === 'BOT') {
                // Send to AI Bot Endpoint
                const res = await api.post('/student/chat/bot', { message: currentInput });
                const botMsg: Message = {
                    id: Date.now() + 1,
                    sender_id: 0,
                    sender_name: "AI Assistant",
                    content: res.data.response,
                    timestamp: new Date().toISOString(),
                    is_me: false
                };
                setMessages(prev => [...prev, botMsg]);
            } else {
                // Standard Chat
                const payload: any = { content: currentInput };
                if (activeChat.type === 'GROUP') payload.group_id = activeChat.id;
                else payload.receiver_id = activeChat.id;

                await api.post('/chat', payload);
                fetchMessages(); // Refresh
            }
        } catch (err) {
            console.error("Failed to send message", err);
        }
    };

    return (
        <div className="h-[calc(100vh-120px)] w-full max-w-7xl mx-auto flex flex-col md:flex-row gap-6 animate-in fade-in duration-500">
            {/* Sidebar / Contact List */}
            <GlassCard className={clsx(
                "w-full md:w-80 flex-shrink-0 flex flex-col overflow-hidden shadow-2xl border border-white/20 dark:border-white/10 backdrop-blur-3xl bg-white/40 dark:bg-gray-900/40 p-0 rounded-3xl group",
                activeChat && "hidden md:flex"
            )}>
                <div className="p-6 border-b border-border bg-white/30 dark:bg-gray-900/30">
                    <h2 className="text-xl font-black text-text flex items-center gap-3 tracking-tight">
                        <div className="p-2.5 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl text-white shadow-lg shadow-primary/20">
                            <MessageSquare className="w-5 h-5" />
                        </div>
                        Messages
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
                    {contacts.map(c => {
                        const isActive = activeChat?.id === c.id && activeChat?.type === c.type;
                        return (
                            <button
                                key={`${c.type}-${c.id}`}
                                onClick={() => setActiveChat(c)}
                                className={clsx(
                                    "w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all duration-300 group relative overflow-hidden",
                                    isActive
                                        ? "bg-gradient-to-r from-primary to-indigo-600 text-white shadow-lg scale-[1.02]"
                                        : "hover:bg-white/50 dark:hover:bg-white/5 text-text-muted hover:text-text font-semibold"
                                )}
                            >
                                <div className={clsx(
                                    "p-3 rounded-xl shadow-sm transition-all duration-300",
                                    isActive
                                        ? "bg-white/20 text-white rotate-12"
                                        : "bg-surface/80 text-primary border border-border group-hover:border-primary/50 group-hover:scale-110"
                                )}>
                                    {c.type === 'GROUP' ? <Users className="w-5 h-5" /> : c.type === 'BOT' ? <Bot className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="truncate font-bold tracking-tight">{c.name}</span>
                                    <span className={clsx("text-[10px] font-black uppercase tracking-widest", isActive ? "text-white/60" : "text-text-muted/60")}>
                                        {c.type === 'BOT' ? 'AI SENSOR' : c.type === 'GROUP' ? 'SQUAD' : 'DIRECT'}
                                    </span>
                                </div>
                                {c.type === 'BOT' && !isActive && (
                                    <span className="ml-auto w-2 h-2 rounded-full bg-primary animate-pulse" />
                                )}
                            </button>
                        );
                    })}
                    {contacts.length === 0 && (
                        <div className="text-text-muted text-sm text-center py-20 flex flex-col items-center opacity-40">
                            <MessageSquare className="w-12 h-12 mb-4" />
                            <p className="font-bold">Inbox empty</p>
                        </div>
                    )}
                </div>
            </GlassCard>

            {/* Chat Area */}
            <GlassCard className={clsx(
                "flex-1 flex flex-col overflow-hidden shadow-2xl border border-white/20 dark:border-white/10 backdrop-blur-3xl bg-white/40 dark:bg-gray-900/40 p-0 rounded-3xl relative",
                !activeChat && "hidden md:flex"
            )}>
                {activeChat ? (
                    <>
                        {/* Header */}
                        <div className="p-6 border-b border-border bg-white/20 dark:bg-gray-900/20 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10">
                            <button 
                                onClick={() => setActiveChat(null)}
                                className="md:hidden flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 px-3 py-1.5 rounded-lg mb-2"
                            >
                                <ChevronLeft className="w-4 h-4" /> Back to Messages
                            </button>
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <div className="p-4 bg-gradient-to-br from-primary/10 to-indigo-500/10 dark:from-primary/20 dark:to-indigo-500/20 rounded-2xl text-primary border border-primary/20">
                                        {activeChat.type === 'GROUP' ? <Users className="w-7 h-7" /> : activeChat.type === 'BOT' ? <Bot className="w-7 h-7" /> : <UserIcon className="w-7 h-7" />}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-white dark:border-gray-900 rounded-full" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-text tracking-tighter leading-none">
                                        {activeChat.name}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                                            {activeChat.type === 'GROUP' ? 'Project Space' : activeChat.type === 'BOT' ? 'Gemini AI Hub' : 'Encrypted Chat'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 custom-scrollbar bg-gradient-to-b from-gray-50/20 to-transparent dark:from-black/10">
                            {isLoadingMsgs ? (
                                <div className="h-full flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                                        <p className="text-xs font-black uppercase tracking-widest text-text-muted">Syncing...</p>
                                    </div>
                                </div>
                            ) : (
                                <AnimatePresence initial={false}>
                                    {messages.map((m, idx) => {
                                        const showHeader = idx === 0 || messages[idx - 1].sender_id !== m.sender_id;
                                        return (
                                            <motion.div
                                                key={m.id}
                                                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                                                className={`flex flex-col ${m.is_me ? 'items-end' : 'items-start'}`}
                                            >
                                                {!m.is_me && showHeader && (
                                                    <div className="flex items-center gap-2 mb-2 ml-2">
                                                        <div className="w-5 h-5 rounded-lg bg-surface flex items-center justify-center border border-border">
                                                            {activeChat.type === 'BOT' ? <Bot className="w-3 h-3 text-primary" /> : <UserIcon className="w-3 h-3 text-text-muted" />}
                                                        </div>
                                                        <span className="text-[11px] font-black text-text-muted uppercase tracking-wider">
                                                            {m.sender_name}
                                                        </span>
                                                    </div>
                                                )}
                                                <div
                                                    className={clsx(
                                                        "max-w-[85%] sm:max-w-[70%] px-5 py-4 shadow-xl shadow-black/5 relative group transition-transform hover:scale-[1.01]",
                                                        m.is_me
                                                            ? "bg-gradient-to-br from-indigo-600 via-primary to-indigo-500 text-white rounded-[1.5rem] rounded-tr-none"
                                                            : "bg-surface/80 backdrop-blur-md text-text rounded-[1.5rem] rounded-tl-none border border-border/40"
                                                    )}
                                                >
                                                    <p className="text-[15px] leading-relaxed font-medium whitespace-pre-wrap">{m.content}</p>
                                                    <div className={clsx(
                                                        "flex items-center gap-1.5 mt-3 text-[9px] font-black uppercase tracking-widest justify-end opacity-50",
                                                        m.is_me ? "text-white" : "text-text-muted"
                                                    )}>
                                                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            )}
                            <div ref={messagesEndRef} className="h-4" />
                        </div>

                        {/* Input Area */}
                        <div className="p-6 border-t border-border bg-white/30 dark:bg-gray-900/40 backdrop-blur-2xl">
                            <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-4 relative">
                                <div className="flex-1 relative group">
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-indigo-500/10 rounded-2xl blur-lg transition-opacity opacity-0 group-focus-within:opacity-100" />
                                    <input
                                        type="text"
                                        className="w-full bg-surface dark:bg-gray-800/80 border border-border text-text rounded-2xl pl-6 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-semibold placeholder-text-muted/50 relative z-10 shadow-sm"
                                        placeholder={activeChat.type === 'BOT' ? "Message the AI..." : "Drop a message..."}
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        autoComplete="off"
                                    />
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none opacity-30 group-focus-within:opacity-100 transition-opacity">
                                        <MessageSquare className="w-5 h-5 text-primary" />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    className="bg-primary hover:bg-primary-dark text-white p-4 rounded-2xl shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 active:translate-y-0 disabled:opacity-40 disabled:hover:translate-y-0 transition-all z-10"
                                >
                                    <Send className="w-6 h-6 ml-0.5" />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center flex-col text-text-muted p-12">
                        <div className="w-32 h-32 bg-gradient-to-br from-primary/10 to-indigo-500/10 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner relative group">
                            <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <MessageSquare className="w-14 h-14 text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <h3 className="text-3xl font-black text-text mb-3 tracking-tighter">Stay Connected</h3>
                        <p className="text-sm max-w-sm text-center font-bold text-text-muted leading-relaxed uppercase tracking-widest opacity-60">
                            Select a squad member or activate the AI assistant to start your journey.
                        </p>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

export default ChatInterface;
