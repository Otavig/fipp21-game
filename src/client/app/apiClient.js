
export default class ApiClient {
    static #baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    static #rota(endpoint, identifier = []) {
        let index = 0;
        const route = endpoint.replace(/\*/g, () => identifier[index++] ?? "*");
        return `${this.#baseUrl}${route.startsWith("/") ? route : "/" + route}`;
    }

    static async #requisitar(url, opcoes) {
        const res = await fetch(url, {
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            ...opcoes,
        });

        if (!res.ok) {
            const corpo = await res.json().catch(() => null);
            const erro = new Error(corpo?.msg || `Erro na requisição: ${res.status}`);
            erro.status = res.status;
            throw erro;
        }


        if (res.status === 204) return null;
        return res.json().catch(() => null);
    }

    static get(endpoint) {
        return this.#requisitar(this.#rota(endpoint), { method: "GET" });
    }

    static post(endpoint, obj = {}) {
        return this.#requisitar(this.#rota(endpoint), { method: "POST", body: JSON.stringify(obj) });
    }

    static put(endpoint, identifier = [], data = {}) {
        return this.#requisitar(this.#rota(endpoint, identifier), { method: "PUT", body: JSON.stringify(data) });
    }

    static delete(endpoint, identifier = [], obj = null) {
        return this.#requisitar(this.#rota(endpoint, identifier), {
            method: "DELETE",
            body: obj ? JSON.stringify(obj) : null,
        });
    }
}
