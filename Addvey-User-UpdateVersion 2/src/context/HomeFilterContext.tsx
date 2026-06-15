import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { FilterState } from "../Components/HomeType/FilterModal";

export const DEFAULT_FILTER_STATE: FilterState = {
    category: [],
    vehicleType: [],
    budget: { min: 0, max: 30 },
    brands: [],
    years: [],
    owners: [],
    transmission: [],
    fuel: [],
    kmDriven: [],
    others: [],
    attributes: {},
};

export const DEFAULT_FILTER_PARAMS = {
    category: "",
    listType: "",
    distance: "",
    recent: "",
    language: "",
    search: "",
    quickResponse: "",
};

interface FilterParams {
    category: string;
    listType: string;
    distance: string;
    recent: string;
    language: string;
    search: string;
    quickResponse: string;
}

interface HomeFilterContextType {
    selected: string | null;
    setSelected: (id: string | null) => void;
    showListTypeModal: boolean;
    setShowListTypeModal: (show: boolean) => void;
    showDistanceModal: boolean;
    setShowDistanceModal: (show: boolean) => void;
    showFilterModal: boolean;
    setShowFilterModal: (show: boolean) => void;
    showLanguageModal: boolean;
    setShowLanguageModal: (show: boolean) => void;
    filterParams: FilterParams;
    setFilterParams: React.Dispatch<React.SetStateAction<FilterParams>>;
    currentFilters: FilterState;
    setCurrentFilters: React.Dispatch<React.SetStateAction<FilterState>>;
    activeFilterCount: number;
    setActiveFilterCount: React.Dispatch<React.SetStateAction<number>>;
    showCategoryModal: boolean;
    setShowCategoryModal: (show: boolean) => void;
    resetAllFilters: () => void;
}

const HomeFilterContext = createContext<HomeFilterContextType | undefined>(
    undefined
);

export const HomeFilterProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [showListTypeModal, setShowListTypeModal] = useState(false);
    const [showDistanceModal, setShowDistanceModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showLanguageModal, setShowLanguageModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);

    const [filterParams, setFilterParams] = useState<FilterParams>(DEFAULT_FILTER_PARAMS);

    const [currentFilters, setCurrentFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);

    const [activeFilterCount, setActiveFilterCount] = useState(0);

    const resetAllFilters = useCallback(() => {
        setCurrentFilters(DEFAULT_FILTER_STATE);
        setFilterParams(DEFAULT_FILTER_PARAMS);
        setShowFilterModal(false);
        setActiveFilterCount(0);
        setSelected(null);
    }, []);

    return (
        <HomeFilterContext.Provider
            value={{
                selected,
                setSelected,
                showListTypeModal,
                setShowListTypeModal,
                showDistanceModal,
                setShowDistanceModal,
                showFilterModal,
                setShowFilterModal,
                showLanguageModal,
                setShowLanguageModal,
                filterParams,
                setFilterParams,
                currentFilters,
                setCurrentFilters,
                activeFilterCount,
                setActiveFilterCount,
                showCategoryModal,
                setShowCategoryModal,
                resetAllFilters,
            }}
        >
            {children}
        </HomeFilterContext.Provider>
    );
};

export const useHomeFilter = () => {
    const context = useContext(HomeFilterContext);
    if (!context) {
        throw new Error("useHomeFilter must be used within a HomeFilterProvider");
    }
    return context;
};
