import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

interface FilterModalProps {
  visible?: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Partial<FilterState>) => void;
  onClearAll?: () => void;
  initialFilters?: FilterState;
  activeParentCategory?: { id?: string; name?: string };
  activeSubCategory?: { id?: string; _id?: string; name?: string; title?: string };
  siblingSubcategories?: Array<{
    id?: string;
    _id?: string;
    name?: string;
    title?: string;
  }>;
}

export interface FilterState {
  category: string[];
  vehicleType: string[];
  budget: { min: number; max: number };
  brands: string[];
  years: string[];
  transmission: string[];
  fuel: string[];
  others: string[];
  attributes: {
    [key: string]: string;
  };
  superSubCategory?: string;
  type?: string;
  languages?: string[];
  vendorId?: string;
}

// Dynamic filter configuration
const FILTER_CONFIG = {
  category: {
    title: "Category",
    key: "category",
    options: [
      "Vehicles",
      "Properties",
      "Mobiles",
      "Electronics",
      "Appliances",
      "Furniture",
      "Fashion",
      "Hobbies & More",
      "Farming",
      "Pets",
    ],
    urlBuilder: (values: string[]) => values.join(","),
  },
  vehicleType: {
    title: "List Type",
    key: "type",
    options: ['sell', 'rent', 'lease', 'wanted'],
    urlBuilder: (values: string[]) => values.join(","),
  },
  budget: {
    title: "By Budget",
    key: "price",
    isRange: true,
  },
};

const FilterModal: React.FC<FilterModalProps> = ({
  visible = true,
  onClose,
  onApplyFilters,
  onClearAll,
  initialFilters,
  activeParentCategory,
  activeSubCategory,
  siblingSubcategories = [],
}) => {
  const [selected, setSelected] = useState<{ [key: string]: boolean }>({});
  const [budgetRange, setBudgetRange] = useState({ min: 0, max: 30 });
  const wasVisibleRef = useRef(false);

  const isContextMode = siblingSubcategories.length > 0;

  const subCategoryOptions = useMemo(
    () =>
      siblingSubcategories
        .map((item) => item.name || item.title)
        .filter(Boolean) as string[],
    [siblingSubcategories]
  );

  const subCategoryIdByName = useMemo(() => {
    const map: Record<string, string> = {};
    siblingSubcategories.forEach((item) => {
      const name = item.name || item.title;
      const id = item.id || item._id;
      if (name && id) {
        map[name] = id;
      }
    });
    return map;
  }, [siblingSubcategories]);

  const activeSubCategoryName =
    activeSubCategory?.name || activeSubCategory?.title || "";

  const categorySectionTitle = isContextMode
    ? `Select ${activeParentCategory?.name || "Category"} Type`
    : "Select Category";

  const categoryOptions = isContextMode
    ? subCategoryOptions
    : FILTER_CONFIG.category.options;

  // Sync local state only when modal opens (not on every parent re-render)
  useEffect(() => {
    const justOpened = visible && !wasVisibleRef.current;
    wasVisibleRef.current = visible;

    if (!justOpened) return;

    const newSelected: { [key: string]: boolean } = {};

    if (initialFilters?.vehicleType) {
      initialFilters.vehicleType.forEach((value) => {
        newSelected[value] = true;
      });
    }

    if (isContextMode) {
      if (initialFilters?.superSubCategory) {
        const matchedName = subCategoryOptions.find(
          (name) => subCategoryIdByName[name] === initialFilters.superSubCategory
        );
        if (matchedName) {
          newSelected[matchedName] = true;
        }
      }
    } else if (initialFilters?.category) {
      initialFilters.category.forEach((value) => {
        newSelected[value] = true;
      });
    }

    setSelected(newSelected);
    setBudgetRange(initialFilters?.budget || { min: 0, max: 30 });
  }, [
    visible,
    initialFilters,
    isContextMode,
    subCategoryOptions,
    subCategoryIdByName,
  ]);

  const getSelectedSubCategoryId = () => {
    const selectedName = subCategoryOptions.find((name) => selected[name]);
    if (selectedName) {
      return subCategoryIdByName[selectedName];
    }
    return activeSubCategory?.id || activeSubCategory?._id;
  };

  const getFilterData = () => {
    const selectedTypes = FILTER_CONFIG.vehicleType.options.filter(
      (opt) => selected[opt]
    );

    if (isContextMode) {
      const superSubCategoryId = getSelectedSubCategoryId();
      return {
        category: [],
        listType: selectedTypes,
        budget: budgetRange,
        superSubCategory: superSubCategoryId,
        queryUrl: buildFilterUrl(superSubCategoryId),
      };
    }

    const selectedCategories = FILTER_CONFIG.category.options.filter(
      (opt) => selected[opt]
    );

    return {
      category: selectedCategories,
      listType: selectedTypes,
      budget: budgetRange,
      queryUrl: buildFilterUrl(),
    };
  };

  const toggleSelection = (key: string) => {
    setSelected((prev) => {
      let updated: { [key: string]: boolean };

      if (isContextMode && subCategoryOptions.includes(key)) {
        const wasSelected = prev[key];
        updated = { ...prev };
        subCategoryOptions.forEach((opt) => {
          updated[opt] = false;
        });
        updated[key] = !wasSelected;
      } else {
        updated = { ...prev, [key]: !prev[key] };
      }

      return updated;
    });
  };

  const handleClearAll = () => {
    setSelected({});
    setBudgetRange({ min: 0, max: 30 });
    onClearAll?.();
  };

  const buildFilterUrl = (superSubCategoryId?: string): string => {
    const params: string[] = [];

    if (isContextMode && superSubCategoryId) {
      params.push(`superSubCategory=${encodeURIComponent(superSubCategoryId)}`);
    } else {
      Object.entries(FILTER_CONFIG).forEach(([category, config]) => {
        const hasOptions = "options" in config;
        if (hasOptions) {
          const listConfig = config as {
            key: string;
            options: string[];
            urlBuilder: (val: string[]) => string;
          };
          const selectedValues = listConfig.options.filter((opt) => selected[opt]);
          if (selectedValues.length > 0 && listConfig.urlBuilder) {
            const paramValue = listConfig.urlBuilder(selectedValues);
            params.push(`${listConfig.key}=${encodeURIComponent(paramValue)}`);
          }
        }
      });
    }

    const selectedTypes = FILTER_CONFIG.vehicleType.options.filter(
      (opt) => selected[opt]
    );
    if (selectedTypes.length > 0) {
      params.push(`type=${encodeURIComponent(selectedTypes.join(","))}`);
    }

    if (budgetRange.min > 0 || budgetRange.max < 30) {
      params.push(`minPrice=${budgetRange.min * 1000}`);
      params.push(`maxPrice=${budgetRange.max * 100000}`);
    }

    return params.length > 0 ? `?${params.join("&")}` : "";
  };

  const handleApplyFilters = () => {
    const filterData = getFilterData();

    const newFilters: Partial<FilterState> = {
      category: filterData.category,
      vehicleType: filterData.listType,
      budget: filterData.budget,
    };

    if (isContextMode && filterData.superSubCategory) {
      newFilters.superSubCategory = filterData.superSubCategory;
    }

    onApplyFilters(newFilters);
  };

  const getSelectedCount = (): number => {
    let count = Object.values(selected).filter(Boolean).length;
    if (budgetRange.min > 0 || budgetRange.max < 30) count++;
    return count;
  };

  const renderOption = (
    title: string,
    options: string[],
    hideTitle?: boolean
  ) => (
    <View style={styles.section}>
      {!hideTitle && <Text style={styles.sectionTitle}>{title}</Text>}
      <View style={styles.optionsRow}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[styles.optionBox, selected[opt] && styles.optionBoxActive]}
            onPress={() => toggleSelection(opt)}
          >
            <View style={styles.optionContent}>
              <Text
                style={[
                  styles.optionText,
                  selected[opt] && styles.optionTextActive,
                ]}
              >
                {opt}
              </Text>
              {selected[opt] && (
                <Ionicons
                  name="close"
                  size={wp("3.5%")}
                  color="#FF0303"
                  style={{ marginLeft: wp("1.5%") }}
                />
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderBudgetSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>By Budget</Text>

      <View style={styles.budgetSliderContainer}>
        <Text style={styles.budgetLabel}>
          Budget Range: ₹ {budgetRange.min}K - ₹ {budgetRange.max}L
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={30}
          step={1}
          minimumTrackTintColor="#4A46FE"
          maximumTrackTintColor="#ddd"
          thumbTintColor="#4A46FE"
          value={budgetRange.max}
          onValueChange={(value) =>
            setBudgetRange((prev) => {
              const updated = { ...prev, max: value };
              console.log("Filter budget changed:", updated);
              return updated;
            })
          }
        />
      </View>

      <View style={styles.budgetRow}>
        <Text style={styles.budgetText}>₹ {budgetRange.min}K</Text>
        <Text style={styles.budgetText}>₹ {budgetRange.max}L</Text>
      </View>
    </View>
  );

  // Get selected filters for display
  const getSelectedFilters = () => {
    const selectedFilters = [];

    const selectedCategoryValues = categoryOptions.filter((opt) => selected[opt]);
    if (selectedCategoryValues.length > 0) {
      selectedFilters.push({
        category: categorySectionTitle,
        values: selectedCategoryValues,
      });
    }

    const selectedTypes = FILTER_CONFIG.vehicleType.options.filter(
      (opt) => selected[opt]
    );
    if (selectedTypes.length > 0) {
      selectedFilters.push({
        category: "List Type",
        values: selectedTypes,
      });
    }

    if (budgetRange.min > 0 || budgetRange.max < 30) {
      selectedFilters.push({
        category: "Budget",
        values: [`₹ ${budgetRange.min}K - ₹ ${budgetRange.max}L`]
      });
    }

    return selectedFilters;
  };

  const selectedFilters = getSelectedFilters();

  return (
    <View style={styles.modalContainer}>
      {/* Close Icon Outside */}
      <TouchableOpacity style={styles.outsideCloseIcon} onPress={onClose}>
        <Ionicons name="close" size={wp("6%")} color="#000" />
      </TouchableOpacity>

      {/* Modal Content */}
      <View style={styles.modalContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Filter</Text>
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Selected Filters Summary */}
        {selectedFilters.length > 0 && (
          <View style={styles.selectedFiltersContainer}>
            <Text style={styles.selectedFiltersTitle}>Selected Filters:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.selectedFiltersRow}>
                {selectedFilters.map((filterGroup, index) =>
                  filterGroup.values.map((value, valueIndex) => (
                    <View key={`${index}-${valueIndex}`} style={styles.selectedFilterChip}>
                      <Text style={styles.selectedFilterText}>{value}</Text>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        )}

        <ScrollView showsVerticalScrollIndicator={false}>
        {renderOption(categorySectionTitle, categoryOptions)}
        {renderOption("List Type", FILTER_CONFIG.vehicleType.options)}
        {renderBudgetSection()}
                              
         

          {/* Results Button */}
          <TouchableOpacity
            style={styles.resultsButton}
            onPress={handleApplyFilters}
          >
            <Text style={styles.resultsText}>
              {getSelectedCount() > 0
                ? `Apply ${getSelectedCount()} Filter${getSelectedCount() > 1 ? 's' : ''}`
                : "Show All Results"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  outsideCloseIcon: {
    alignSelf: 'flex-end',
    zIndex: 10,
    backgroundColor: "#fff",
    borderRadius: wp(10),
    padding: 5,
    marginRight: 10,
    marginBottom: 10
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: wp("5%"),
    borderTopRightRadius: wp("5%"),
    maxHeight: hp("85%"),
    paddingHorizontal: wp("5%"),
    paddingTop: hp("2%"),
    paddingBottom: hp("3%"),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp("1.5%"),
  },
  title: {
    fontSize: wp("4%"),
    color: "#000",
    fontFamily: "Poppins-Medium",
  },
  clearText: {
    fontSize: wp("3.5%"),
    color: "#FF0303CC",
    fontFamily: "Poppins-Medium",
  },
  selectedFiltersContainer: {
    backgroundColor: "#f8f8f8",
    padding: wp("3%"),
    borderRadius: wp("2%"),
    marginBottom: hp("2%"),
  },
  selectedFiltersTitle: {
    fontSize: wp("3.2%"),
    color: "#666",
    fontFamily: "Poppins-Medium",
    marginBottom: hp("1%"),
  },
  selectedFiltersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: wp("2%"),
  },
  selectedFilterChip: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: wp("3%"),
    paddingVertical: hp("0.5%"),
    borderRadius: wp("2%"),
  },
  selectedFilterText: {
    color: "#fff",
    fontSize: wp("2.8%"),
    fontFamily: "Poppins-Medium",
  },
  section: {
    marginTop: hp("2%"),
  },
  sectionTitle: {
    fontSize: wp("4%"),
    fontFamily: "Poppins-Medium",
    color: "#000",
    marginTop: hp(1),
    marginBottom: hp(1),
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: wp("2%"),
  },
  optionBox: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: wp("3%"),
    paddingVertical: hp("0.5%"),
    paddingHorizontal: wp("3%"),
    backgroundColor: "#fff",
    marginBottom: wp("1%"),
  },
  optionBoxActive: {
    borderColor: "#4A46FE",
    backgroundColor: "#f0f0ff",
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    fontSize: wp("2.8%"),
    color: "#555",
    fontFamily: "Poppins-Medium",
    marginTop: hp(0.4),
  },
  optionTextActive: {
    color: "#4A46FE",
    fontWeight: "600",
  },
  budgetSliderContainer: {
    marginBottom: hp("1%"),
  },
  budgetLabel: {
    fontSize: wp("3.5%"),
    color: "#000",
    fontFamily: "Poppins-Medium",
    marginBottom: hp("0.5%"),
    textAlign: "center",
  },
  slider: {
    width: "100%",
    height: hp("4%"),
  },
  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: hp("0.5%"),
  },
  budgetText: {
    fontSize: wp("3.8%"),
    color: "#000",
    fontFamily: "Poppins-Medium",
  },
  resultsButton: {
    backgroundColor: "#6C63FF",
    borderRadius: wp("5%"),
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("1.5%"),
    marginTop: hp("3%"),
  },
  resultsText: {
    fontSize: wp("3.5%"),
    color: "#fff",
    fontWeight: "600",
    fontFamily: "Poppins-Medium",
  },
});

export default FilterModal;
