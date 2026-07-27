const API = "http://localhost:3000/confessions";

export async function getFeed(page = 1, limit = 5) {
    const res = await fetch(`${API}/feed?page=${page}&limit=${limit}`);
    return res.json();
}

export async function postConfession(data) {
    const res = await fetch(API, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return res.json();
}

export async function vote(id, ghostId, value) {
    const res = await fetch(`${API}/${id}/vote`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ ghostId, value })
    });

    return res.json();
}

export async function report(id, ghostId) {
    const res = await fetch(`${API}/${id}/report`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ ghostId })
    });

    return res.json();
}