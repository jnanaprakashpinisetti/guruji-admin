import indiaStatesDistricts from "./india-states-districts.json";

export const INDIA_STATES_DISTRICTS = indiaStatesDistricts;
export const INDIA_STATES = indiaStatesDistricts.map(({ state }) => state);
export const getDistrictsByState = (stateName) =>
  indiaStatesDistricts.find(({ state }) => state === stateName)?.districts || [];

export default INDIA_STATES_DISTRICTS;
