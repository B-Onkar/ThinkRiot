import { motion } from 'framer-motion';

const opponents = [
    {
        provider: 'Tencent',
        id: 'tencent/hy3-preview:free',
        name: 'Hy3 Preview',
    },
    {
        provider: 'inclusionAI',
        id: 'inclusionai/ling-2.6-flash:free',
        name: 'Ling 2.6 Flash',
    },
    {
        provider: 'Baidu',
        id: 'baidu/qianfan-ocr-fast:free',
        name: 'Qianfan OCR Fast',
    },
    {
        provider: 'Google',
        id: 'google/gemma-4-26b-a4b-it:free',
        name: 'Gemma 4 26B A4B',
    },
    {
        provider: 'Google',
        id: 'google/gemma-4-31b-it:free',
        name: 'Gemma 4 31B',
    },
    {
        provider: 'Google',
        id: 'google/lyria-3-pro-preview',
        name: 'Lyria 3 Pro Preview',
    },
    {
        provider: 'Google',
        id: 'google/lyria-3-clip-preview',
        name: 'Lyria 3 Clip Preview',
    },
    {
        provider: 'NVIDIA',
        id: 'nvidia/nemotron-3-super-120b-a12b:free',
        name: 'Nemotron 3 Super',
    },
    {
        provider: 'NVIDIA',
        id: 'nvidia/nemotron-nano-9b-v2:free',
        name: 'Nemotron Nano 9B V2',
    },
    {
        provider: 'MiniMax',
        id: 'minimax/minimax-m2.5:free',
        name: 'MiniMax M2.5',
    },
    {
        provider: 'LiquidAI',
        id: 'liquid/lfm-2.5-1.2b-thinking:free',
        name: 'LFM 2.5 1.2B Thinking',
    },
    {
        provider: 'Qwen',
        id: 'qwen/qwen3-next-80b-a3b-instruct:free',
        name: 'Qwen3 Next 80B A3B',
    },
    {
        provider: 'Qwen',
        id: 'qwen/qwen3-coder:free',
        name: 'Qwen3 Coder 480B',
    },
    {
        provider: 'OpenAI',
        id: 'openai/gpt-oss-120b:free',
        name: 'GPT-OSS 120B',
    },
    {
        provider: 'OpenAI',
        id: 'openai/gpt-oss-20b:free',
        name: 'GPT-OSS 20B',
    },
    {
        provider: 'Z.ai',
        id: 'z-ai/glm-4.5-air:free',
        name: 'GLM 4.5 Air',
    },
    {
        provider: 'Venice',
        id: 'cognitivecomputations/dolphin-mistral-24b-venice-edition:free',
        name: 'Uncensored',
    },
    {
        provider: 'Meta',
        id: 'meta-llama/llama-3.3-70b-instruct:free',
        name: 'Llama 3.3 70B Instruct',
    },
    {
        provider: 'Meta',
        id: 'meta-llama/llama-3.2-3b-instruct:free',
        name: 'Llama 3.2 3B Instruct',
    },
    {
        provider: 'Nous',
        id: 'nousresearch/hermes-3-llama-3.1-405b:free',
        name: 'Hermes 3 405B Instruct',
    }
];

const providerColors = {
    'Tencent': 'from-cyan-600/20 to-blue-600/10 border-cyan-500/30',
    'inclusionAI': 'from-pink-600/20 to-rose-600/10 border-pink-500/30',
    'Baidu': 'from-blue-600/20 to-indigo-600/10 border-blue-500/30',
    'Google': 'from-red-500/20 to-yellow-500/10 border-red-400/30',
    'NVIDIA': 'from-green-600/20 to-emerald-600/10 border-green-500/30',
    'MiniMax': 'from-purple-600/20 to-fuchsia-600/10 border-purple-500/30',
    'LiquidAI': 'from-amber-600/20 to-orange-600/10 border-amber-500/30',
    'Qwen': 'from-blue-600/20 to-indigo-600/10 border-blue-500/30',
    'OpenAI': 'from-gray-500/20 to-neutral-600/10 border-gray-400/30',
    'Z.ai': 'from-teal-600/20 to-cyan-600/10 border-teal-500/30',
    'Venice': 'from-pink-600/20 to-fuchsia-600/10 border-pink-500/30',
    'Meta': 'from-blue-500/20 to-sky-600/10 border-blue-400/30',
    'Nous': 'from-emerald-600/20 to-green-600/10 border-emerald-500/30',
};

const Opponent = ({ selectedOpponent, onSelectOpponent, isLoggedIn = false }) => {
    return (
        <section className="c-space py-10 scroll-m-0">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-10">
                    <h2 className="text-heading text-white mb-3">Choose Your Opponent</h2>
                    <p className="subtext max-w-2xl mx-auto">Select the AI model that best fits the type of debate you want to have. Each model has unique strengths and capabilities.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {opponents.map((opponent, index) => {
                        const isSelected = selectedOpponent === opponent.id;
                        const colorClass = providerColors[opponent.provider] || 'from-gray-600/20 to-neutral-600/10 border-gray-500/30';
                        
                        return (
                            <motion.div
                                key={opponent.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: index * 0.04 }}
                                onClick={() => onSelectOpponent(opponent.id)}
                                className={`relative p-5 rounded-2xl transition-all duration-300 border backdrop-blur-md cursor-pointer ${isSelected
                                    ? 'bg-aqua/10 border-aqua/50 scale-[1.02] shadow-[0_0_30px_rgba(51,194,204,0.15)] ring-1 ring-aqua/30'
                                    : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1'
                                    }`}
                            >
                                {isSelected && (
                                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-aqua animate-pulse shadow-[0_0_10px_#33c2cc]" />
                                )}
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border transition-colors ${isSelected ? 'text-aqua bg-aqua/10 border-aqua/20' : 'text-white/40 bg-white/5 border-white/10'}`}>
                                        {opponent.provider}
                                    </span>
                                </div>
                                <h3 className={`text-lg font-bold transition-colors ${isSelected ? 'text-white' : 'text-white/90'}`}>{opponent.name}</h3>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Opponent;