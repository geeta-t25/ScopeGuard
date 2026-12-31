import { useEffect, useState } from "react";

const REQUEST_API = "http://localhost:5000/api/change-requests";

function ChangeRequests({ projects, formatMoney }) {
  const [requests, setRequests] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hours, setHours] = useState("40");
  const [priority, setPriority] = useState("Medium");
  const [swapName, setSwapName] = useState("");
  const [swapHours, setSwapHours] = useState("40");
  const [swapPriority, setSwapPriority] = useState("Nice-to-Have");
  const [swapStatus, setSwapStatus] = useState("Not Started");
  const [hasDependencies, setHasDependencies] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    if (!projectId && projects.length > 0) {
      setProjectId(projects[0]._id);
    }
  }, [projects, projectId]);

  const loadRequests = async () => {
    try {
      const response = await fetch(REQUEST_API);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load requests.");
      setRequests(data.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const response = await fetch(REQUEST_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          requestTitle: title,
          description,
          estimatedHours: Number(hours),
          priority,
          swapFeatureName: swapName,
          swapFeatureHours: Number(swapHours),
          swapFeaturePriority: swapPriority,
          swapFeatureStatus: swapStatus,
          swapFeatureHasDependencies: hasDependencies,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request evaluation failed.");

      setResult(data.data);
      setSuccess("Change request evaluated and saved successfully.");
      await loadRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id, status) => {
    let selectedOption = null;

    if (status === "Approved") {
      const currentRequest = requests.find((item) => item._id === id);
      const swapAvailable = currentRequest?.options?.featureSwap?.available;

      const choice = window.prompt(
        swapAvailable
          ? "Choose an option to approve:\nA = Keep Deadline\nB = Keep Budget\nC = Feature Swap\n\nEnter A, B, or C:"
          : "Choose an option to approve:\nA = Keep Deadline\nB = Keep Budget\n\nEnter A or B:"
      );

      if (choice === null) return;

      selectedOption = choice.trim().toUpperCase();

      if (
        !["A", "B"].includes(selectedOption) &&
        !(selectedOption === "C" && swapAvailable)
      ) {
        window.alert("Please enter a valid available option.");
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this change request?`
    );

    if (!confirmed) return;

    setUpdatingId(id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${REQUEST_API}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, selectedOption }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update request status.");
      }

      setSuccess(data.message);
      if (result?._id === id) {
        setResult(data.data);
      }
      await loadRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const selectedProject = projects.find((p) => p._id === projectId);

  const optionCard = (heading, subtitle, option, type) => (
    <div className={`scenario-card ${type}`}>
      <div className="scenario-heading">
        <span>{heading}</span>
      </div>
      <p className="scenario-subtitle">{subtitle}</p>
      <div className="scenario-main-value">{formatMoney(option.profit)}</div>
      <span className="scenario-caption">Estimated profit</span>
      <div className="scenario-details">
        <div><span>New revenue</span><strong>{formatMoney(option.newRevenue)}</strong></div>
        <div><span>New project cost</span><strong>{formatMoney(option.newCost)}</strong></div>
        <div><span>Profit margin</span><strong>{Number(option.margin).toFixed(2)}%</strong></div>
        {option.extraCharge !== undefined && (
          <div><span>Extra client charge</span><strong>{formatMoney(option.extraCharge)}</strong></div>
        )}
        {option.additionalCost !== undefined && (
          <div><span>Additional cost</span><strong>{formatMoney(option.additionalCost)}</strong></div>
        )}
      </div>
      {option.available !== undefined && (
        <div className={option.available ? "swap-eligible" : "swap-unavailable"}>
          {option.available ? "? " : "? "}{option.reason}
        </div>
      )}
    </div>
  );

  return (
    <section className="change-requests-panel" id="requests">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">SCOPE CONTROL</div>
          <h2>Change Request Management</h2>
          <p>Evaluate the financial impact before approving new client requirements.</p>
        </div>
      </div>

      <form className="request-form" onSubmit={submitRequest}>
        <h3>+ Evaluate a New Change Request</h3>

        <div className="request-form-grid">
          <label>
            Select Project
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
              <option value="">Choose a project</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>{p.projectName} — {p.clientName}</option>
              ))}
            </select>
          </label>

          <label>
            Feature / Request Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength="150" placeholder="e.g. Add Payment Gateway" />
          </label>

          <label>
            Estimated Additional Hours
            <input type="number" min="1" value={hours} onChange={(e) => setHours(e.target.value)} required />
          </label>

          <label>
            Request Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </label>

          <label className="request-full-field">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="2" placeholder="Describe the requested change..." />
          </label>
        </div>

        <div className="swap-input-section">
          <h3>Feature Swap Details <span>OPTION C</span></h3>
          <p>Enter a planned low-priority feature that could be replaced.</p>
          <div className="request-form-grid">
            <label>
              Feature to Replace
              <input value={swapName} onChange={(e) => setSwapName(e.target.value)} placeholder="e.g. Basic FAQ Section" />
            </label>
            <label>
              Replacement Feature Hours
              <input type="number" min="0" value={swapHours} onChange={(e) => setSwapHours(e.target.value)} />
            </label>
            <label>
              Feature Priority
              <select value={swapPriority} onChange={(e) => setSwapPriority(e.target.value)}>
                <option>Nice-to-Have</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>
            <label>
              Feature Status
              <select value={swapStatus} onChange={(e) => setSwapStatus(e.target.value)}>
                <option>Not Started</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </label>
            <label className="dependency-check">
              <input type="checkbox" checked={hasDependencies} onChange={(e) => setHasDependencies(e.target.checked)} />
              This feature has dependencies
            </label>
          </div>
        </div>

        {selectedProject && (
          <div className="project-financial-note">
            Selected project: <strong>{selectedProject.projectName}</strong>
            <span>Contract: {formatMoney(selectedProject.contractBudget)}</span>
          </div>
        )}

        {error && <div className="form-error">{error}</div>}
        {success && <div className="success-banner">{success}</div>}

        <button className="primary-button" type="submit" disabled={loading || projects.length === 0}>
          {loading ? "Evaluating..." : "Evaluate Change Request ?"}
        </button>
      </form>

      {result && (
        <div className="scenario-results">
          <div className="results-heading">
            <div>
              <div className="eyebrow">FINANCIAL IMPACT ANALYSIS</div>
              <h2>{result.requestTitle}</h2>
              <p>Compare the three possible ways to handle this request.</p>
            </div>
            <span className={`status status-${result.status.toLowerCase()}`}>{result.status}</span>
          </div>

          <div className="scenario-grid">
            {optionCard("A · Keep Deadline", "Charge the client for additional work.", result.options.keepDeadline, "")}
            {optionCard("B · Keep Budget", "Agency absorbs the additional cost.", result.options.keepBudget, "")}
            {optionCard("C · Feature Swap", "Replace an eligible planned feature.", result.options.featureSwap, "")}
          </div>
          <p className="calculation-note">
            These are estimates based on the project's hourly billing rate and agency cost. Option C assumes the replacement feature offsets the new work.
          </p>
        </div>
      )}

      <div className="saved-requests">
        <div className="panel-heading">
          <div>
            <h2>Saved Change Requests</h2>
            <p>Previously evaluated requests from your workspace.</p>
          </div>
          <button type="button" className="secondary-button" onClick={loadRequests}>? Refresh</button>
        </div>

        {requests.length === 0 ? (
          <div className="empty-state">No change requests have been saved yet.</div>
        ) : (
          <div className="saved-request-list">
            {requests.map((request) => (
              <div className="saved-request-item" key={request._id}>
                <div>
                  <strong>{request.requestTitle}</strong>
                  <span>{request.project?.projectName || "Project"} · {request.estimatedHours} hours · {request.priority}</span>
                </div>
                <div className="saved-request-meta">
                  <strong>{formatMoney(request.options?.keepDeadline?.extraCharge || 0)}</strong>
                  <span>Potential extra charge</span>
                </div>
                <span className={`status status-${request.status.toLowerCase()}`}>{request.status}</span>

                {request.status === "Pending" ? (
                  <div className="approval-actions">
                    <button
                      type="button"
                      className="approve-button"
                      disabled={updatingId === request._id}
                      onClick={() => updateRequestStatus(request._id, "Approved")}
                    >
                      {updatingId === request._id ? "Updating..." : "Approve"}
                    </button>
                    <button
                      type="button"
                      className="reject-button"
                      disabled={updatingId === request._id}
                      onClick={() => updateRequestStatus(request._id, "Rejected")}
                    >
                      Reject
                    </button>
                  </div>
                ) : null}

                <button type="button" className="text-button" onClick={() => {
                  setResult(request);
                  setSuccess("");
                  setError("");
                  document.getElementById("requests")?.scrollIntoView({ behavior: "smooth" });
                }}>View analysis</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ChangeRequests;

