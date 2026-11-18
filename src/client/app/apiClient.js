

export default class ApiClient {
    static #baseUrl = process.env.ROUTE || "http://localhost:3000"
    
    static async get(endpoint) {
        return await fetch(`${this.#baseUrl}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`, {
                method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        }).then(res => {
            if (!res.ok) {
                throw new Error(`Erro na requisição: ${res.status}`);
            }
                
            return res.json()
        });
    }

    static async post(endpoint, obj = {}) {
        return await fetch(`${this.#baseUrl}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(obj)
        }).then(res => {
            if (!res.ok) {
                throw new Error(`Erro na requisição: ${res.status}`);
            }
                
            return res.json()
        });
    }

    static async put(endpoint, identifier = [], data = {}) {
        let index = 0;

        const route = endpoint.replace(/\*/g, () => {
            return identifier[index++] ?? "*";
        });

        await fetch(`${this.#baseUrl}${route.startsWith("/") ? route : "/" + route}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }).then(res => {
            if (!res.ok) {
                throw new Error(`Erro na requisição: ${res.status}`);
            }

            return;
        });
    }
    
    static async delete(endpoint, identifier = [], obj = null) {
        let index = 0;

        const route = endpoint.replace(/\*/g, () => {
            return identifier[index++] ?? "*";
        });

        await fetch(`${this.#baseUrl}${route.startsWith("/") ? route : "/" + route}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: obj ? JSON.stringify(obj) : null
            }).then(res => {
                if (!res.ok) {
                    throw new Error(`Erro na requisição: ${res.status}`);
                }
        });
    }
}







