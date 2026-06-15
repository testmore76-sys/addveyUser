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
    onSelect: (value: string) => void;
    selectedValue?: string;
}

const Distance: React.FC<ListTypeModalProps> = ({ onClose, onSelect, selectedValue }) => {
    const insets = useSafeAreaInsets();
    const bottomInset = Math.max(insets.bottom, hp(3));
    // Default logic might need check
    const [selectedOption, setSelectedOption] = useState<string>(selectedValue || "Sell");

    React.useEffect(() => {
        if (selectedValue) {
            setSelectedOption(selectedValue);
        }
    }, [selectedValue]);

    const options = [
        "Distance",
        "From Low to High",
        "From High to Low",
    ];

    return (
        <View style={styles.overlay}>
            <CloseButton
                onPress={onClose}
                style={styles.closeIconContainer}
            />

            <View style={[styles.modalContainer, { paddingBottom: bottomInset + hp(5) }]}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Distance</Text>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Options */}
                <ScrollView showsVerticalScrollIndicator={false}>
                    {options.map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={styles.optionRow}
                            onPress={() => setSelectedOption(item)}
                        >
                            <Text
                                style={[
                                    styles.optionText,
                                    selectedOption === item && styles.optionTextSelected,
                                ]}
                            >
                                {item}
                            </Text>
                            <View
                                style={[
                                    styles.radioCircle,
                                    selectedOption === item && styles.radioSelected,
                                ]}
                            />
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                <View style={styles.divider} />

                {/* Footer Buttons */}
                <View style={styles.footer}>
                    <TouchableOpacity onPress={() => setSelectedOption("")}>
                        <Text style={styles.clearAll}>Clear All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.applyBtn}

                        onPress={() => {
                            onSelect(selectedOption);
                            onClose()
                        }}
                    >
                        <Text style={styles.applyText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View >
    );
};

export default Distance;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end",
    },
    closeIconContainer: {
        alignSelf: "flex-end",
        marginRight: wp(4),
        marginBottom: hp(1),
        zIndex: 999,
    },
    modalContainer: {
        backgroundColor: "#fff",
        borderTopLeftRadius: wp("5%"),
        borderTopRightRadius: wp("5%"),
        paddingHorizontal: wp("5%"),
        paddingTop: hp("2%"),
        paddingBottom: hp("6%"),
        maxHeight: hp("90%"),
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
        fontSize: wp("3.0%"),
        color: "#000",
        fontFamily: 'Poppins-Medium'
    },
    optionTextSelected: {
        fontWeight: "bold",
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
    footer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: hp("2%"),
        paddingHorizontal: wp(3)
    },
    clearAll: {
        color: "#FF0303",
        fontSize: wp("3.0%"),
        fontFamily: 'Poppins-Medium'
    },
    applyBtn: {
        backgroundColor: "#6C63FF",
        borderRadius: wp("4%"),
        paddingVertical: hp("1.2%"),
        paddingHorizontal: wp("8%"),
    },
    applyText: {
        color: "#fff",
        fontFamily: 'Poppins-Medium',
        fontSize: wp("3.0%"),
    },
});