import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Modal,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import SubCategoryModal from "../Components/Category/SubCategoryModal";
import { apiHelper } from "../api/getApi/getApi";
import { EndPoints } from "../services/EndPoints";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  buildImageSource,
  NO_IMAGE_PLACEHOLDER,
} from "../utils/imageFallback";

const getCategoryId = (item: any) =>
  String(item?.id ?? item?._id ?? "");

const MODAL_HEIGHT = Dimensions.get("window").height * 0.9;

interface CategoryModalProps {
  visible: boolean;
  onClose: () => void;
  categories: any[];
  activeCategory: any;
  onCategorySelect: (item: any) => void;
  subCategory: any[];
  selectedSubTab: any;
  onSubCategorySelect: (tab: any) => void;
  superSubCategory: any[];
  onSuperSubCategorySelect: (bhk: any) => void;
  pickerOnly?: boolean;
}

const CategoryModal: React.FC<CategoryModalProps> = ({
  visible,
  onClose,
  categories,
  onCategorySelect,
  pickerOnly = false,
}) => {
  const navigation = useNavigation<any>();
  const canDismissBackdrop = useRef(false);

  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [subCategoriesState, setSubCategoriesState] = useState<{
    [key: string]: any[];
  }>({});
  const [subCategoryLoading, setSubCategoryLoading] = useState<{
    [key: string]: boolean;
  }>({});

  const [viewMoreVisible, setViewMoreVisible] = useState(false);
  const [selectedId, setsetSelectedCatId] = useState("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (visible) {
      canDismissBackdrop.current = false;
      timer = setTimeout(() => {
        canDismissBackdrop.current = true;
      }, 350);
    } else {
      canDismissBackdrop.current = false;
      setExpandedCategory(null);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [visible]);

  const handleBackdropPress = () => {
    if (canDismissBackdrop.current) {
      onClose();
    }
  };

  const handleViewMore = (category: any) => {
    setsetSelectedCatId(getCategoryId(category));
    setViewMoreVisible(true);
  };

  const getImageSource = (icon: string | any) => {
    if (typeof icon === "string") {
      return buildImageSource(icon);
    } else if (icon && typeof icon === "object") {
      return icon;
    }
    return NO_IMAGE_PLACEHOLDER;
  };

  const fetchSubCategories = async (categoryId: string) => {
    if (subCategoriesState[categoryId]) return;

    setSubCategoryLoading((prev) => ({ ...prev, [categoryId]: true }));
    try {
      const token = await AsyncStorage.getItem("authToken");
      const res = await apiHelper(
        `${EndPoints.getSubCategories}${categoryId}`,
        {
          method: "GET",
          token: token || undefined,
        }
      );

      if (res?.success) {
        setSubCategoriesState((prev) => ({
          ...prev,
          [categoryId]: res.data?.data || [],
        }));
      } else {
        setSubCategoriesState((prev) => ({ ...prev, [categoryId]: [] }));
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    } finally {
      setSubCategoryLoading((prev) => ({ ...prev, [categoryId]: false }));
    }
  };

  const toggleCategory = (id: string) => {
    const isCurrentlyExpanded = expandedCategory === id;
    setExpandedCategory(isCurrentlyExpanded ? null : id);

    if (!isCurrentlyExpanded) {
      fetchSubCategories(id);
    }
  };

  const renderPickerGrid = () => (
    <View style={modalStyles.pickerGrid}>
      {categories.map((item) => {
        const categoryId = getCategoryId(item);
        return (
          <TouchableOpacity
            key={categoryId}
            style={modalStyles.pickerItem}
            activeOpacity={0.7}
            onPress={() => onCategorySelect(item)}
          >
            <View style={modalStyles.pickerIconWrapper}>
              <Image
                source={getImageSource(item.image)}
                style={modalStyles.pickerIcon}
              />
            </View>
            <Text style={modalStyles.pickerLabel} numberOfLines={2}>
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderFilterList = () => (
    <View style={modalStyles.categoriesList}>
      {categories.map((item) => {
        const categoryId = getCategoryId(item);
        const isExpanded = expandedCategory === categoryId;

        return (
          <View key={categoryId} style={modalStyles.categoryWrapper}>
            <View style={modalStyles.categoryRowContainer}>
              <TouchableOpacity
                style={modalStyles.categoryLeftTouchable}
                onPress={() => onCategorySelect(item)}
              >
                <Image
                  source={getImageSource(item.image)}
                  style={modalStyles.categoryRowImage}
                />
                <Text style={modalStyles.categoryRowText}>{item.name}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={modalStyles.plusIconContainer}
                onPress={() => toggleCategory(categoryId)}
              >
                <Ionicons
                  name={isExpanded ? "remove" : "add"}
                  size={14}
                  color="#6E533F"
                />
              </TouchableOpacity>
            </View>

            {isExpanded && (
              <View style={modalStyles.subCategoryContainer}>
                {subCategoryLoading[categoryId] ? (
                  <View style={modalStyles.loadingContainer}>
                    <ActivityIndicator size="small" color="#6C63FF" />
                    <Text style={modalStyles.loadingText}>Loading...</Text>
                  </View>
                ) : (
                  <>
                    {(subCategoriesState[categoryId] || []).map((sub: any) => (
                      <TouchableOpacity
                        key={sub.id || sub._id}
                        style={modalStyles.subCategoryItem}
                        onPress={() => {
                          onClose();
                          navigation.navigate("ListView", {
                            subcategory: sub,
                            category: item,
                            parentCategory: item,
                            subcategories: subCategoriesState[categoryId] || [],
                          });
                        }}
                      >
                        <View style={modalStyles.subCategoryImg}>
                          <Image
                            source={getImageSource(sub.image)}
                            style={modalStyles.subCategoryIcon}
                          />
                        </View>
                        <Text
                          style={modalStyles.subCategoryText}
                          numberOfLines={2}
                        >
                          {sub.name}
                        </Text>
                      </TouchableOpacity>
                    ))}

                    {(subCategoriesState[categoryId] || []).length > 0 && (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={modalStyles.subCategoryItem}
                        onPress={() => handleViewMore(item)}
                      >
                        <View style={modalStyles.subCategoryImgBottom}>
                          <Feather
                            name="arrow-down"
                            size={wp("5%")}
                            color="#6C63FF"
                          />
                        </View>
                        <Text style={modalStyles.subCategoryText}>View All</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );

  if (!visible && !viewMoreVisible) {
    return null;
  }

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
        statusBarTranslucent
      >
        <View style={modalStyles.modalOverlay}>
          <TouchableOpacity
            style={modalStyles.backdropTouchable}
            onPress={handleBackdropPress}
            activeOpacity={1}
          />

          <View style={modalStyles.sheetWrapper}>
            <View style={modalStyles.closeButtonRow}>
              <TouchableOpacity
                onPress={onClose}
                style={modalStyles.closeButton}
                activeOpacity={0.8}
              >
                <Ionicons name="close" size={22} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={modalStyles.container}>
              <View style={modalStyles.recentHeader}>
                <Text style={modalStyles.headerTitle}>
                  {pickerOnly ? "Browse Categories" : "Categories"}
                </Text>
              </View>

              <ScrollView
                style={modalStyles.scrollContainer}
                contentContainerStyle={{ paddingBottom: hp(5) }}
                showsVerticalScrollIndicator={false}
                bounces={false}
                nestedScrollEnabled
              >
                <View style={[modalStyles.section, { marginTop: 0 }]}>
                  {pickerOnly ? renderPickerGrid() : renderFilterList()}
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>

      {viewMoreVisible && (
        <SubCategoryModal
          visible={viewMoreVisible}
          onClose={() => setViewMoreVisible(false)}
          categoryId={selectedId}
          type="ListView"
        />
      )}
    </>
  );
};

const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  backdropTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetWrapper: {
    height: MODAL_HEIGHT + hp(5),
    justifyContent: "flex-end",
    zIndex: 2,
  },
  closeButtonRow: {
    alignItems: "flex-end",
    paddingRight: wp(4),
    marginBottom: hp(1.2),
    zIndex: 3,
  },
  closeButton: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(5),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: MODAL_HEIGHT,
    width: "100%",
    overflow: "hidden",
  },
  scrollContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: wp(5),
    fontFamily: "Poppins-Bold",
    color: "#000",
  },
  section: {
    marginVertical: hp(1),
  },
  categoriesList: {
    paddingHorizontal: wp(4),
  },
  pickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: wp(3),
    justifyContent: "flex-start",
  },
  pickerItem: {
    width: "25%",
    alignItems: "center",
    marginBottom: hp(3),
    paddingHorizontal: 4,
  },
  pickerIconWrapper: {
    width: wp(15),
    height: wp(15),
    borderColor: "#E0E0E0",
    borderWidth: 1,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  pickerIcon: {
    width: "60%",
    height: "60%",
    resizeMode: "contain",
  },
  pickerLabel: {
    fontSize: wp(3),
    fontFamily: "Poppins-Medium",
    textAlign: "center",
    color: "#333",
  },
  categoryWrapper: {
    marginBottom: hp(1),
    paddingBottom: hp(1),
  },
  categoryRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryLeftTouchable: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingVertical: hp(1),
  },
  categoryRowImage: {
    width: wp(10),
    height: wp(10),
    resizeMode: "contain",
    marginRight: wp(4),
  },
  categoryRowText: {
    fontSize: wp(4),
    color: "#000",
    fontWeight: "500",
    marginRight: wp(2),
  },
  plusIconContainer: {
    width: wp(6),
    height: wp(6),
    borderRadius: wp(3),
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  subCategoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: hp("1%"),
    paddingLeft: wp(2),
  },
  subCategoryItem: {
    width: "25%",
    alignItems: "center",
    marginVertical: hp("1%"),
    paddingHorizontal: 2,
  },
  subCategoryIcon: {
    width: wp("10%"),
    height: wp("10%"),
    resizeMode: "contain",
    marginBottom: hp("0.5%"),
  },
  subCategoryText: {
    fontSize: wp("2.6%"),
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    color: "#333",
  },
  subCategoryImg: {
    borderColor: "transparent",
    borderWidth: 0,
    borderRadius: 10,
    marginBottom: 5,
    padding: 5,
  },
  subCategoryImgBottom: {
    backgroundColor: "#fff",
    borderColor: "#E0E0E0",
    borderWidth: 1,
    width: wp("12%"),
    height: wp("12%"),
    borderRadius: wp("6%"),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  loadingContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("2%"),
  },
  loadingText: {
    marginLeft: wp("2%"),
    fontSize: wp("3%"),
    color: "#6C63FF",
    fontFamily: "Poppins-Regular",
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp(4),
    paddingTop: hp(2),
    paddingBottom: hp(1),
  },
});

export default CategoryModal;
