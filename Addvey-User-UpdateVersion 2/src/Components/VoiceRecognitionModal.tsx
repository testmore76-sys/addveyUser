import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    SafeAreaView,
    Animated,
    Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useVoiceRecognition } from "../hooks/useVoiceRecognition";

interface VoiceRecognitionModalProps {
    visible: boolean;
    onClose: () => void;
    onResult: (text: string) => void;
}

const MIC_SIZE = wp("19%");
const PULSE_SIZE = wp("42%");

const VoiceRecognitionModal: React.FC<VoiceRecognitionModalProps> = ({
    visible,
    onClose,
    onResult,
}) => {
    const {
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
    } = useVoiceRecognition();

    const [displayState, setDisplayState] = useState<"listening" | "error">("listening");
    const [hasSubmittedResult, setHasSubmittedResult] = useState(false);
    const [lastErrorMessage, setLastErrorMessage] = useState<string | null>(null);
    const hasSubmittedResultRef = useRef(false);
    const pulseScale = useRef(new Animated.Value(1)).current;
    const pulseOpacity = useRef(new Animated.Value(0.28)).current;
    const pulseLoopRef = useRef<Animated.CompositeAnimation | null>(null);

    const stopPulse = useCallback(() => {
        pulseLoopRef.current?.stop();
        pulseScale.setValue(1);
        pulseOpacity.setValue(0.28);
    }, [pulseOpacity, pulseScale]);

    const startPulse = useCallback(() => {
        pulseLoopRef.current?.stop();
        pulseLoopRef.current = Animated.loop(
            Animated.parallel([
                Animated.sequence([
                    Animated.timing(pulseScale, {
                        toValue: 1.18,
                        duration: 1200,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseScale, {
                        toValue: 1,
                        duration: 1200,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ]),
                Animated.sequence([
                    Animated.timing(pulseOpacity, {
                        toValue: 0.14,
                        duration: 1200,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseOpacity, {
                        toValue: 0.28,
                        duration: 1200,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ]),
            ])
        );
        pulseLoopRef.current.start();
    }, [pulseOpacity, pulseScale]);

    useEffect(() => {
        let startTimer: ReturnType<typeof setTimeout> | null = null;

        if (visible) {
            setDisplayState("listening");
            setHasSubmittedResult(false);
            hasSubmittedResultRef.current = false;
            setLastErrorMessage(null);
            resetResults();
            startPulse();
            startTimer = setTimeout(() => {
                void startRecognizing();
            }, 500);
        } else {
            void cancelRecognizing();
            stopPulse();
        }

        return () => {
            if (startTimer) clearTimeout(startTimer);
        };
    }, [visible, resetResults, startRecognizing, cancelRecognizing, startPulse, stopPulse]);

    useEffect(() => {
        if (!visible) return;
        if (displayState === "error") {
            stopPulse();
        } else {
            startPulse();
        }
    }, [visible, displayState, startPulse, stopPulse]);

    const submitAndGoBack = useCallback(
        (transcript: string) => {
            const text = String(transcript || "").trim();
            if (!text || hasSubmittedResultRef.current) return;

            hasSubmittedResultRef.current = true;
            setHasSubmittedResult(true);
            void stopRecognizing();
            onClose();
            onResult(text);
        },
        [onClose, onResult, stopRecognizing]
    );

    useEffect(() => {
        if (!visible || hasSubmittedResultRef.current) return;
        const finalText = String(results?.[0] || "").trim();
        if (finalText) {
            submitAndGoBack(finalText);
        }
    }, [results, visible, submitAndGoBack]);

    useEffect(() => {
        if (!visible || hasSubmittedResultRef.current) return;
        const partialText = String(partialResults?.[0] || "").trim();
        if (!partialText) return;

        const timer = setTimeout(() => {
            if (hasSubmittedResultRef.current) return;
            const finalText = String(results?.[0] || "").trim();
            const latestPartial = String(partialResults?.[0] || "").trim();
            submitAndGoBack(finalText || latestPartial);
        }, 300);

        return () => clearTimeout(timer);
    }, [partialResults, results, visible, submitAndGoBack]);

    useEffect(() => {
        const finalText = String(results?.[0] || "").trim();
        const partialText = String(partialResults?.[0] || "").trim();
        const hasTranscript = finalText.length > 0 || partialText.length > 0;

        if (error && !hasTranscript) {
            setDisplayState("error");
            setLastErrorMessage(error);
        }
    }, [results, partialResults, error]);

    const handleRetry = () => {
        setDisplayState("listening");
        setHasSubmittedResult(false);
        hasSubmittedResultRef.current = false;
        setLastErrorMessage(null);
        resetResults();
        setTimeout(() => {
            void startRecognizing();
        }, 200);
    };

    const handleMicPress = () => {
        if (displayState === "error") {
            handleRetry();
            return;
        }

        if (isListening) {
            void stopRecognizing();
            return;
        }

        setDisplayState("listening");
        setHasSubmittedResult(false);
        hasSubmittedResultRef.current = false;
        resetResults();
        void startRecognizing();
    };

    const getHeaderTitle = () => {
        if (displayState === "error") {
            return lastErrorMessage || error || "Don't get that";
        }
        return "Speak now";
    };

    const getHintText = () => {
        if (displayState === "error") {
            if (errorCode === "not-allowed" || errorCode === "service-not-allowed") {
                return "Allow microphone and speech permission, then try again";
            }
            if (errorCode === "network") {
                return "Check internet connection and try again";
            }
            return "Tap mic to try again";
        }
        if (isStarting) return "Please wait...";
        if (isListening && partialResults?.[0]) {
            return String(partialResults[0]);
        }
        return 'Try saying "Appliances"';
    };

    const showPulse = displayState === "listening";

    return (
        <Modal
            visible={visible}
            transparent={false}
            animationType="fade"
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.container}>
                <View style={styles.headerRow}>
                   
                    <TouchableOpacity style={styles.closeButton} onPress={onClose} hitSlop={14}>
                        <Ionicons name="close" size={wp("7%")} color="#E53935" />
                    </TouchableOpacity>
                </View>
                 <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>

                <View style={styles.spacer} />

                <View style={styles.bottomSection}>
                    <View style={styles.micContainer}>
                        {showPulse && (
                            <Animated.View
                                style={[
                                    styles.pulseCircle,
                                    {
                                        opacity: pulseOpacity,
                                        transform: [{ scale: pulseScale }],
                                    },
                                ]}
                            />
                        )}

                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={handleMicPress}
                            style={[
                                styles.micButton,
                                displayState === "error" ? styles.micError : styles.micActive,
                            ]}
                        >
                            <Ionicons
                                name={displayState === "error" ? "mic-off" : "mic"}
                                size={wp("7%")}
                                color="#fff"
                            />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.hintText}>{getHintText()}</Text>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    headerRow: {
       
        alignItems: "flex-end",
        justifyContent: "space-between",
        paddingHorizontal: wp("6%"),
        paddingTop: hp("5%"),
    },
    headerTitle: {
        flex: 1,
        fontSize: wp("7%"),
        fontFamily: "Poppins-SemiBold",
        color: "#000000",
        letterSpacing: 0.2,
        padding: wp("4%"),
    },
    closeButton: {
        marginTop: hp("0.3%"),
        padding: wp("0.5%"),
  
    },
    spacer: {
        flex: 1,
    },
    bottomSection: {
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: hp("16%"),
        paddingHorizontal: wp("6%"),
    },
    micContainer: {
        width: PULSE_SIZE,
        height: PULSE_SIZE,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: hp("2.5%"),
    },
    pulseCircle: {
        position: "absolute",
        width: PULSE_SIZE,
        height: PULSE_SIZE,
        borderRadius: PULSE_SIZE / 2,
        backgroundColor: "rgba(108, 99, 255, 0.2)",
    },
    micButton: {
        width: MIC_SIZE,
        height: MIC_SIZE,
        borderRadius: MIC_SIZE / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#6C63FF",
        elevation: 6,
        shadowColor: "#6C63FF",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.22,
        shadowRadius: 8,
        zIndex: 2,
    },
    micActive: {
        backgroundColor: "#6C63FF",
    },
    micError: {
        backgroundColor: "#ff3b30",
        shadowColor: "#ff3b30",
    },
    hintText: {
        fontSize: wp("4.2%"),
        fontFamily: "Poppins-Regular",
        color: "#9A9A9A",
        textAlign: "center",
        lineHeight: hp("3.2%"),
    },
});

export default VoiceRecognitionModal;
