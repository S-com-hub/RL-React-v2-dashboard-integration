import axiosInstance from "./interceptors/apiAxios";

const getSystemParameters = async () => {
  const response = await axiosInstance.get("/system-parameters/all");
  return response.data.data;
}

const SystemParameterService = {
    getSystemParameters
}

export default SystemParameterService;
