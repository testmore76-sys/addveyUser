import { FilterState } from "../Components/HomeType/FilterModal";
import { EndPoints } from "../services/EndPoints";

export type FilterApiContext = {
  parentCategoryName?: string;
  parentCategoryId?: string;
  subCategoryName?: string;
  subCategoryId?: string;
};

export type FilterApiPayload = {
  method: "GET";
  endpoint: string;
  category: {
    parentName?: string;
    parentId?: string;
    subCategoryName?: string;
    superSubCategory?: string;
  };
  queryParams: Record<string, string | number>;
  attributes: Record<string, string>;
  queryString: string;
  fullUrl: string;
};

export const buildFilterApiPayload = (
  filters: FilterState,
  context: FilterApiContext = {}
): FilterApiPayload => {
  const superSubCategory =
    filters.superSubCategory ||
    context.subCategoryId ||
    undefined;

  const queryParams: Record<string, string | number> = {};
  const attributes: Record<string, string> = {};

  if (superSubCategory) {
    queryParams.superSubCategory = superSubCategory;
  }

  if (filters.vehicleType?.length > 0) {
    queryParams.type = filters.vehicleType.map((v) => v.toLowerCase()).join(",");
  }

  if (filters.budget?.min > 0 || filters.budget?.max < 30) {
    queryParams.minPrice = Math.round((filters.budget?.min || 0) * 1000);
    queryParams.maxPrice = Math.round((filters.budget?.max || 30) * 100000);
  }

  if (filters.brands?.length > 0) {
    attributes.brand = filters.brands.join(", ");
  }
  if (filters.years?.length > 0) {
    attributes.year = filters.years.join(", ");
  }
  if (filters.owners?.length > 0) {
    attributes.owners = filters.owners.join(", ");
  }
  if (filters.transmission?.length > 0) {
    attributes.transmission = filters.transmission.join(", ");
  }
  if (filters.fuel?.length > 0) {
    attributes.fuel = filters.fuel.join(", ");
  }
  if (filters.kmDriven?.length > 0) {
    attributes.kmDriven = filters.kmDriven.join(", ");
  }
  if (filters.others?.length > 0) {
    attributes.features = filters.others.join(", ");
  }

  Object.entries(attributes).forEach(([key, value]) => {
    queryParams[`attributes[${key}]`] = value;
  });

  const queryParts = Object.entries(queryParams).map(
    ([key, value]) => `${key}=${encodeURIComponent(String(value))}`
  );
  const queryString = queryParts.join("&");
  const fullUrl = queryString
    ? `${EndPoints.getProduct}?${queryString}`
    : EndPoints.getProduct;

  return {
    method: "GET",
    endpoint: EndPoints.getProduct,
    category: {
      parentName: context.parentCategoryName,
      parentId: context.parentCategoryId,
      subCategoryName: context.subCategoryName,
      superSubCategory,
    },
    queryParams,
    attributes,
    queryString,
    fullUrl,
  };
};

export const logFilterApiPayload = (
  label: string,
  filters: FilterState,
  context: FilterApiContext = {}
) => {
  const payload = buildFilterApiPayload(filters, context);

  console.log(`\n======== ${label} ========`);
  console.log("API Method:", payload.method);
  console.log("Endpoint:", payload.endpoint);
  console.log("Category Info:", payload.category);
  console.log("Query Params:", payload.queryParams);
  if (Object.keys(payload.attributes).length > 0) {
    console.log("Attributes:", payload.attributes);
  }
  console.log("Full URL:", payload.fullUrl);
  console.log("Raw Filters State:", filters);
  console.log("================================\n");

  return payload;
};
