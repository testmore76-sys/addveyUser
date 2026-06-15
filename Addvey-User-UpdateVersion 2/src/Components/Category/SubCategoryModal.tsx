// import React from "react";
// import {
//     View,
//     Text,
//     TouchableOpacity,
//     ScrollView,
//     StyleSheet,
//     Image,
//     Modal,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {
//     widthPercentageToDP as wp,
//     heightPercentageToDP as hp,
// } from "react-native-responsive-screen";
// import { IMAGE_BASE_URL } from "../../api/authApi/BaseUrl";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { getApi } from "../../api/getApi/getApi";
// import { EndPoints } from "../../services/EndPoints";

// interface SubCategoryModalProps {
//     visible: boolean;
//     onClose: () => void;
//     category: any;
//     subCategories: any[];
//     navigation: any;
// }

// const SubCategoryModal: React.FC<SubCategoryModalProps> = ({
//     visible,
//     onClose,
//     category,
//     subCategories,
//     navigation,
// }) => {
//     const getImageSource = (icon: string | any) => {
//         if (typeof icon === "string") {
//             const imageUrl = icon.startsWith("http")
//                 ? icon
//                 : `${IMAGE_BASE_URL}${icon}`;
//             return { uri: imageUrl };
//         }
//         return icon;
//     };

// //     const fetchSuperSubCategories = async (id) => {
// //     try {
// //       const token = await AsyncStorage.getItem("authToken");
// //       const res = await getApi(
// //         `${EndPoints?.getSuperSubCategories}${id ? id : selectedSubTab?.id}`,
// //         setLoading,
// //         token
// //       );

// //       if (res?.success) {
// //         setSuperSubCategory(res?.data?.data);
// //       } else {
// //         console.warn("⚠️ Failed to fetch super sub-categories:", res.message);
// //       }
// //     } catch (err) {
// //       console.error("Error fetching super sub-categories:", err);
// //     }
// //   };

//     return (
//         <Modal
//             visible={visible}
//             animationType="slide"
//             transparent={true}
//             onRequestClose={onClose}
//         >
//             <View style={styles.backdrop}>
//                 <TouchableOpacity style={styles.backdropTouchable} onPress={onClose} activeOpacity={1} />
//                 <View style={styles.container}>
//                     {/* Header */}
//                     <View style={styles.header}>
//                         <Text style={styles.headerTitle}>
//                             {category?.name || "Subcategories"}
//                         </Text>
//                         <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//                             <Ionicons name="close" size={wp(6)} color="#000" />
//                         </TouchableOpacity>
//                     </View>

//                     {/* Content */}
//                     <ScrollView
//                         showsVerticalScrollIndicator={false}
//                         contentContainerStyle={styles.scrollContent}
//                     >
//                         <View style={styles.gridContainer}>
//                             {subCategories.map((sub: any) => (
//                                 <TouchableOpacity
//                                     key={sub.id || sub._id}
//                                     style={styles.subCategoryItem}
//                                     onPress={() => {
//                                         onClose();
//                                         navigation.navigate("ListView", {
//                                             subcategory: sub,
//                                             category: category,
//                                             parentCategory: category,
//                                         });
//                                     }}
//                                 >
//                                     <View style={styles.subCategoryImg}>
//                                         <Image
//                                             source={getImageSource(sub.image)}
//                                             style={styles.subCategoryIcon}
//                                         />
//                                     </View>
//                                     <Text style={styles.subCategoryText} numberOfLines={2}>
//                                         {sub.name}
//                                     </Text>
//                                 </TouchableOpacity>
//                             ))}
//                         </View>
//                     </ScrollView>
//                 </View>
//             </View>
//         </Modal>
//     );
// };

// const styles = StyleSheet.create({
//     backdrop: {
//         flex: 1,
//         backgroundColor: "rgba(0,0,0,0.5)",
//         justifyContent: "flex-end",
//     },
//     backdropTouchable: {
//         flex: 1,
//     },
//     container: {
//         backgroundColor: "#fff",
//         borderTopLeftRadius: wp(5),
//         borderTopRightRadius: wp(5),
//         height: hp(60),
//         width: "100%",
//     },
//     header: {
//         flexDirection: "row",
//         justifyContent: "space-between",
//         alignItems: "center",
//         paddingHorizontal: wp(4),
//         paddingVertical: hp(2),
//         borderBottomWidth: 1,
//         borderBottomColor: "#f0f0f0",
//     },
//     headerTitle: {
//         fontSize: wp(4.5),
//         fontWeight: "600",
//         color: "#000",
//         fontFamily: "Poppins-Medium",
//     },
//     closeButton: {
//         padding: wp(1),
//         position: "absolute",
//         right: wp(4),
//         top: -40,
//         backgroundColor:"white",
//         borderRadius:40
//     },
//     scrollContent: {
//         padding: wp(4),
//         paddingBottom: hp(5),
//     },
//     gridContainer: {
//         flexDirection: "row",
//         flexWrap: "wrap",
//         justifyContent: "flex-start",
//     },
//     subCategoryItem: {
//         width: "25%",
//         alignItems: "center",
//         marginBottom: hp(2),
//         paddingHorizontal: 2,
//     },
//     subCategoryImg: {
//         borderColor: "#eee",
//         borderWidth: 1,
//         borderRadius: 12,
//         marginBottom: 8,
//         padding: 8,
//         backgroundColor: "#fff",
//     },
//     subCategoryIcon: {
//         width: wp(10),
//         height: wp(10),
//         resizeMode: "contain",
//     },
//     subCategoryText: {
//         fontSize: wp(2.8),
//         textAlign: "center",
//         color: "#333",
//         fontFamily: "Poppins-Regular",
//     },
// });

// export default SubCategoryModal;


import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  Dimensions
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import LoadingModal from "../../Components/Loader";
import { EndPoints } from "../../services/EndPoints";
import useQueryApi from "../../services/queries/useQueryApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Base_URL } from "../../services/mutations";
import { Ionicons } from "@expo/vector-icons";

interface SubCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  categoryId?: string;
  type?: string;
  categoryData?: any; // Optional: If you want to pass data directly
}

const SubCategoryModal: React.FC<SubCategoryModalProps> = ({
  visible,
  onClose,
  categoryId,
  type,
  categoryData
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

  const navigation = useNavigation<any>();

  const getToken = useCallback(async () => {
    try {
      const userToken = await AsyncStorage.getItem("authToken");
      setToken(userToken || "");
      setReady(true);
    } catch (error) {
      console.error("Error getting token:", error);
      setToken("");
      setReady(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!token) {
        getToken();
      }
    }, [getToken, token])
  );

  const validId = categoryId && categoryId !== "undefined" && categoryId !== "null";
  const apiUrl = validId ? `${EndPoints.getSubCategories}${categoryId}&getAllSuperSubCategories=true` : "";
  const queryEnabled = ready && !!token && !!validId;

  const {
    data: subcategoryData,
    isLoading: isSubLoading,
    isError: isSubError,
    refetch: refetchSubcategories,
  } = useQueryApi(
    ["getSubcategoryDetails", categoryId, token],
    apiUrl,
    token || "",
    {},
    queryEnabled,
    false,
    { lang: "en" }
  );

  // Use passed data or fetched data
  const dataToUse = categoryData || subcategoryData?.data?.data;
  const parentCategory = dataToUse?.[0]?.parentCategory;

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleItemPress = (item: any, subCategory: any) => {
    onClose(); // Close modal first

    if (type === "Map") {
      navigation.navigate("MainMap", {
        item: item,
        category: subCategory?.parentCategory,
        subCategory: subCategory,
        superSubCategory: subCategory?.superSubCategories
      });
    } else {
      navigation.navigate("ListView", {
        subcategory: subCategory,
        category: subCategory?.parentCategory,
        parentCategory: subCategory?.parentCategory,
        subcategories: dataToUse,
      });
    }
  };

  const renderSubCategorySection = (subCategory: any) => {
    const isExpanded = expandedSections[subCategory.id] ?? true;
    const items = subCategory.superSubCategories || [];
    if (items.length === 0) return null;

    const visibleItems = isExpanded ? items : items.slice(0, 8);

    return (
      <View key={subCategory.id} style={styles.sectionCard}>
        <View style={styles.sectionCardHeader}>
          <Image
            source={{ uri: Base_URL + subCategory?.image }}
            style={styles.sectionCardIcon}
            resizeMode="contain"
          />
          <Text style={styles.sectionCardTitle}>{subCategory.name}</Text>
        </View>

        <View style={styles.gridContainer}>
          {visibleItems.map((item: any, index: number) => (
            <TouchableOpacity
              key={index}
              style={styles.gridItem}
              onPress={() => handleItemPress(item, subCategory)}
            >
              <View style={styles.gridIconWrapper}>
                <Image
                  source={{ uri: Base_URL + item?.image }}
                  style={styles.gridImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.gridText} numberOfLines={2}>{item.name}</Text>
            </TouchableOpacity>
          ))}

          {/* View Less/More Button */}
          {items.length > 8 && (
            <TouchableOpacity
              onPress={() => toggleSection(subCategory.id)}
              style={styles.gridItem}
            >
              <View style={[styles.gridIconWrapper, styles.viewMoreWrapper]}>
                <Ionicons
                  name={isExpanded ? "arrow-up" : "arrow-down"}
                  size={20}
                  color="#6C63FF"
                />
              </View>
              <Text style={styles.gridText}>{isExpanded ? "View less" : "View more"}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.backdropTouchable}
          onPress={onClose}
          activeOpacity={1}
        />

        <View style={styles.sheetWrapper}>
          <View style={styles.closeButtonRow}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.8}>
              <Ionicons name="close" size={22} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              {isSubLoading && !categoryData && <LoadingModal />}

              {isSubError && !categoryData && (
                <View style={styles.centerContainer}>
                  <Text style={styles.errorText}>Error loading subcategories.</Text>
                  <TouchableOpacity onPress={() => refetchSubcategories()} style={styles.retryButton}>
                    <Text style={styles.retryText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              )}

              {dataToUse && dataToUse.length > 0 ? (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {parentCategory && (
                    <View style={styles.categoryHeader}>
                      <Image
                        source={
                          parentCategory?.image
                            ? { uri: Base_URL + parentCategory.image }
                            : require("../../../assets/images/car.png")
                        }
                        style={styles.categoryIcon}
                      />
                      <Text style={styles.categoryTitle}>{parentCategory.name}</Text>
                    </View>
                  )}

                  {dataToUse.map((subCategory: any) => renderSubCategorySection(subCategory))}
                </ScrollView>
              ) : (
                !isSubLoading && (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="folder-open-outline" size={60} color="#ccc" />
                    <Text style={styles.emptyText}>No subcategories found</Text>
                  </View>
                )
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default SubCategoryModal;

const MODAL_HEIGHT = Dimensions.get('window').height * 0.9;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetWrapper: {
    height: MODAL_HEIGHT + hp(5),
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  closeButtonRow: {
    alignItems: 'flex-end',
    paddingRight: wp('4%'),
    marginBottom: hp('1.2%'),
    zIndex: 3,
  },
  closeButton: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(5),
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  modalContainer: {
    height: MODAL_HEIGHT,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: wp('4%'),
  },

  // Content Styles
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
  },
  errorText: {
    fontSize: wp('4%'),
    fontFamily: "Poppins-Medium",
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontFamily: "Poppins-Medium",
    fontSize: wp('3.5%'),
  },

  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: hp('2%'),
    marginBottom: hp('2%'),
  },
  categoryIcon: {
    width: wp(10),
    height: wp(10),
    resizeMode: "contain",
  },
  categoryTitle: {
    fontSize: wp('5%'),
    marginLeft: 10,
    fontFamily: "Poppins-Bold",
    color: '#000',
  },

  scrollContent: {
    paddingBottom: hp('10%'),
  },

  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('2.5%'),
    marginBottom: hp('2.5%'),
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp('2%'),
  },
  sectionCardIcon: {
    width: wp(10),
    height: wp(10),
    marginRight: 8,
  },
  sectionCardTitle: {
    fontSize: wp('4.5%'),
    fontFamily: "Poppins-Bold",
    color: '#000',
  },

  // Grid Styles
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  gridItem: {
    width: '25%',
    marginBottom: hp('3%'),
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  gridIconWrapper: {
    width: wp('15%'),
    height: wp('15%'),
    borderColor: "#E0E0E0",
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  gridImage: {
    width: "60%",
    height: "60%",
  },
  gridText: {
    fontSize: wp('3%'),
    fontFamily: "Poppins-Medium",
    textAlign: 'center',
    color: "#333",
  },
  viewMoreWrapper: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 50,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
  },
  emptyText: {
    fontSize: wp('4%'),
    fontFamily: "Poppins-Medium",
    color: '#999',
    marginTop: 15,
  },
});