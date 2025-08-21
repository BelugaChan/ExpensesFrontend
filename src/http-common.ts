import axios from 'axios'

export default axios.create(
    {
        baseURL: "http://localhost:5037/api",
        headers:{
            "Content-Type": "application/json"
        }
    }
)