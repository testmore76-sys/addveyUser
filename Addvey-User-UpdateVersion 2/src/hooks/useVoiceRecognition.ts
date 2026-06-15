import { useState, useCallback, useRef } from "react";
import { Platform } from "react-native";
import {
    ExpoSpeechRecognitionModule,
    useSpeechRecognitionEvent,
} from "expo-speech-recognition";

interface UseVoiceRecognitionReturn {
    isStarting: boolean;
    isListening: boolean;
    results: string[];
    partialResults: string[];
    error: string | null;
    errorCode: string | null;
    startRecognizing: () => Promise<void>;
    stopRecognizing: () => Promise<void>;
    cancelRecognizing: () => Promise<void>;
    resetResults: () => void;
}

const SEARCH_CONTEXT_WORDS = [
    "cars",
    "bikes",
    "property",
    "mobile",
    "electronics",
    "furniture",
    "appliances",
    "fashion",
    "services",
    "pg",
    "house",
    "apartment",
];

// Only one screen may own the global speech module at a time.
let activeSessionId: string | null = null;
let sessionCounter = 0;

const resolveSpeechLocale = (): string => {
    try {
        const resolved = Intl.DateTimeFormat().resolvedOptions().locale;
        if (resolved) {
            const lower = resolved.toLowerCase();
            if (lower.startsWith("hi")) return "hi-IN";
            if (lower.startsWith("en")) return "en-IN";
            if (lower.startsWith("te")) return "te-IN";
            if (resolved.includes("-")) return resolved;
        }
    } catch (_ignored) {
        // fall through to default
    }
    return "en-IN";
};

const getFriendlyErrorMessage = (event: any): string => {
    const code = String(event?.error || "").toLowerCase();

    switch (code) {
        case "not-allowed":
        case "service-not-allowed":
            return "Microphone or speech permission not allowed";
        case "no-speech":
        case "speech-timeout":
            return "Don't get that";
        case "network":
            return "Network issue during speech recognition";
        case "busy":
            return "Voice recognition is busy. Please try again";
        case "language-not-supported":
            return "Selected language is not supported";
        case "nomatch":
            return "Couldn't understand. Please try again";
        default:
            return String(event?.message || "Voice recognition failed");
    }
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const useVoiceRecognition = (): UseVoiceRecognitionReturn => {
    const instanceIdRef = useRef(`voice-${++sessionCounter}`);
    const isActiveSession = useCallback(
        () => instanceIdRef.current === activeSessionId,
        []
    );

    const [isStarting, setIsStarting] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [results, setResults] = useState<string[]>([]);
    const [partialResults, setPartialResults] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [errorCode, setErrorCode] = useState<string | null>(null);
    const hasTranscriptRef = useRef(false);
    const isAbortedRef = useRef(false);
    const isManualStopRef = useRef(false);
    const hasNativeErrorRef = useRef(false);
    const latestPartialRef = useRef("");

    const clearLocalState = useCallback(() => {
        setIsStarting(false);
        setIsListening(false);
        setResults([]);
        setPartialResults([]);
        setError(null);
        setErrorCode(null);
        hasTranscriptRef.current = false;
        isAbortedRef.current = false;
        isManualStopRef.current = false;
        hasNativeErrorRef.current = false;
        latestPartialRef.current = "";
    }, []);

    const extractTranscript = (result: any): string => {
        if (typeof result === "string") return result;
        if (typeof result?.transcript === "string") return result.transcript;
        if (Array.isArray(result) && typeof result?.[0]?.transcript === "string") {
            return result[0].transcript;
        }
        if (typeof result?.[0]?.transcript === "string") return result[0].transcript;
        return "";
    };

    useSpeechRecognitionEvent("start", () => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setIsListening(true);
        setError(null);
        setErrorCode(null);
        hasNativeErrorRef.current = false;
    });
    useSpeechRecognitionEvent("audiostart", () => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setIsListening(true);
        setError(null);
        setErrorCode(null);
        hasNativeErrorRef.current = false;
    });

    useSpeechRecognitionEvent("speechstart", () => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setError(null);
        setErrorCode(null);
        hasNativeErrorRef.current = false;
    });

    useSpeechRecognitionEvent("end", () => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setIsListening(false);
        if (isAbortedRef.current || isManualStopRef.current) {
            isAbortedRef.current = false;
            isManualStopRef.current = false;
            return;
        }

        const partialText = String(latestPartialRef.current || "").trim();
        if (!hasTranscriptRef.current && partialText) {
            hasTranscriptRef.current = true;
            setResults([partialText]);
            setPartialResults([]);
            setError(null);
            setErrorCode(null);
            return;
        }

        if (!hasTranscriptRef.current && !hasNativeErrorRef.current) {
            setErrorCode("no-speech");
            setError("Don't get that");
        }
    });

    useSpeechRecognitionEvent("result", (event) => {
        if (!isActiveSession()) return;
        if (event.results && event.results.length > 0) {
            const transcripts = event.results
                .map((result: any) => extractTranscript(result))
                .filter((txt: string) => String(txt || "").trim().length > 0);

            if (transcripts.length > 0) {
                hasTranscriptRef.current = true;
                setError(null);
                setErrorCode(null);
                hasNativeErrorRef.current = false;
                if (event.isFinal) {
                    latestPartialRef.current = transcripts[0];
                    setResults(transcripts);
                    setPartialResults([]);
                } else {
                    latestPartialRef.current = transcripts[0];
                    setPartialResults(transcripts);
                }
            }
        }
        if (event.isFinal) {
            setIsListening(false);
        }
    });
    useSpeechRecognitionEvent("nomatch", () => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setIsListening(false);
        hasNativeErrorRef.current = true;
        setErrorCode("nomatch");
        setError("Couldn't understand. Please try again");
    });

    useSpeechRecognitionEvent("error", (event) => {
        if (!isActiveSession()) return;
        setIsStarting(false);
        setIsListening(false);
        const code = String(event?.error || "").toLowerCase();
        if (code === "aborted") {
            isAbortedRef.current = true;
            setError(null);
            setErrorCode(null);
            return;
        }
        hasNativeErrorRef.current = true;
        setErrorCode(code || null);
        setError(getFriendlyErrorMessage(event));
    });

    const ensurePermissions = async (): Promise<boolean> => {
        const micPermission = await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync();
        if (!micPermission.granted) {
            setError("Microphone permission denied. Enable it in Settings.");
            setErrorCode("not-allowed");
            return false;
        }

        try {
            const speechPermission =
                await ExpoSpeechRecognitionModule.requestSpeechRecognizerPermissionsAsync();
            const androidApi = Number(Platform.Version);
            const needsSpeechPermission = Platform.OS !== "android" || androidApi >= 33;
            if (needsSpeechPermission && !speechPermission.granted) {
                setError("Speech recognition permission denied. Enable it in Settings.");
                setErrorCode("not-allowed");
                return false;
            }
        } catch (_ignored) {
            // Older Android devices may not expose this permission API.
        }

        return true;
    };

    const resetActiveSession = async () => {
        try {
            const state = await ExpoSpeechRecognitionModule.getStateAsync();
            if (state !== "inactive") {
                isAbortedRef.current = true;
                isManualStopRef.current = true;
                ExpoSpeechRecognitionModule.abort();
                await wait(300);
            }
        } catch (_ignored) {
            try {
                ExpoSpeechRecognitionModule.abort();
                await wait(300);
            } catch (_abortError) {
                // no active session
            }
        }
        activeSessionId = null;
    };

    const startRecognizing = useCallback(async () => {
        activeSessionId = instanceIdRef.current;
        setIsStarting(true);
        setResults([]);
        setPartialResults([]);
        setError(null);
        setErrorCode(null);
        hasTranscriptRef.current = false;
        isAbortedRef.current = false;
        isManualStopRef.current = false;
        hasNativeErrorRef.current = false;
        latestPartialRef.current = "";

        try {
            await resetActiveSession();
            activeSessionId = instanceIdRef.current;

            const permissionsGranted = await ensurePermissions();
            if (!permissionsGranted) {
                setIsStarting(false);
                if (activeSessionId === instanceIdRef.current) {
                    activeSessionId = null;
                }
                return;
            }

            const isRecognitionAvailable = ExpoSpeechRecognitionModule.isRecognitionAvailable();
            if (!isRecognitionAvailable) {
                setIsStarting(false);
                setError("Speech recognition is not available. Install Google app or Speech Services.");
                setErrorCode("service-not-allowed");
                if (activeSessionId === instanceIdRef.current) {
                    activeSessionId = null;
                }
                return;
            }

            const locale = resolveSpeechLocale();

            ExpoSpeechRecognitionModule.start({
                lang: locale,
                interimResults: true,
                maxAlternatives: 1,
                continuous: Platform.OS === "android" && Number(Platform.Version) >= 33,
                requiresOnDeviceRecognition: false,
                addsPunctuation: false,
                iosTaskHint: "search",
                contextualStrings: SEARCH_CONTEXT_WORDS,
                ...(Platform.OS === "android"
                    ? {
                        androidIntentOptions: {
                            EXTRA_LANGUAGE_MODEL: "web_search",
                            EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 12000,
                            EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: 6000,
                            EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS: 1000,
                        },
                    }
                    : {}),
            });
        } catch (e: any) {
            setIsStarting(false);
            console.error(e);
            setError(e?.message || "Unable to start voice recognition");
            setErrorCode("unknown");
            if (activeSessionId === instanceIdRef.current) {
                activeSessionId = null;
            }
        }
    }, []);

    const stopRecognizing = useCallback(async () => {
        if (!isActiveSession()) {
            clearLocalState();
            return;
        }
        try {
            isManualStopRef.current = true;
            setIsStarting(false);
            const state = await ExpoSpeechRecognitionModule.getStateAsync();
            if (state !== "inactive") {
                ExpoSpeechRecognitionModule.stop();
            }
        } catch (e: any) {
            console.error(e);
        }
    }, [clearLocalState, isActiveSession]);

    const cancelRecognizing = useCallback(async () => {
        if (!isActiveSession()) {
            clearLocalState();
            return;
        }
        try {
            isManualStopRef.current = true;
            isAbortedRef.current = true;
            setIsStarting(false);
            setIsListening(false);
            const state = await ExpoSpeechRecognitionModule.getStateAsync();
            if (state !== "inactive") {
                ExpoSpeechRecognitionModule.abort();
            }
        } catch (e: any) {
            console.error(e);
        } finally {
            if (activeSessionId === instanceIdRef.current) {
                activeSessionId = null;
            }
        }
    }, [clearLocalState, isActiveSession]);

    const resetResults = useCallback(() => {
        clearLocalState();
    }, [clearLocalState]);

    return {
        isStarting,
        isListening,
        results,
        partialResults,
        error,
        errorCode,
        startRecognizing,
        stopRecognizing,
        cancelRecognizing,
        resetResults,
    };
};
