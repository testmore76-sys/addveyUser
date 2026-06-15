import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CloseButton from "../Common/CloseButton";
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from "react-native-responsive-screen";

interface ListTypeModalProps {
    onClose: () => void;
    onSelect: (type: string[]) => void;
    selectedValues?: string[];
}

const ListTypeModal: React.FC<ListTypeModalProps> = ({ onClose, onSelect, selectedValues }) => {
    const insets = useSafeAreaInsets();
    const [selectedOptions, setSelectedOptions] = useState<string[]>(selectedValues || []);

    // Sync state if prop changes
    React.useEffect(() => {
        if (selectedValues) {
            setSelectedOptions(selectedValues);
        }
    }, [selectedValues]);

    const options = [
        "Relevance",
        "Donation",
        "Free",
        "Sell",
        "Rent",
        "Lease",
        "Wanted",
    ];

    const toggleSelection = (item: string) => {
        setSelectedOptions(prev => {
            if (prev.includes(item)) {
                return prev.filter(i => i !== item);
            } else {
                return [...prev, item];
            }
        });
    };

    const bottomInset = Math.max(insets.bottom, hp(3));

    return (
        <View style={styles.overlay}>
            <CloseButton
                onPress={onClose}
                style={styles.closeIconContainer}
            />

            <View style={[styles.modalContainer, { paddingBottom: bottomInset + hp(2) }]}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>List type</Text>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Options */}
                <ScrollView
                    style={styles.optionsScroll}
                    contentContainerStyle={styles.optionsContent}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    {options.map((item) => {
                        const isSelected = selectedOptions.includes(item);
                        return (
                            <TouchableOpacity
                                key={item}
                                style={styles.optionRow}
                                onPress={() => toggleSelection(item)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        isSelected && styles.optionTextSelected,
                                    ]}
                                >
                                    {item}
                                </Text>
                                <View
                                    style={[
                                        styles.radioCircle,
                                        isSelected && styles.radioSelected,
                                    ]}
                                />
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>   

                <View style={styles.footerDivider} />

                {/* Footer Buttons */}
                <View style={styles.footer}>
                    <TouchableOpacity onPress={() => setSelectedOptions([])}>
                        <Text style={styles.clearAll}>Clear All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.applyBtn}
                        onPress={() => {
                            onSelect(selectedOptions);
                            onClose();
                        }}
                    >
                        <Text style={styles.applyText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View >
    );
};

export default ListTypeModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end",
    },
    closeIconContainer: {
        alignSelf: "flex-end",
        marginRight: wp(3),
        marginBottom: hp(1),
        zIndex: 999,
    },
    modalContainer: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: wp("7%"),
        borderTopRightRadius: wp("7%"),
        paddingHorizontal: wp("5%"),
        paddingTop: hp("2%"),
        maxHeight: hp("85%"),
    },
    optionsScroll: {
        flexGrow: 0,
        flexShrink: 1,
    },
    optionsContent: {
        paddingBottom: hp(1),
    },
    header: {
        flexDirection: "row",
        justifyContent: "flex-start",
        alignItems: "center",
        marginBottom: hp("1.5%"),
    },
    headerTitle: {
        fontSize: wp("4%"),
        color: "#000",
        fontFamily: 'Poppins-Medium'
    },
    divider: {
        height: 1,
        backgroundColor: "#E0E0E0",
        marginBottom: hp("1%"),
    },
    optionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: hp("1.5%"),
        paddingHorizontal: wp(3)
    },
    optionText: {
        fontSize: wp("3.3%"),
        lineHeight: wp("5%"),
        color: "#000",
        fontFamily: "Poppins-Medium",
    },
    optionTextSelected: {
        fontFamily: "Poppins-Bold",
    },
    radioCircle: {
        width: wp("4%"),
        height: wp("4%"),
        borderRadius: wp("2%"),
        borderWidth: 1,
        borderColor: "#999",
    },
    radioSelected: {
        borderColor: "#7E5FFF",
        borderWidth: 3,
        backgroundColor: "#fff",
    },
    footerDivider: {
        height: 1,
        backgroundColor: "#E0E0E0",
        marginHorizontal: wp("2%"),
    },
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: hp("2%"),
        paddingHorizontal: wp(3),
        marginBottom: hp("1%"),
    },
    clearAll: {
        color: "#FF0303",
        fontSize: wp("3.8%"),
        fontFamily: 'Poppins-Medium'
    },
    applyBtn: {
        backgroundColor: "#6C63FF",
        borderRadius: wp("3.5%"),
        paddingVertical: hp("1.2%"),
        paddingHorizontal: wp("8%"),
    },
    applyText: {
        color: "#fff",
        fontFamily: 'Poppins-Medium',
        fontSize: wp("3.5%"),
    },
});