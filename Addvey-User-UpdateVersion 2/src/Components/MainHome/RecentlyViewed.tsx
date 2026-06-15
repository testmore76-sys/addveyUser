import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  DeviceEventEmitter,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Feather } from "@expo/vector-icons";
import RecentCard from "./RecentCard";
import RecentCardSecond from "./RecentCardSecond";
import { useNavigation } from "@react-navigation/native";
import {
  getApi,
  handleFavorite,
  handleUnFavorite,
} from "../../api/getApi/getApi";
import { EndPoints } from "../../services/EndPoints";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildImageSource } from "../../utils/imageFallback";
import { VIEW_HISTORY_UPDATED } from "../../utils/viewHistoryEvents";

type RecentViewedProps = {
  refreshKey?: number;
};

const normalizeId = (id: unknown) =>
  id === null || id === undefined ? "" : String(id);

const getTabDisplayLabel = (count: number, label: string) => {
  const trimmed = label.trim();
  const countPrefix = `${count} `;

  if (trimmed.startsWith(countPrefix) || trimmed === String(count)) {
    return trimmed;
  }

  if (count > 0 && new RegExp(`^${count}\\b`).test(trimmed)) {
    return trimmed;
  }

  return `${count} ${trimmed}`;
};

const RecentViewedScreen: React.FC<RecentViewedProps> = ({ refreshKey = 0 }) => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [tabs, setTabs] = useState<any[]>([]);
  const [hasFetched, setHasFetched] = useState(false);

  const applyTabFilter = useCallback((products: any[], tabId: string) => {
    if (!tabId) {
      setFilteredData(products);
      return;
    }

    const filtered = products.filter(
      (item) => normalizeId(item.superSubCategoryId) === normalizeId(tabId)
    );
    setFilteredData(filtered.length > 0 ? filtered : products);
  }, []);

  const generateTabs = useCallback((products: any[]) => {
    if (!products?.length) {
      setTabs([]);
      setActiveTab("");
      setFilteredData([]);
      return [];
    }

    const categoryCounts: Record<
      string,
      { id: string; name: string; count: number; image?: string }
    > = {};

    products.forEach((item) => {
      const categoryId = normalizeId(
        item.superSubCategoryId || item.product?.supersubcategory?.id
      );
      if (!categoryId) return;

      const categoryName =
        item.superSubCategoryName ||
        item.product?.supersubcategory?.name ||
        "Unknown";
      const image = item.image || item.product?.supersubcategory?.image;

      if (categoryCounts[categoryId]) {
        categoryCounts[categoryId].count += 1;
      } else {
        categoryCounts[categoryId] = {
          id: categoryId,
          name: categoryName,
          count: 1,
          image,
        };
      }
    });

    return Object.values(categoryCounts)
      .sort((a, b) => b.count - a.count)
      .map((category) => ({
        id: category.id,
        label: category.name,
        count: category.count,
        image: category.image,
      }));
  }, []);

  const fetchRecentViews = useCallback(async () => {
    const token = await AsyncStorage.getItem("authToken");
    if (!token) {
      setHasFetched(true);
      return;
    }

    const response = await getApi(
      EndPoints.getViewHistory,
      setLoading,
      token,
      true
    );

    const dataArray = response?.data?.data || [];

    const formatted = dataArray.map((item: any) => ({
      ...(item.product || item),
      id: item.product?.id || item.id,
      superSubCategoryId: normalizeId(
        item.superSubCategoryId || item.product?.supersubcategory?.id
      ),
      superSubCategoryName: item.product?.supersubcategory?.name,
      image: item.product?.supersubcategory?.image,
      parentCategoryName: item.product?.supersubcategory?.parent?.name,
    }));

    setData(formatted);

    const generatedTabs = generateTabs(formatted);
    setTabs(generatedTabs);

    // Select the most recently viewed category (API returns newest first).
    const latestCategoryId =
      formatted[0]?.superSubCategoryId || generatedTabs[0]?.id || "";
    setActiveTab(latestCategoryId);
    applyTabFilter(formatted, latestCategoryId);
    setHasFetched(true);
  }, [applyTabFilter, generateTabs]);

  useEffect(() => {
    fetchRecentViews();
  }, [refreshKey, fetchRecentViews]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const subscription = DeviceEventEmitter.addListener(
      VIEW_HISTORY_UPDATED,
      () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(fetchRecentViews, 400);
      }
    );
    return () => {
      if (timer) clearTimeout(timer);
      subscription.remove();
    };
  }, [fetchRecentViews]);

  // Get appropriate icon based on category name
  // const getCategoryIcon = (categoryName) => {
  //     const iconMap = {
  //         'Motorcycles': require("../../../assets/images/bike.png"),
  //         'Scooter': require("../../../assets/images/scooter.png"),
  //         'Cars': require("../../../assets/images/cars.png"),
  //         'Apartments': require("../../../assets/images/apart.png"),
  //         'Crops': require("../../../assets/images/crop.png"),
  //         'Dogs': require("../../../assets/images/dog.png"),
  //         'Bikes': require("../../../assets/images/bike.png"),
  //         'Mobile': require("../../../assets/images/mobile.png"),
  //         'Laptop': require("../../../assets/images/laptop.png"),
  //         // Add more mappings as needed
  //     };

  //     return iconMap[categoryName] || require("../../../assets/images/default.png");
  // };

  useEffect(() => {
    if (data.length > 0 && activeTab) {
      applyTabFilter(data, activeTab);
    }
  }, [activeTab, data, applyTabFilter]);

  // Add "All" tab to show all products
  const allTabs = [
    // {
    //     id: 'all',
    //     label: 'All',
    //     count: data.length,
    //     // icon: require("../../../assets/images/all.png")
    // },
    ...tabs,
  ];

  const handleFavoritePress = async (item) => {
    const wasFavorite = item?.isFavorite;
    console.log(wasFavorite, 'wasFavorite');

    // Optimistic UI update - update both data and filteredData states
    const updateFavoriteStatus = (items) =>
      items.map((p) =>
        p.id === item.id ? { ...p, isFavorite: !wasFavorite } : p
      );

    // Update both states immediately for instant UI feedback
    setData(prev => updateFavoriteStatus(prev));
    setFilteredData(prev => updateFavoriteStatus(prev));

    try {
      let success = false;

      if (wasFavorite) {
        success = await handleUnFavorite([item.productId || item.id]);
      } else {
        success = await handleFavorite(item.id);
      }

      if (!success) {
        // Revert on failure
        const revertFavoriteStatus = (items) =>
          items.map((p) =>
            p.id === item.id ? { ...p, isFavorite: wasFavorite } : p
          );

        setData(prev => revertFavoriteStatus(prev));
        setFilteredData(prev => revertFavoriteStatus(prev));
      }

      // Optional: Refresh data from server to ensure consistency
      // if (success) {
      //   fetchRecentViews(); // Uncomment if you want to sync with server
      // }

    } catch (error) {
      console.error("Error updating favorite:", error);
      // Revert on error
      const revertFavoriteStatus = (items) =>
        items.map((p) =>
          p.id === item.id ? { ...p, isFavorite: wasFavorite } : p
        );

      setData(prev => revertFavoriteStatus(prev));
      setFilteredData(prev => revertFavoriteStatus(prev));
    }
  };

  if (hasFetched && !loading && data.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Recently viewed</Text>
        <TouchableOpacity
          style={styles.viewAllContainer}
          onPress={() => navigation.navigate("Favourite", { type: "viewed" })}
        >
          <Text style={styles.viewAllText}>View all</Text>
          <Feather
            name="arrow-right"
            size={13}
            color="#6C63FF"
            style={{ marginLeft: wp(1.5) }}
          />
        </TouchableOpacity>
      </View>

      {/* Tabs - Only show if we have data */}
      {allTabs.length > 0 && (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.tabsScrollContainer}
          contentContainerStyle={[
            styles.tabsMainContainer,
            allTabs.length <= 4 && styles.tabsMainContainerSpread,
          ]}
        >
          {allTabs.map((tab) => (
            <TouchableOpacity
              activeOpacity={1}
              key={String(tab.id)}
              style={[
                styles.tabWrapper,
                allTabs.length <= 4 && styles.tabWrapperSpread,
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <View style={styles.tabInner}>
                <Image
                  source={buildImageSource(tab?.image)}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab.id && styles.activeText,
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {getTabDisplayLabel(tab.count, tab.label)}
                </Text>
              </View>

              {activeTab === tab.id && (
                <View style={styles.activeIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Cards Section */}
      {filteredData && filteredData.length > 0 ? (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.cardsScrollContainer}
          contentContainerStyle={styles.cardsScrollContent}
        >
          {filteredData.map((item) => (
            <RecentCard
              key={String(item.id)}
              item={item}
              onFavoritePress={handleFavoritePress}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>
            {data.length > 0 ? "No items in this category" : "No items"}
          </Text>
        </View>
      )}
    </View>
  );
};

export default RecentViewedScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp(3),
    paddingTop: hp(1),
  },
  headerTitle: {
    fontSize: wp(4.5),
    color: "#000",
    fontFamily: "Poppins-Medium",
  },
  viewAllContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewAllText: {
    fontSize: wp(3),
    color: "#6C63FF",
    fontFamily: "Poppins-Bold",
    marginTop: hp(0.2),
  },
  tabsScrollContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#D9D9D9",
    height: hp(12),
    flexGrow: 0,
  },
  tabsMainContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingRight: wp(2),
    minHeight: hp(12),
  },
  tabsMainContainerSpread: {
    flexGrow: 1,
    justifyContent: "space-between",
    width: "100%",
    paddingRight: 0,
  },
  cardsScrollContainer: {
    marginTop: hp(2),
    flexGrow: 0,
  },
  cardsScrollContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingBottom: 5,
    paddingRight: wp(2),
  },
  tabWrapper: {
    alignItems: "center",
    minWidth: wp(22),
    position: "relative",
    paddingBottom: hp(1),
    marginRight: wp(3),
  },
  tabWrapperSpread: {
    flex: 1,
    minWidth: 0,
    marginRight: 0,
  },
  tabInner: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: wp(1),
  },
  tabIcon: {
    width: wp(10),
    height: wp(10),
    resizeMode: "contain",
    marginBottom: hp(0.4),
  },
  tabText: {
    fontSize: wp(2.6),
    color: "#888",
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    width: "100%",
  },
  activeText: {
    color: "#000",
    fontFamily: "Poppins-Bold",
    fontWeight: "700",
  },
  activeIndicator: {
    position: "absolute",
    bottom: -1,
    alignSelf: "center",
    width: "90%",
    height: 4,
    backgroundColor: "#6C63FF",
    borderTopLeftRadius: wp(2),
    borderTopRightRadius: wp(2),
  },
  noDataContainer: {
    width: wp(80),
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(4),
  },
  noDataText: {
    fontSize: wp(3.5),
    color: "#888",
    textAlign: "center",
    fontFamily: "Poppins-Medium",
  },
});
