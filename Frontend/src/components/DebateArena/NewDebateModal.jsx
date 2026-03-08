import React, { useState, useEffect } from 'react';

const MODEL_LIST = [
  { provider: 'StepFun', id: 'stepfun/step-3.5-flash:free', name: 'Step 3.5 Flash' },
  { provider: 'Arcee AI', id: 'arcee-ai/trinity-large-preview:free', name: 'Trinity Large Preview' },
  { provider: 'Arcee AI', id: 'arcee-ai/trinity-mini:free', name: 'Trinity Mini' },
  { provider: 'Z.ai', id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air' },
  { provider: 'NVIDIA', id: 'nvidia/nemotron-3-nano-30b-a3b:free', name: 'Nemotron 3 Nano 30B' },
  { provider: 'NVIDIA', id: 'nvidia/nemotron-nano-12b-v2-vl:free', name: 'Nemotron Nano 12B' },
  { provider: 'Qwen', id: 'qwen/qwen3-vl-235b-a22b-thinking', name: 'Qwen3 VL 235B' },
  { provider: 'Qwen', id: 'qwen/qwen3-next-80b-a3b-instruct:free', name: 'Qwen3 Next 80B' },
  { provider: 'OpenAI', id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B' },
  { provider: 'OpenAI', id: 'openai/gpt-oss-20b:free', name: 'GPT-OSS 20B' },
  { provider: 'Meta', id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B' },
  { provider: 'Meta', id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B' },
  { provider: 'LiquidAI', id: 'liquid/lfm-2.5-1.2b-thinking:free', name: 'LFM 2.5 Thinking' },
  { provider: 'LiquidAI', id: 'liquid/lfm-2.5-1.2b-instruct:free', name: 'LFM 2.5 Instruct' },
  { provider: 'Google', id: 'google/gemma-3-27b-it:free', name: 'Gemma 3 27B' },
  { provider: 'Google', id: 'google/gemma-3-12b-it:free', name: 'Gemma 3 12B' },
  { provider: 'Mistral', id: 'mistralai/mistral-small-3.1-24b-instruct:free', name: 'Mistral Small 3.1' },
  { provider: 'Venice/Dolphin', id: 'cognitivecomputations/dolphin-mistral-24b-venice-edition:free', name: 'Dolphin Mistral 24B' },
  { provider: 'Nous Research', id: 'nousresearch/hermes-3-llama-3.1-405b:free', name: 'Hermes 3 405B' },
];

const TOPIC_SUGGESTIONS = [
  "Should AI be granted legal rights?",
  "Is universal basic income a good idea?",
  "Will automation lead to mass unemployment?",
  "Is social media harmful to society?",
  "Should gene editing in humans be allowed?",
  "Is remote work better than office work?",
];

const NewDebateModal = ({ isOpen, onClose, onStartDebate }) => {
  const [step, setStep] = useState(0); // 0=model, 1=voice, 2=topic
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis?.getVoices() || [];
      if (v.length > 0) {
        setVoices(v);
        const defaultVoice = v.find(voice => voice.lang.startsWith('en') && voice.name.includes('Google'))
          || v.find(voice => voice.lang.startsWith('en'))
          || v[0];
        if (defaultVoice && !selectedVoice) setSelectedVoice(defaultVoice.name);
      }
    };
    loadVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setSelectedModel('');
      setSelectedVoice('');
      setCustomTopic('');
      setSelectedTopic('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStart = () => {
    const topic = selectedTopic || customTopic.trim();
    if (selectedModel && topic) {
      onStartDebate({ model: selectedModel, voiceName: selectedVoice, topic });
      onClose();
    }
  };

  const stepLabels = ['Select Model', 'Select Voice', 'Choose Topic'];

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/70 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
      <div className="absolute inset-0 cursor-default" onClick={onClose}></div>
      <div className="bg-[#0a0a0a]/95 border border-[#1f1f1f] w-full max-w-3xl rounded-3xl relative shadow-2xl backdrop-blur-md z-10 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 pb-3 border-b border-[#1f1f1f] flex items-center justify-between">
          <div>
            <h2 className="text-xl font-light text-white tracking-wide">New Debate</h2>
            <div className="flex items-center gap-2 mt-2">
              {stepLabels.map((label, i) => (
                <React.Fragment key={i}>
                  <div className={`text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full border transition-all ${
                    step === i ? 'bg-white/10 border-white/20 text-white' : step > i ? 'border-white/10 text-gray-500' : 'border-gray-800 text-gray-700'
                  }`}>{label}</div>
                  {i < 2 && <div className="w-4 h-px bg-gray-700" />}
                </React.Fragment>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          {step === 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {MODEL_LIST.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { setSelectedModel(m.id); setStep(1); }}
                  className={`p-4 rounded-2xl border text-left transition-all hover:-translate-y-0.5 ${
                    selectedModel === m.id
                      ? 'border-white/30 bg-white/10 ring-1 ring-white/20'
                      : 'border-[#1f1f1f] bg-[#111] hover:border-white/20 hover:bg-white/5'
                  }`}
                >
                  <div className="text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-1">{m.provider}</div>
                  <div className="text-sm text-white font-medium">{m.name}</div>
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full bg-[#111] border border-[#2a2a2a] rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-gray-500 transition-all text-base appearance-none cursor-pointer"
              >
                {voices.map((v, i) => (
                  <option key={`${v.name}-${i}`} value={v.name}>{v.name} ({v.lang})</option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance("Hello, I'm ready to debate!");
                    const voice = voices.find(v => v.name === selectedVoice);
                    if (voice) u.voice = voice;
                    window.speechSynthesis.speak(u);
                  }
                }}
                className="w-full py-3 bg-white/5 hover:bg-white/10 border border-[#2a2a2a] rounded-xl text-gray-300 hover:text-white transition-all text-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">volume_up</span>
                Preview Voice
              </button>
              <button
                onClick={() => setStep(2)}
                className="w-full py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-medium transition-colors mt-2"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {TOPIC_SUGGESTIONS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => { setSelectedTopic(topic); setCustomTopic(''); }}
                    className={`p-4 rounded-2xl border text-left text-sm transition-all hover:-translate-y-0.5 ${
                      selectedTopic === topic
                        ? 'border-white/30 bg-white/10'
                        : 'border-[#1f1f1f] bg-[#111] hover:border-white/20'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4 my-4">
                <div className="h-px bg-white/10 flex-1" />
                <span className="text-gray-600 text-xs uppercase tracking-wider">or</span>
                <div className="h-px bg-white/10 flex-1" />
              </div>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => { setCustomTopic(e.target.value); setSelectedTopic(''); }}
                placeholder="Type your own topic..."
                className="w-full bg-[#111] border border-[#2a2a2a] rounded-2xl px-6 py-4 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500 transition-all"
              />
              <button
                onClick={handleStart}
                disabled={!selectedTopic && !customTopic.trim()}
                className="w-full py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                Start Debate
              </button>
            </div>
          )}
        </div>

        {/* Back button */}
        {step > 0 && (
          <div className="p-4 pt-0">
            <button
              onClick={() => setStep(step - 1)}
              className="text-gray-500 hover:text-white transition-colors text-sm flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewDebateModal;
