import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { Transcript } from '../types';
import Icon from './Icon';
import { encode, decode, decodeAudioData, createBlob } from '../services/audioUtils';

const VoiceChat: React.FC = () => {
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [statusMessage, setStatusMessage] = useState('Click the microphone to start the conversation.');
    const [transcripts, setTranscripts] = useState<Transcript[]>([]);
    const [error, setError] = useState<string | null>(null);

    const sessionPromise = useRef<Promise<LiveSession> | null>(null);
    const inputAudioContext = useRef<AudioContext | null>(null);
    const outputAudioContext = useRef<AudioContext | null>(null);
    const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
    const micStream = useRef<MediaStream | null>(null);
    const nextStartTime = useRef(0);
    const audioSources = useRef<Set<AudioBufferSourceNode>>(new Set());

    const currentInputTranscription = useRef('');
    const currentOutputTranscription = useRef('');

    const stopSession = useCallback(() => {
        setIsSessionActive(false);
        setStatusMessage('Conversation ended. Click to start again.');

        if (sessionPromise.current) {
            sessionPromise.current.then(session => session.close());
            sessionPromise.current = null;
        }

        if (micStream.current) {
            micStream.current.getTracks().forEach(track => track.stop());
            micStream.current = null;
        }
        
        if (scriptProcessor.current) {
            scriptProcessor.current.disconnect();
            scriptProcessor.current = null;
        }
        
        if (inputAudioContext.current && inputAudioContext.current.state !== 'closed') {
            inputAudioContext.current.close();
        }
        if (outputAudioContext.current && outputAudioContext.current.state !== 'closed') {
             outputAudioContext.current.close();
        }
        
        audioSources.current.forEach(source => source.stop());
        audioSources.current.clear();
        nextStartTime.current = 0;
    }, []);

    const startSession = useCallback(async () => {
        setIsSessionActive(true);
        setError(null);
        setTranscripts([]);
        setStatusMessage('Connecting to AI...');
        
        try {
            micStream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err) {
            setError('Microphone access denied. Please enable it in your browser settings.');
            setIsSessionActive(false);
            setStatusMessage('Microphone access required.');
            return;
        }

        inputAudioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

        sessionPromise.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
            },
            callbacks: {
                onopen: () => {
                    setStatusMessage('Listening... Speak now.');
                    const source = inputAudioContext.current!.createMediaStreamSource(micStream.current!);
                    scriptProcessor.current = inputAudioContext.current!.createScriptProcessor(4096, 1, 1);
                    
                    scriptProcessor.current.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob = createBlob(inputData);
                        if (sessionPromise.current) {
                           sessionPromise.current.then((session) => {
                             session.sendRealtimeInput({ media: pcmBlob });
                           });
                        }
                    };
                    source.connect(scriptProcessor.current);
                    scriptProcessor.current.connect(inputAudioContext.current!.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.serverContent?.inputTranscription) {
                        currentInputTranscription.current += message.serverContent.inputTranscription.text;
                    }
                    if (message.serverContent?.outputTranscription) {
                         currentOutputTranscription.current += message.serverContent.outputTranscription.text;
                    }

                    if (message.serverContent?.turnComplete) {
                        setTranscripts(prev => [...prev, 
                            { speaker: 'user', text: currentInputTranscription.current },
                            { speaker: 'ai', text: currentOutputTranscription.current }
                        ]);
                        currentInputTranscription.current = '';
                        currentOutputTranscription.current = '';
                    }

                    const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (audioData) {
                        const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext.current!, 24000, 1);
                        nextStartTime.current = Math.max(nextStartTime.current, outputAudioContext.current!.currentTime);
                        
                        const source = outputAudioContext.current!.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(outputAudioContext.current!.destination);
                        source.addEventListener('ended', () => audioSources.current.delete(source));
                        source.start(nextStartTime.current);
                        nextStartTime.current += audioBuffer.duration;
                        audioSources.current.add(source);
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error(e);
                    setError('An error occurred during the session. Please try again.');
                    stopSession();
                },
                onclose: () => {
                    stopSession();
                },
            },
        });

    }, [stopSession]);

    const toggleSession = () => {
        if (isSessionActive) {
            stopSession();
        } else {
            startSession();
        }
    };

    return (
        <div className="bg-brand-card-bg p-6 rounded-lg shadow-sm border border-brand-accent space-y-4">
             <h2 className="text-xl font-semibold text-brand-dark flex items-center">
                <Icon name="audio" className="w-6 h-6 mr-2 text-brand-primary" />
                AI Voice Conversation
            </h2>
            <div className="flex flex-col items-center space-y-4">
                <button 
                    onClick={toggleSession} 
                    className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary ${isSessionActive ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-primary hover:bg-brand-secondary'}`}
                >
                    <Icon name="audio" className="w-10 h-10 text-white" />
                    {isSessionActive && <span className="absolute inset-0 rounded-full bg-red-500/50 animate-ping"></span>}
                </button>
                <p className="text-brand-text-secondary text-sm h-5">{statusMessage}</p>
                 {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            </div>

            <div className="h-64 bg-brand-light rounded-lg p-4 border border-brand-accent overflow-y-auto space-y-4">
                {transcripts.length === 0 && !isSessionActive && (
                    <div className="text-center text-brand-text-secondary pt-16">
                        Conversation transcript will appear here.
                    </div>
                )}
                {transcripts.map((t, i) => (
                    <div key={i} className={`flex ${t.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md p-3 rounded-lg ${t.speaker === 'user' ? 'bg-brand-primary text-white' : 'bg-brand-accent text-brand-dark'}`}>
                            <p className="text-sm">{t.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VoiceChat;
