import { DeviceEventEmitter } from "react-native";

export const VIEW_HISTORY_UPDATED = "VIEW_HISTORY_UPDATED";

export const emitViewHistoryUpdated = () => {
  DeviceEventEmitter.emit(VIEW_HISTORY_UPDATED);
};
