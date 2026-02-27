import React from 'react';
import { Brain, Swords, FlaskConical, Scale, BookOpen, Lightbulb, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const opponents = [
    {
        id: 'online',
        name: 'Online',
    },
    {
        id: 'DeepSeek',
        name: 'DeepSeek v3.2',
    },
    {
        id: 'Gemini',
        name: 'Gemini 2.5 Flash Lite',
    },
    {
        id: 'ChatGPT',
        name: 'ChatGPT 4o',
        requiresLogin: true,
    },
    {
        id: 'Grok',
        name: 'Grok 4',
        requiresLogin: true,
    },
    {
        id: 'Claude',
        name: 'Claude 4.5 Opus',
        requiresLogin: true,
    }
];

const Opponent = ({ selectedOpponent, onSelectOpponent, isLoggedIn = false }) => {
    return (
        <section className="c-space py-10 scroll-m-0">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h2 className="text-heading text-white mb-3">Choose Your Opponent</h2>
                    <p className="subtext max-w-2xl mx-auto">
                        Select the AI persona that best fits the type of debate you want to have. Each persona has a unique argumentative style.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {opponents.map((opponent, index) => {
                        const isSelected = selectedOpponent === opponent.id;
                        const isLocked = !isLoggedIn && opponent.requiresLogin;
                        return (
                            <motion.div
                                key={opponent.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                onClick={() => !isLocked && onSelectOpponent(opponent.id)}
                                className={`relative p-6 rounded-2xl transition-all duration-300 border backdrop-blur-sm bg-gradient-to-b ${opponent.colorClass || ''} ${isLocked
                                        ? 'cursor-not-allowed opacity-60 border-gray-700'
                                        : isSelected
                                            ? 'cursor-pointer ring-2 ring-white scale-[1.02] shadow-[0_0_30px_rgba(255,255,255,0.1)]'
                                            : 'cursor-pointer hover:-translate-y-1'
                                    }`}
                            >
                                {isLocked ? (
                                    <div className="absolute top-4 right-4 group">
                                        <Lock className="w-5 h-5 text-gray-500" />
                                    </div>
                                ) : isSelected ? (
                                    <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-[#152dae] animate-pulse" />
                                ) : null}
                                <h3 className="text-xl font-bold text-white mb-2">{opponent.name}</h3>
                                {isLocked && (
                                    <p className="text-xs text-gray-400 mt-2">Requires Login</p>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Opponent;
