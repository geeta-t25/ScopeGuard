import { useEffect, useMemo, useState } from "react";
import "./App.css";
import ChangeRequests from "./ChangeRequests";

const API = "http://localhost:5000/api/projects";

function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [changeRequests, setChangeRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(true);

  const loadChangeRequests = async () => {
    try {
      setRequestLoading(true);
      const response = await fetch("http://localhost:5000/api/change-requests");
      if (!response.ok) throw new Error("Unable to load change decisions.");
      const result = await response.json();
      setChangeRequests(result.data || []);
    } catch (err) {
      console.error("Change decision summary:", err.message);
    } finally {
      setRequestLoading(false);
    }
  };

  const [form, setForm] = useState({
    projectName: "",
    clientName: "",
    contractBudget: "",
    estimatedCost: "",
    billingRate: "",
    agencyHourlyCost: "",
    deadline: "",
    status: "Planning",
  });

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to load projects.");
      const result = await response.json();
      setProjects(result.data || []);
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    loadChangeRequests();
  }, []);

  const totalBudget = useMemo(
    () => projects.reduce((sum, p) => sum + Number(p.contractBudget || 0), 0),
    [projects]
  );

  const activeProjects = projects.filter(
    (p) => p.status === "In Progress"
  ).length;

  const totalProfit = projects.reduce(
    (sum, p) => sum + Number(p.contractBudget || 0) - Number(p.estimatedCost || 0),
    0
  );

  const approvedRequests = changeRequests.filter(
    (request) => request.status === "Approved" && ["A", "B", "C"].includes(request.selectedOption)
  );

  const additionalCharges = approvedRequests.reduce(
    (sum, request) => sum + (request.selectedOption === "A" ? Number(request.options?.keepDeadline?.extraCharge || 0) : 0),
    0
  );

  const absorbedCost = approvedRequests.reduce(
    (sum, request) => sum + (request.selectedOption === "B" ? Number(request.options?.keepBudget?.additionalCost || 0) : 0),
    0
  );

  const featureSwaps = approvedRequests.filter(
    (request) => request.selectedOption === "C"
  ).length;

  const formatMoney = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value || 0);

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      const payload = {
        ...form,
        contractBudget: Number(form.contractBudget),
        estimatedCost: Number(form.estimatedCost),
        billingRate: Number(form.billingRate),
        agencyHourlyCost: Number(form.agencyHourlyCost),
      };

      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Project creation failed.");
      }

      setForm({
        projectName: "",
        clientName: "",
        contractBudget: "",
        estimatedCost: "",
        billingRate: "",
        agencyHourlyCost: "",
        deadline: "",
        status: "Planning",
      });

      setShowForm(false);
      await loadProjects();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <strong>ScopeGuard</strong>
            <span>PROJECT CONTROL</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>
          <a className="nav-item" href="#projects">
            <span>▤</span> Projects
          </a>
          <a className="nav-item" href="#requests">
            <span>↗</span> Change Requests
          </a>
          <a className="nav-item" href="#reports">
            <span>▥</span> Reports
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-card">
            <div className="workspace-dot"></div>
            <div>
              <strong>Agency Workspace</strong>
              <span>Project management</span>
            </div>
          </div>
          <div className="profile">
            <div className="avatar">G</div>
            <div>
              <strong>Project Manager</strong>
              <span>Workspace Admin</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Dashboard</div>
          <div className="topbar-right">
            <span className="live-indicator"><i></i> System operational</span>
            <div className="top-avatar">G</div>
          </div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">OVERVIEW</div>
              <h1>Project Dashboard</h1>
              <p>Monitor project performance and keep scope changes under control.</p>
            </div>
            <button className="primary-button" onClick={() => {
              setFormError("");
              setShowForm(true);
            }}>
              <span>＋</span> New Project
            </button>
          </section>

          {error && (
            <div className="error-banner">
              {error} Make sure your backend is running on port 5000.
              <button onClick={loadProjects}>Retry</button>
            </div>
          )}

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Projects</span>
                <span className="stat-icon purple">▦</span>
              </div>
              <div className="stat-value">{loading ? "—" : projects.length}</div>
              <div className="stat-foot">Projects in your workspace</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Active Projects</span>
                <span className="stat-icon blue">◷</span>
              </div>
              <div className="stat-value">{loading ? "—" : activeProjects}</div>
              <div className="stat-foot">Currently in progress</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Contract Value</span>
                <span className="stat-icon green">₹</span>
              </div>
              <div className="stat-value money">{loading ? "—" : formatMoney(totalBudget)}</div>
              <div className="stat-foot">Combined project budgets</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Estimated Profit</span>
                <span className="stat-icon orange">↗</span>
              </div>
              <div className="stat-value money">{loading ? "—" : formatMoney(totalProfit)}</div>
              <div className="stat-foot">Budget minus estimated cost</div>
            </div>
          </section>

          <section className="projects-panel" id="decision-summary">
            <div className="panel-heading">
              <div>
                <h2>Change Decision Summary</h2>
                <p>Financial impact of approved scope change decisions.</p>
              </div>
              <button className="secondary-button" onClick={loadChangeRequests}>
                ↻ Refresh
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Approved Decisions</span>
                  <span className="stat-icon purple">✓</span>
                </div>
                <div className="stat-value">{requestLoading ? "—" : approvedRequests.length}</div>
                <div className="stat-foot">With a recorded A/B/C selection</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Additional Charges (A)</span>
                  <span className="stat-icon green">₹</span>
                </div>
                <div className="stat-value money">{requestLoading ? "—" : formatMoney(additionalCharges)}</div>
                <div className="stat-foot">Extra amount approved for clients</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Cost Absorbed (B)</span>
                  <span className="stat-icon orange">↘</span>
                </div>
                <div className="stat-value money">{requestLoading ? "—" : formatMoney(absorbedCost)}</div>
                <div className="stat-foot">Additional agency cost under existing budgets</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Feature Swaps (C)</span>
                  <span className="stat-icon blue">⇄</span>
                </div>
                <div className="stat-value">{requestLoading ? "—" : featureSwaps}</div>
                <div className="stat-foot">Approved feature replacement decisions</div>
              </div>
            </div>
          </section>

          <section className="projects-panel" id="projects">
            <div className="panel-heading">
              <div>
                <h2>Recent Projects</h2>
                <p>Manage and monitor your agency projects.</p>
              </div>
              <button className="secondary-button" onClick={loadProjects}>↻ Refresh</button>
            </div>

            {loading ? (
              <div className="empty-state">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▤</div>
                <h3>No projects yet</h3>
                <p>Create your first project to start monitoring its scope and budget.</p>
                <button className="primary-button" onClick={() => setShowForm(true)}>
                  ＋ Create Project
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>PROJECT</th>
                      <th>CLIENT</th>
                      <th>CONTRACT VALUE</th>
                      <th>EST. PROFIT</th>
                      <th>DEADLINE</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => {
                      const profit = Number(project.contractBudget) - Number(project.estimatedCost);
                      const margin = project.contractBudget > 0
                        ? (profit / project.contractBudget) * 100
                        : 0;

                      return (
                        <tr key={project._id}>
                          <td>
                            <div className="project-name">
                              <div className="project-symbol">
                                {project.projectName?.charAt(0)?.toUpperCase() || "P"}
                              </div>
                              <strong>{project.projectName}</strong>
                            </div>
                          </td>
                          <td>{project.clientName}</td>
                          <td className="amount">{formatMoney(project.contractBudget)}</td>
                          <td>
                            <div className="profit-cell">{formatMoney(profit)}</div>
                            <small className="margin-text">{margin.toFixed(1)}% margin</small>
                          </td>
                          <td>{project.deadline ? new Date(project.deadline).toLocaleDateString("en-IN") : "—"}</td>
                          <td>
                            <span className={`status status-${project.status?.toLowerCase().replaceAll(" ", "-")}`}>
                              {project.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <ChangeRequests projects={projects} formatMoney={formatMoney} />
          <section className="insight-panel" id="reports">
            <div className="insight-icon">✦</div>
            <div>
              <strong>Stay ahead of scope creep</strong>
              <p>ScopeGuard helps you evaluate incoming change requests before they impact project budgets and deadlines.</p>
            </div>
            <span className="coming-soon">CHANGE CONTROL</span>
          </section>

          <footer>© 2026 ScopeGuard · Project scope management</footer>
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowForm(false);
        }}>
          <div className="modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">WORKSPACE</span>
                <h2>Create New Project</h2>
                <p>Add project details to your workspace.</p>
              </div>
              <button className="close-button" onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={createProject}>
              <div className="form-grid">
                <label className="full-field">
                  Project Name
                  <input name="projectName" value={form.projectName} onChange={updateForm} required maxLength="100" placeholder="e.g. E-Commerce Website" />
                </label>
                <label className="full-field">
                  Client Name
                  <input name="clientName" value={form.clientName} onChange={updateForm} required maxLength="100" placeholder="e.g. ABC Technologies" />
                </label>
                <label>
                  Contract Budget (₹)
                  <input type="number" name="contractBudget" value={form.contractBudget} onChange={updateForm} min="0.01" step="0.01" required placeholder="600000" />
                </label>
                <label>
                  Estimated Cost (₹)
                  <input type="number" name="estimatedCost" value={form.estimatedCost} onChange={updateForm} min="0" step="0.01" required placeholder="420000" />
                </label>
                <label>
                  Billing Rate / Hour (₹)
                  <input type="number" name="billingRate" value={form.billingRate} onChange={updateForm} min="0.01" step="0.01" required placeholder="1500" />
                </label>
                <label>
                  Agency Cost / Hour (₹)
                  <input type="number" name="agencyHourlyCost" value={form.agencyHourlyCost} onChange={updateForm} min="0" step="0.01" required placeholder="1000" />
                </label>
                <label>
                  Project Deadline
                  <input type="date" name="deadline" value={form.deadline} onChange={updateForm} required />
                </label>
                <label>
                  Project Status
                  <select name="status" value={form.status} onChange={updateForm}>
                    <option>Planning</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                </label>
              </div>

              {formError && <div className="form-error">{formError}</div>}

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

