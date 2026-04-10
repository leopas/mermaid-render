def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_request_id_header_echo(client):
    r = client.get("/health", headers={"X-Request-ID": "audit-trace-1"})
    assert r.status_code == 200
    assert r.headers.get("x-request-id") == "audit-trace-1"


def test_openapi(client):
    r = client.get("/openapi.json")
    assert r.status_code == 200
    assert "openapi" in r.json()


def test_project_crud(client):
    r = client.post(
        "/api/projects",
        json={"name": "P1", "description": "d", "diagrams": []},
    )
    assert r.status_code == 200
    pid = r.json()["id"]
    assert r.json()["name"] == "P1"

    r = client.get("/api/projects")
    assert r.status_code == 200
    assert len(r.json()) == 1

    r = client.get(f"/api/projects/{pid}")
    assert r.status_code == 200
    assert r.json()["id"] == pid

    r = client.put(f"/api/projects/{pid}", json={"name": "P1b"})
    assert r.status_code == 200
    assert r.json()["name"] == "P1b"


def test_diagram_upload(client):
    r = client.post("/api/projects", json={"name": "P", "description": "", "diagrams": []})
    pid = r.json()["id"]
    r = client.post(
        f"/api/projects/{pid}/diagrams",
        json={
            "name": "a.mmd",
            "source": "graph TD\nA-->B\n",
            "engine": "industrial-flowchart",
            "template_id": "default",
            "override_patch": {},
        },
    )
    assert r.status_code == 200
    assert r.json()["name"] == "a.mmd"
    r = client.get(f"/api/projects/{pid}")
    assert len(r.json()["diagrams"]) == 1


def test_template_persist(client):
    r = client.get("/api/templates")
    assert r.json() == []
    r = client.post(
        "/api/templates",
        json={
            "name": "T1",
            "scope": "flowchart",
            "payload": {"name": "T1", "scope": "flowchart", "version": 1},
            "version": 1,
        },
    )
    assert r.status_code == 200
    tid = r.json()["id"]
    r = client.get("/api/templates")
    assert len(r.json()) == 1
    assert r.json()[0]["id"] == tid


def test_template_rejects_unknown_payload_keys(client):
    r = client.post(
        "/api/templates",
        json={
            "name": "T1",
            "scope": "flowchart",
            "payload": {"name": "T1", "scope": "flowchart", "version": 1, "evil": True},
            "version": 1,
        },
    )
    assert r.status_code == 422


def test_diagram_rejects_invalid_override_patch(client):
    r = client.post("/api/projects", json={"name": "P", "description": "", "diagrams": []})
    pid = r.json()["id"]
    r = client.post(
        f"/api/projects/{pid}/diagrams",
        json={
            "name": "a.mmd",
            "source": "graph TD\nA-->B\n",
            "override_patch": {"node": {"wrapPolicy": "invalid"}},
        },
    )
    assert r.status_code == 422


def test_render_job_history(client):
    r = client.post("/api/projects", json={"name": "P", "description": "", "diagrams": []})
    pid = r.json()["id"]
    r = client.post(
        "/api/renders",
        json={"project_id": pid, "format": "svg"},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    jid = body["id"]
    r = client.get(f"/api/renders/{jid}")
    assert r.status_code == 200
    assert r.json()["id"] == jid
