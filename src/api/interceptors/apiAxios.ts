import axios from 'axios';
import { BASE_URL } from '../../config';

axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["Content-Type"] = "application/json";
axios.defaults.headers["x-api-key"] = process.env.REACT_APP_RL_DESIGN_SERVER_API_KEY || "";

export default axios;