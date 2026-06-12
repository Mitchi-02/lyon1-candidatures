import axios from "axios"
import { SERVER_URL } from "./constants"
import { getClientSession } from "./utils"

const apiClient = axios.create({
  baseURL: SERVER_URL,
  timeout: 10000
})

apiClient.interceptors.request.use(
  async (config) => {
    const session = getClientSession()
    if (session) {
      config.headers["Authorization"] = `Bearer ${session.token}`
    }

    if (!config.headers["Content-Type"]) {
      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data"
      } else {
        config.headers["Content-Type"] = "application/json"
      }
    }

    return config
  },
  function (error) {
    return Promise.reject(error)
  }
)

export default apiClient
