import { useState, useEffect } from 'react'
import {
  ShieldAlert,
  Radar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  GitMerge,
  X,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  CalendarClock,
  Check,
  Layers
} from 'lucide-react'
import client from '../../api/client'
import PriorityBadge from '../common/PriorityBadge'
import CategoryPill from '../common/CategoryPill'

const PRESET_CHANGES = [
  'Switch auth from JWT to Google OAuth + Role-Based Access',
  'Add real-time Socket.io notifications & live activity feed',
  'Add Stripe subscription billing & multi-tenant workspaces'
]

export const ScopeSimulator = ({
  taskCount = 0,
  onSimulationChange,
  onRoadmapMerged,
  defaultExpanded = false
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [changeRequest, setChangeRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [applying, setApplying] = useState(false)
  const [simulation, setSimulation] = useState(null)
  const [selectedImpactedIds, setSelectedImpactedIds] = useState(new Set())
  const [selectedNewIds, setSelectedNewIds] = useState(new Set())
  const [shiftDueDates, setShiftDueDates] = useState(true)
  const [error, setError] = useState('')
  const [mergeSuccess, setMergeSuccess] = useState('')

  useEffect(() => {
    if (!simulation) {
      onSimulationChange?.([])
      return
    }
    // Keep task table/card highlights synced with checked impacted tasks
    const activeImpacts = (simulation.impactedTasks || []).filter((item) =>
      selectedImpactedIds.has(item.taskId)
    )
    onSimulationChange?.(activeImpacts)
  }, [simulation, selectedImpactedIds, onSimulationChange])

  const handleSimulate = async (e, presetOverride) => {
    if (e) e.preventDefault()
    const query = (presetOverride ?? changeRequest).trim()
    if (!query) return

    if (presetOverride) setChangeRequest(presetOverride)
    setExpanded(true)
    setLoading(true)
    setError('')
    setMergeSuccess('')

    try {
      const { data } = await client.post('/scope/simulate', { changeRequest: query })
      setSimulation(data)
      setSelectedImpactedIds(new Set((data.impactedTasks || []).map((t) => t.taskId)))
      setSelectedNewIds(new Set((data.newTasks || []).map((t) => t.tempId)))
      setShiftDueDates((data.delayDays || 0) > 0)
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Scope simulation failed.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleDiscard = () => {
    setSimulation(null)
    setSelectedImpactedIds(new Set())
    setSelectedNewIds(new Set())
    setError('')
    onSimulationChange?.([])
  }

  const toggleImpacted = (taskId) => {
    setSelectedImpactedIds((prev) => {
      const next = new Set(prev)
      if (next.has(taskId)) next.delete(taskId)
      else next.add(taskId)
      return next
    })
  }

  const toggleNewTask = (tempId) => {
    setSelectedNewIds((prev) => {
      const next = new Set(prev)
      if (next.has(tempId)) next.delete(tempId)
      else next.add(tempId)
      return next
    })
  }

  const handleApplyChanges = async () => {
    if (!simulation) return
    const impactedToApply = (simulation.impactedTasks || []).filter((t) =>
      selectedImpactedIds.has(t.taskId)
    )
    const newToInsert = (simulation.newTasks || []).filter((t) =>
      selectedNewIds.has(t.tempId)
    )

    if (impactedToApply.length === 0 && newToInsert.length === 0) {
      setError('Select at least one impacted update or new task to merge.')
      return
    }

    setApplying(true)
    setError('')
    try {
      const { data } = await client.post('/scope/apply', {
        changeRequest: simulation.changeRequest || changeRequest,
        impactedTasks: impactedToApply,
        newTasks: newToInsert,
        shiftDueDates,
        delayDays: simulation.delayDays || 0
      })

      onRoadmapMerged?.(data.tasks)
      setMergeSuccess(data.message || 'Scope changes merged into your roadmap.')
      setSimulation(null)
      setChangeRequest('')
      setSelectedImpactedIds(new Set())
      setSelectedNewIds(new Set())
      onSimulationChange?.([])
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to merge scope changes.'
      setError(msg)
    } finally {
      setApplying(false)
    }
  }

  const riskClassMap = {
    Low: 'risk-badge-low',
    Medium: 'risk-badge-medium',
    High: 'risk-badge-high',
    Critical: 'risk-badge-critical'
  }

  const impactedCount = simulation?.impactedTasks?.length || 0
  const newTaskCount = simulation?.newTasks?.length || 0

  return (
    <section className={`scope-simulator-panel ${simulation ? 'scope-has-simulation' : ''}`}>
      {/* Header Bar */}
      <div
        className="scope-header-bar"
        onClick={() => setExpanded((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setExpanded((prev) => !prev)
          }
        }}
      >
        <div className="scope-header-left">
          <div className={`scope-radar-icon ${simulation ? 'radar-active' : ''}`}>
            <Radar size={18} />
          </div>
          <div className="scope-title-group">
            <div className="scope-eyebrow-row">
              <span className="scope-eyebrow-tag">WHAT-IF BLAST RADIUS SIMULATOR</span>
              {simulation && (
                <span className="scope-live-pill">
                  {selectedImpactedIds.size} Highlighted Below
                </span>
              )}
            </div>
            <h3 className="scope-title">
              Simulate Mid-Project Scope Changes Before Committing
            </h3>
          </div>
        </div>

        <div className="scope-header-right">
          <span className="scope-analyzed-count">
            <Layers size={13} />
            {taskCount} Roadmap Tasks
          </span>
          <button
            type="button"
            className="scope-collapse-btn"
            aria-label={expanded ? 'Collapse Scope Simulator' : 'Expand Scope Simulator'}
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Expandable Workspace */}
      {expanded && (
        <div className="scope-body">
          <p className="scope-subtitle">
            Describe a new client or architecture requirement. Gemini scans your live MongoDB roadmap to detect breaking tasks, estimate schedule delay, and stage migration tasks.
          </p>

          <form onSubmit={(e) => handleSimulate(e)} className="scope-input-row">
            <input
              type="text"
              className="scope-text-input"
              value={changeRequest}
              onChange={(e) => setChangeRequest(e.target.value)}
              placeholder="e.g., Add Stripe subscription billing and role-based admin permissions..."
              disabled={loading}
            />
            <button
              type="submit"
              className="btn btn-primary scope-simulate-btn"
              disabled={loading || !changeRequest.trim()}
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="btn-spinner" />
                  <span>Scanning Blast Radius...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Simulate Impact</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Scenarios */}
          <div className="scope-presets-row">
            <span className="scope-presets-label">TRY SCENARIO:</span>
            <div className="scope-presets-list">
              {PRESET_CHANGES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`scope-preset-chip ${changeRequest === preset ? 'chip-active' : ''}`}
                  onClick={() => handleSimulate(null, preset)}
                  disabled={loading}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="ai-status-alert alert-error">
              <AlertTriangle size={17} />
              <span>{error}</span>
            </div>
          )}

          {mergeSuccess && (
            <div className="ai-status-alert alert-success">
              <CheckCircle2 size={17} />
              <span>{mergeSuccess}</span>
            </div>
          )}

          {/* Simulation Results Staging Area */}
          {simulation && (
            <div className="scope-results-card">
              {/* Telemetry Ribbon */}
              <div className="scope-telemetry-bar">
                <div className="scope-metrics-pills">
                  <span className={`scope-risk-badge ${riskClassMap[simulation.riskLevel] || 'risk-badge-medium'}`}>
                    <ShieldAlert size={13} />
                    {simulation.riskLevel?.toUpperCase()} RISK
                  </span>

                  <span className="scope-stat-pill pill-delay">
                    <Clock size={13} />
                    +{simulation.delayDays} Days Estimated Delay
                  </span>

                  <span className="scope-stat-pill pill-impact">
                    <AlertTriangle size={13} />
                    {impactedCount} Impacted ({simulation.blastRadiusPct}% Blast Radius)
                  </span>

                  <span className="scope-stat-pill pill-new">
                    <Sparkles size={13} />
                    +{newTaskCount} New Tasks Required
                  </span>
                </div>

                <div className="scope-results-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleDiscard}
                    disabled={applying}
                  >
                    <X size={14} />
                    <span>Discard</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm scope-merge-btn"
                    onClick={handleApplyChanges}
                    disabled={applying || (selectedImpactedIds.size === 0 && selectedNewIds.size === 0)}
                  >
                    {applying ? (
                      <>
                        <Loader2 size={14} className="btn-spinner" />
                        <span>Merging...</span>
                      </>
                    ) : (
                      <>
                        <GitMerge size={14} />
                        <span>Confirm & Merge ({selectedImpactedIds.size + selectedNewIds.size})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Blast Radius Meter + Summary */}
              <div className="scope-summary-box">
                <div className="scope-blast-meter-row">
                  <span className="meter-label">Roadmap Blast Radius</span>
                  <div className="meter-track">
                    <div
                      className={`meter-fill ${
                        simulation.blastRadiusPct >= 50
                          ? 'fill-critical'
                          : simulation.blastRadiusPct >= 25
                            ? 'fill-high'
                            : 'fill-low'
                      }`}
                      style={{ width: `${Math.max(4, simulation.blastRadiusPct)}%` }}
                    />
                  </div>
                  <span className="meter-value">{simulation.blastRadiusPct}%</span>
                </div>

                <p className="scope-exec-summary">{simulation.executiveSummary}</p>

                {simulation.architecturalTradeoff && (
                  <p className="scope-tradeoff-note">
                    <strong>Architect Tip:</strong> {simulation.architecturalTradeoff}
                  </p>
                )}

                {simulation.affectedLayers?.length > 0 && (
                  <div className="scope-layers-row">
                    <span className="scope-layers-label">Affected Layers:</span>
                    {simulation.affectedLayers.map((cat) => (
                      <CategoryPill key={cat} category={cat} />
                    ))}
                  </div>
                )}
              </div>

              {/* Auto-Heal Schedule Option */}
              {simulation.delayDays > 0 && selectedImpactedIds.size > 0 && (
                <label className="scope-autoheal-toggle">
                  <input
                    type="checkbox"
                    checked={shiftDueDates}
                    onChange={(e) => setShiftDueDates(e.target.checked)}
                  />
                  <CalendarClock size={15} className="autoheal-icon" />
                  <span>
                    <strong>Auto-Heal Timeline:</strong> Shift due dates of selected unfinished impacted tasks forward by{' '}
                    <strong>+{simulation.delayDays} days</strong> upon merge
                  </span>
                </label>
              )}

              {/* Impacted Existing Tasks List */}
              {simulation.impactedTasks?.length > 0 && (
                <div className="scope-staged-section">
                  <h4 className="scope-staged-heading">
                    Impacted Existing Tasks (Highlighted in List Below)
                  </h4>
                  <div className="scope-staged-grid">
                    {simulation.impactedTasks.map((item) => {
                      const isChecked = selectedImpactedIds.has(item.taskId)
                      const isBreaking = item.severity === 'breaking'
                      return (
                        <div
                          key={item.taskId}
                          className={`scope-impact-card ${isBreaking ? 'impact-breaking' : 'impact-rework'} ${isChecked ? 'is-selected' : 'is-dimmed'}`}
                          onClick={() => toggleImpacted(item.taskId)}
                        >
                          <div className="scope-card-top">
                            <div className="scope-card-title-wrap">
                              <span className={`custom-checkbox small ${isChecked ? 'checked' : ''}`}>
                                {isChecked && <Check size={12} strokeWidth={3} />}
                              </span>
                              <span className="scope-card-title">{item.title}</span>
                            </div>
                            <span className={`severity-pill ${isBreaking ? 'sev-breaking' : 'sev-rework'}`}>
                              {isBreaking ? 'BREAKING' : 'REWORK'}
                            </span>
                          </div>
                          <p className="scope-card-reason">{item.reason}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Staged Proposed New Tasks */}
              {simulation.newTasks?.length > 0 && (
                <div className="scope-staged-section">
                  <h4 className="scope-staged-heading">
                    Proposed New Tasks to Insert ({selectedNewIds.size}/{simulation.newTasks.length} Selected)
                  </h4>
                  <div className="scope-staged-grid">
                    {simulation.newTasks.map((task) => {
                      const isChecked = selectedNewIds.has(task.tempId)
                      return (
                        <div
                          key={task.tempId}
                          className={`scope-new-task-card ${isChecked ? 'is-selected' : 'is-dimmed'}`}
                          onClick={() => toggleNewTask(task.tempId)}
                        >
                          <div className="scope-card-top">
                            <div className="scope-card-title-wrap">
                              <span className={`custom-checkbox small ${isChecked ? 'checked' : ''}`}>
                                {isChecked && <Check size={12} strokeWidth={3} />}
                              </span>
                              <span className="scope-card-title">+ {task.title}</span>
                            </div>
                            <PriorityBadge priority={task.priority} />
                          </div>
                          <p className="scope-card-reason">{task.description}</p>
                          <div className="scope-card-meta-footer">
                            <CategoryPill category={task.category} />
                            <span className="scope-duration-chip">
                              <Clock size={11} />
                              {task.estimatedDuration}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default ScopeSimulator
