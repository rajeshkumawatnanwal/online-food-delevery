import axios from "axios";
export function jwtInterceptor() {
axios.interceptors.request.use(function (config) {
  console.log("config: ", config);
    if (localStorage.token != '' && localStorage.token != null ) {
        const token = localStorage.token;
        var tokenBearer = `Bearer ${token}`;
        axios.defaults.headers.common['Authorization'] = tokenBearer; 
        console.log("Token from interceptor" + tokenBearer);
    } else {
        axios.defaults.headers.common['Authorization'] = null;
        console.log("NEMA TOKENA!");
        
    }
    

    return config;
});
}