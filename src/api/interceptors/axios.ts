import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { BASE_URL } from '../../config';
import {store} from '../../redux/store';
import { Loading } from '../../redux/loader/loader.action';
const webUrl = "";

let renewingToken = false;
axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["Content-Type"] = "application/json";
axios.defaults.headers.common["Access-Control-Allow-Origin"] = "*";
axios.defaults.headers.common["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
axios.defaults.headers.common["Access-Control-Allow-Headers"] = "authorization,baggage,content-type,sentry-trace";

const startLoading = (loading:boolean=false) =>{
    store.dispatch(Loading(loading));
}
const updateToken = async () => {
  const data = localStorage.getItem("user");

  if (data) {
    try {
      const json = JSON.parse(data);
      const { refreshToken } = json;

      if (renewingToken) {
        //console.log("Token is already being renewed");

        const token = await new Promise((resolve, reject) => {
          const interval = setInterval(function () {
            const data = localStorage.getItem("user");
            if (data) {
              const json = JSON.parse(data);

              resolve(json.accessToken);
              clearInterval(interval);

            } else {
              reject("No token found");
              clearInterval(interval);
            }
          }, 1000);
        });
        //console.log("Got the token", token);
        return token;
      }

      renewingToken = true;

      try {
        var instance = axios.create();
        delete instance.defaults.headers.common["Authorization"];

        const res = await instance.post("/auth/refresh", {
          refreshToken: refreshToken,
          login_device: 1
        });

        if (res.status === 200) {
          localStorage.setItem(
            "user",
            JSON.stringify({
              createdTime: Date.now(),
              refreshToken: refreshToken,
              accessToken: res.data.data.accessToken,
            })
          );

          renewingToken = false;
          return res.data.access_token;
        } else {
          renewingToken = false;
          await localStorage.clear();
          //navRef.current('/login');
          setTimeout(() => { window.parent.location.href = `${webUrl}/#/login` }, 200)
          throw new Error("Cannot renew token");
        }
      } catch (error) {
        await localStorage.clear();
        setTimeout(() => { window.parent.location.href = `${webUrl}/#/login` }, 200)

        renewingToken = false;
        throw error;
      }
    } catch (error) {
      //console.log("Error Parsing Token", error);
    }
  } else {
    renewingToken = false;
    throw new Error("Your session is expired");
  }
}

// const AxiosInterceptor = (navigate) => {

//const navigate = useNavigate();
// const navRef = useRef(navigate);

const onRequest = response => {
  startLoading(true)
  return response
}
const onRequestError = error => {
  startLoading(false)
  return Promise.reject(error);

}
const resInterceptor = response => {
  startLoading(false)
  return response;
}

const errInterceptor = async error => {
  startLoading(false);
  try {
    //console.log(error.response)
    if (
      error.response &&
      error.response.data &&
      error.response.data.statusCode === 401
    ) {
      try {
        const token = await updateToken();
        error.config.headers["Authorization"] = "Bearer " + token;
        error.config.retries = error.config.retries
          ? error.config.retries + 1
          : 1;
        if (error.config.retries > 3) {
          throw new Error("Maximum retries are done");
        }
        return axios.request(error.config);
      } catch (err) {
        // history.push('/login');
        return Promise.reject(err);
      }
    } else if (
      error.response &&
      error.response.data &&
      error.response.data.message &&
      error.response.statusCode === 500
    ) {
      if (
        error.response.data.message.startsWith("no primary server available")
      ) {
        window.parent.location.href = `${webUrl}/500`;
      }
    } else {
      return Promise.reject(error);
    }
  } catch (error) {
    //console.log(error);
    return Promise.reject(error);
  }

}


axios.interceptors.request.use(
  (config) => {
    const data = localStorage.getItem("user");

    if (data) {
      const json = JSON.parse(data);
      const token = json.accessToken;

      if (token) {
        config.headers["Authorization"] = "Bearer " + token;
      }
    }

    return config;
  },
  (error) => {
    Promise.reject(error);
  }
);

axios.interceptors.request.use(onRequest, onRequestError);
axios.interceptors.response.use(resInterceptor, errInterceptor);

//return isSet && children ;
// }


export default axios;