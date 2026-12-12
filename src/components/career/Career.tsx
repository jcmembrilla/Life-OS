import { useState } from 'react';
import { Plus, Pencil, Trash2, Briefcase, Sparkles, ExternalLink, GraduationCap } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import type { AppState, Skill, SkillLevel, SkillMode, JobLead, JobLeadStatus, JobLeadType, Training, TrainingStatus } from '../../types';
import { uid } from '../../utils/id';

interface CareerProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const SKILL_MODES: SkillMode[] = ['Remoto', 'Presencial en destino', 'Ambos'];
const SKILL_LEVELS: SkillLevel[] = ['Básico', 'Intermedio', 'Avanzado'];
const LEAD_STATUSES: JobLeadStatus[] = ['Por investigar', 'Aplicado', 'En charla'];
const LEAD_TYPES: JobLeadType[] = ['Plataforma', 'Idea de ingreso', 'Contacto', 'Postulación'];
const TRAINING_STATUSES: TrainingStatus[] = ['Por hacer', 'En curso', 'Completada'];

function skillModeTone(mode: SkillMode) {
  switch (mode) {
    case 'Remoto': return 'sky';
    case 'Presencial en destino': return 'amber';
    default: return 'indigo';
  }
}
function skillLevelTone(level: SkillLevel) {
  switch (level) {
    case 'Avanzado': return 'emerald';
    case 'Intermedio': return 'indigo';
    default: return 'slate';
  }
}
function trainingTone(status: TrainingStatus) {
  switch (status) {
    case 'Completada': return 'emerald';
    case 'En curso': return 'amber';
    default: return 'slate';
  }
}

export function Career({ state, setState }: CareerProps) {
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [skillForm, setSkillForm] = useState<Omit<Skill, 'id'>>({ name: '', mode: 'Remoto', level: 'Intermedio' });

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<JobLead | null>(null);
  const [leadForm, setLeadForm] = useState<Omit<JobLead, 'id'>>({ name: '', type: 'Plataforma', status: 'Por investigar', notes: '', url: '' });

  const [trainingModalOpen, setTrainingModalOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<Training | null>(null);
  const [trainingForm, setTrainingForm] = useState<Omit<Training, 'id'>>({ name: '', provider: '', status: 'Por hacer', url: '', notes: '' });

  const openNewSkill = () => { setEditingSkill(null); setSkillForm({ name: '', mode: 'Remoto', level: 'Intermedio' }); setSkillModalOpen(true); };
  const openEditSkill = (s: Skill) => { setEditingSkill(s); setSkillForm({ name: s.name, mode: s.mode, level: s.level }); setSkillModalOpen(true); };
  const saveSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const name = skillForm.name.trim();
    if (!name) return;
    setState((prev) => {
      if (editingSkill) return { ...prev, skills: prev.skills.map((s) => (s.id === editingSkill.id ? { ...s, ...skillForm, name } : s)) };
      return { ...prev, skills: [{ id: uid('skill'), ...skillForm, name }, ...prev.skills] };
    });
    setSkillModalOpen(false);
  };
  const removeSkill = (id: string) => {
    const s = state.skills.find((x) => x.id === id);
    if (!s || !window.confirm(`¿Eliminar "${s.name}"?`)) return;
    setState((prev) => ({ ...prev, skills: prev.skills.filter((x) => x.id !== id) }));
  };

  const openNewLead = () => { setEditingLead(null); setLeadForm({ name: '', type: 'Plataforma', status: 'Por investigar', notes: '', url: '' }); setLeadModalOpen(true); };
  const openEditLead = (l: JobLead) => { setEditingLead(l); setLeadForm({ name: l.name, type: l.type, status: l.status, notes: l.notes, url: l.url }); setLeadModalOpen(true); };
  const saveLead = (e: React.FormEvent) => {
    e.preventDefault();
    const name = leadForm.name.trim();
    if (!name) return;
    setState((prev) => {
      if (editingLead) return { ...prev, jobLeads: prev.jobLeads.map((l) => (l.id === editingLead.id ? { ...l, ...leadForm, name } : l)) };
      return { ...prev, jobLeads: [{ id: uid('lead'), ...leadForm, name }, ...prev.jobLeads] };
    });
    setLeadModalOpen(false);
  };
  const removeLead = (id: string) => {
    const l = state.jobLeads.find((x) => x.id === id);
    if (!l || !window.confirm(`¿Eliminar "${l.name}"?`)) return;
    setState((prev) => ({ ...prev, jobLeads: prev.jobLeads.filter((x) => x.id !== id) }));
  };
  const changeLeadStatus = (id: string, status: JobLeadStatus) => {
    setState((prev) => ({ ...prev, jobLeads: prev.jobLeads.map((l) => (l.id === id ? { ...l, status } : l)) }));
  };

  const openNewTraining = () => { setEditingTraining(null); setTrainingForm({ name: '', provider: '', status: 'Por hacer', url: '', notes: '' }); setTrainingModalOpen(true); };
  const openEditTraining = (t: Training) => { setEditingTraining(t); setTrainingForm({ name: t.name, provider: t.provider, status: t.status, url: t.url, notes: t.notes }); setTrainingModalOpen(true); };
  const saveTraining = (e: React.FormEvent) => {
    e.preventDefault();
    const name = trainingForm.name.trim();
    if (!name) return;
    setState((prev) => {
      if (editingTraining) return { ...prev, trainings: prev.trainings.map((t) => (t.id === editingTraining.id ? { ...t, ...trainingForm, name } : t)) };
      return { ...prev, trainings: [{ id: uid('train'), ...trainingForm, name }, ...prev.trainings] };
    });
    setTrainingModalOpen(false);
  };
  const removeTraining = (id: string) => {
    const t = state.trainings.find((x) => x.id === id);
    if (!t || !window.confirm(`¿Eliminar "${t.name}"?`)) return;
    setState((prev) => ({ ...prev, trainings: prev.trainings.filter((x) => x.id !== id) }));
  };
  const changeTrainingStatus = (id: string, status: TrainingStatus) => {
    setState((prev) => ({ ...prev, trainings: prev.trainings.map((t) => (t.id === id ? { ...t, status } : t)) }));
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Herramientas, capacitación y oportunidades para sostener el cambio</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">Radar Laboral y Habilidades</h2>
      </div>

      {/* Herramientas de trabajo */}
      <Card>
        <CardHeader
          title="Mis herramientas de trabajo"
          subtitle="Cosas que sé hacer o puedo hacer. Son la base para generar ingresos y moverme con libertad."
          action={
            <button onClick={openNewSkill} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors">
              <Plus size={15} /> Agregar
            </button>
          }
        />
        {state.skills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
            <Sparkles size={28} className="mx-auto text-slate-700" />
            <p className="mt-3 text-sm text-slate-400">Todavía no cargaste herramientas.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {state.skills.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-800 bg-slate-950/30 p-4 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100">{s.name}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={skillModeTone(s.mode)}>{s.mode}</Badge>
                      <Badge tone={skillLevelTone(s.level)}>{s.level}</Badge>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button onClick={() => openEditSkill(s)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100" aria-label="Editar"><Pencil size={15} /></button>
                    <button onClick={() => removeSkill(s.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar"><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Capacitaciones */}
      <Card>
        <CardHeader
          title="Capacitaciones"
          subtitle="Formación que querés hacer para fortalecer tu perfil y tus opciones."
          action={
            <button onClick={openNewTraining} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors">
              <Plus size={15} /> Agregar
            </button>
          }
        />
        {state.trainings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
            <GraduationCap size={28} className="mx-auto text-slate-700" />
            <p className="mt-3 text-sm text-slate-400">No hay capacitaciones cargadas.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {state.trainings.map((t) => (
              <div key={t.id} className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/30 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-slate-100">{t.name}</p>
                    <Badge tone={trainingTone(t.status)}>{t.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.provider || 'Proveedor/plataforma por definir'}
                    {t.url ? (
                      <>
                        {' · '}
                        <a href={t.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300">Link <ExternalLink size={11} /></a>
                      </>
                    ) : null}
                  </p>
                  {t.notes && <p className="mt-2 text-sm text-slate-400">{t.notes}</p>}
                </div>
                <div className="flex items-center gap-2 self-start">
                  <select value={t.status} onChange={(e) => changeTrainingStatus(t.id, e.target.value as TrainingStatus)} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none">
                    {TRAINING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={() => openEditTraining(t)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100" aria-label="Editar"><Pencil size={16} /></button>
                  <button onClick={() => removeTraining(t.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Oportunidades */}
      <Card>
        <CardHeader
          title="Oportunidades e investigación"
          subtitle="Plataformas, ideas, contactos y postulaciones en un solo lugar."
          action={
            <button onClick={openNewLead} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors">
              <Plus size={15} /> Agregar
            </button>
          }
        />
        {state.jobLeads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
            <Briefcase size={28} className="mx-auto text-slate-700" />
            <p className="mt-3 text-sm text-slate-400">No hay oportunidades cargadas.</p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {LEAD_STATUSES.map((status) => {
              const items = state.jobLeads.filter((l) => l.status === status);
              return (
                <div key={status} className="rounded-xl border border-slate-800 bg-slate-950/20 p-3">
                  <div className="mb-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-200">{status}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">{items.length}</span>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {items.length === 0 && <p className="px-2 py-4 text-center text-xs text-slate-600">Nada por acá.</p>}
                    {items.map((l) => (
                      <div key={l.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 hover:border-slate-700 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-100">{l.name}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{l.type}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button onClick={() => openEditLead(l)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200" aria-label="Editar"><Pencil size={14} /></button>
                            <button onClick={() => removeLead(l.id)} className="rounded-md p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar"><Trash2 size={14} /></button>
                          </div>
                        </div>
                        {l.notes && <p className="mt-2 text-xs leading-relaxed text-slate-400">{l.notes}</p>}
                        {l.url && <a href={l.url} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300">Abrir link <ExternalLink size={12} /></a>}
                        <div className="mt-3">
                          <select value={l.status} onChange={(e) => changeLeadStatus(l.id, e.target.value as JobLeadStatus)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-[11px] text-slate-300 focus:border-indigo-500 focus:outline-none">
                            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Skill modal */}
      <Modal open={skillModalOpen} title={editingSkill ? 'Editar herramienta' : 'Nueva herramienta de trabajo'} onClose={() => setSkillModalOpen(false)}>
        <form onSubmit={saveSkill} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Herramienta / habilidad</label>
            <input autoFocus value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Desarrollo web, reparación de PCs..." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Modalidad</label>
              <select value={skillForm.mode} onChange={(e) => setSkillForm({ ...skillForm, mode: e.target.value as SkillMode })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {SKILL_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Nivel</label>
              <select value={skillForm.level} onChange={(e) => setSkillForm({ ...skillForm, level: e.target.value as SkillLevel })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {SKILL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setSkillModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">{editingSkill ? 'Guardar cambios' : 'Agregar'}</button>
          </div>
        </form>
      </Modal>

      {/* Training modal */}
      <Modal open={trainingModalOpen} title={editingTraining ? 'Editar capacitación' : 'Nueva capacitación'} onClose={() => setTrainingModalOpen(false)}>
        <form onSubmit={saveTraining} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Capacitación</label>
            <input autoFocus value={trainingForm.name} onChange={(e) => setTrainingForm({ ...trainingForm, name: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Curso de inglés conversacional" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Plataforma / proveedor</label>
              <input value={trainingForm.provider} onChange={(e) => setTrainingForm({ ...trainingForm, provider: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Coursera, YouTube..." />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Estado</label>
              <select value={trainingForm.status} onChange={(e) => setTrainingForm({ ...trainingForm, status: e.target.value as TrainingStatus })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {TRAINING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">URL (opcional)</label>
            <input value={trainingForm.url} onChange={(e) => setTrainingForm({ ...trainingForm, url: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="https://..." />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Notas</label>
            <textarea value={trainingForm.notes} onChange={(e) => setTrainingForm({ ...trainingForm, notes: e.target.value })} rows={3} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Objetivo, ritmo, próximo paso..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setTrainingModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">{editingTraining ? 'Guardar cambios' : 'Agregar'}</button>
          </div>
        </form>
      </Modal>

      {/* Lead modal */}
      <Modal open={leadModalOpen} title={editingLead ? 'Editar oportunidad' : 'Nueva oportunidad'} onClose={() => setLeadModalOpen(false)}>
        <form onSubmit={saveLead} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Nombre</label>
            <input autoFocus value={leadForm.name} onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Plataforma / contacto / idea" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Tipo</label>
              <select value={leadForm.type} onChange={(e) => setLeadForm({ ...leadForm, type: e.target.value as JobLeadType })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {LEAD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Estado</label>
              <select value={leadForm.status} onChange={(e) => setLeadForm({ ...leadForm, status: e.target.value as JobLeadStatus })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">URL (opcional)</label>
            <input value={leadForm.url} onChange={(e) => setLeadForm({ ...leadForm, url: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="https://..." />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Notas</label>
            <textarea value={leadForm.notes} onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })} rows={3} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Próximo paso, contacto, condiciones..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setLeadModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">{editingLead ? 'Guardar cambios' : 'Agregar'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
