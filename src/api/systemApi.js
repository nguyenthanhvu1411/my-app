import axiosClient from "./axiosClient";

export const systemApi = {
  getNumberSequences: () => axiosClient.get("/system/number-sequences"),
};

export default systemApi;